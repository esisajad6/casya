from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    RegisterSerializer,
    UserSerializer,
)
from .permissions import IsMainAdmin
from .tasks import send_password_reset_code_task


def token_payload(user):
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserSerializer(user).data,
    }


def set_auth_cookies(response, user):
    refresh = RefreshToken.for_user(user)
    access = str(refresh.access_token)
    response.set_cookie(
        "kasia_access",
        access,
        max_age=15 * 60,
        httponly=True,
        samesite="Lax",
        path="/",
    )
    response.set_cookie(
        "kasia_refresh",
        str(refresh),
        max_age=7 * 24 * 60 * 60,
        httponly=True,
        samesite="Lax",
        path="/",
    )
    return response


def clear_auth_cookies(response):
    response.delete_cookie("kasia_access", path="/")
    response.delete_cookie("kasia_refresh", path="/")
    return response


class CookieTokenRefreshView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        refresh_token = request.data.get("refresh") or request.COOKIES.get(
            "kasia_refresh", ""
        )
        if not refresh_token:
            return Response(
                {"detail": "refresh token لازم است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            old = RefreshToken(refresh_token)
            user_id = old["user_id"]
            from django.contrib.auth import get_user_model

            user = get_user_model().objects.get(id=user_id)
            old.blacklist()
        except Exception:
            return Response(
                {"detail": "توکن نامعتبر است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return set_auth_cookies(Response(), user)


class RegisterView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return set_auth_cookies(
            Response(token_payload(user), status=status.HTTP_201_CREATED), user
        )


class LoginView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        phone = request.data.get("phone", "").strip()
        password = request.data.get("password", "")
        from django.contrib.auth import authenticate

        user = authenticate(request, username=phone, password=password)
        if user is None:
            return Response(
                {"detail": "شماره موبایل یا رمز عبور نادرست است."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        return set_auth_cookies(Response(token_payload(user)), user)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh = request.data.get("refresh", "") or request.COOKIES.get(
            "kasia_refresh", ""
        )
        if not refresh:
            return Response(
                {"detail": "refresh token لازم است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            token = RefreshToken(refresh)
            token.blacklist()
        except TokenError:
            return Response(
                {"detail": "توکن نامعتبر است."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return clear_auth_cookies(Response(status=status.HTTP_205_RESET_CONTENT))


class PasswordResetRequestView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_reset_request"
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data["phone"]

        import secrets
        from datetime import timedelta

        from django.contrib.auth import get_user_model
        from django.utils import timezone

        from .models import PasswordResetOTP

        User = get_user_model()
        user = User.objects.filter(phone=phone).first()

        # پاسخ عمومی: وجود/نبود حساب را لو نمی‌دهد
        if user is not None:
            code = f"{secrets.randbelow(1000000):06d}"
            PasswordResetOTP.objects.filter(
                phone=phone, purpose="password_reset", consumed_at__isnull=True
            ).update(consumed_at=timezone.now())
            PasswordResetOTP.objects.create(
                user=user,
                phone=phone,
                code_hash=code,
                purpose="password_reset",
                expires_at=timezone.now() + timedelta(minutes=5),
            )
            # TODO: اتصال به پیامک؛ فعلاً فقط برای تست در لاگ سرور
            send_password_reset_code_task.delay(phone, code)

        return Response({"detail": "اگر حساب موجود باشد، کد بازنشانی ارسال شد."})


class PasswordResetConfirmView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_reset_confirm"
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data["phone"]
        code = serializer.validated_data["code"]
        new_password = serializer.validated_data["new_password"]

        from django.utils import timezone

        from .models import PasswordResetOTP

        otp = (
            PasswordResetOTP.objects.filter(
                phone=phone, purpose="password_reset", consumed_at__isnull=True
            )
            .order_by("-created_at")
            .first()
        )

        invalid = Response(
            {"detail": "کد نامعتبر یا منقضی است."},
            status=status.HTTP_400_BAD_REQUEST,
        )
        if otp is None or otp.expires_at < timezone.now():
            return invalid
        if otp.attempts >= 5:
            return invalid

        otp.attempts += 1
        otp.save(update_fields=["attempts"])
        if otp.code_hash != code:
            return invalid

        otp.consumed_at = timezone.now()
        otp.save(update_fields=["consumed_at"])
        otp.user.set_password(new_password)
        otp.user.save(update_fields=["password"])
        # ابطال همه توکن‌های Refresh قبلی کاربر
        from rest_framework_simplejwt.token_blacklist.models import (
            BlacklistedToken,
            OutstandingToken,
        )

        for outstanding in OutstandingToken.objects.filter(user=otp.user).exclude(
            blacklistedtoken__isnull=False
        ):
            BlacklistedToken.objects.get_or_create(token=outstanding)
        return Response({"detail": "رمز عبور با موفقیت تغییر کرد."})


from django.contrib.auth import get_user_model as _gum

from rest_framework import generics as _generics


class AdminUserListView(_generics.ListAPIView):
    permission_classes = [IsMainAdmin]
    serializer_class = UserSerializer

    def get_queryset(self):
        qs = _gum().objects.all().order_by("-date_joined")
        q = (self.request.query_params.get("q") or "").strip()
        role = (self.request.query_params.get("role") or "").strip()
        if q:
            qs = qs.filter(phone__icontains=q) | qs.filter(full_name__icontains=q)
        if role:
            qs = qs.filter(role=role)
        return qs


class AdminUserDetailView(_generics.RetrieveUpdateAPIView):
    permission_classes = [IsMainAdmin]
    serializer_class = UserSerializer
    queryset = _gum().objects.all().order_by("id")

    def perform_update(self, serializer):
        user = serializer.instance
        is_self_main = getattr(user, "phone", "") == "09189838939" or user.is_superuser
        data = serializer.validated_data
        # جلوگیری از قفل شدن ادمین اصلی
        if is_self_main and getattr(user, "phone", "") == "09189838939":
            data.pop("role", None)
            data.pop("is_active", None)
        serializer.save()
        # همگام‌سازی is_staff با نقش/دسترسی‌ها
        u = serializer.instance
        role = u.role
        u.is_staff = bool(
            role in ("admin", "lawyer", "content_producer")
            or u.can_view_all_cases
            or u.can_manage_consultations
            or u.can_manage_users
            or u.can_publish_content
            or u.is_superuser
        )
        u.save(update_fields=["is_staff"])
