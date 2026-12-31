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


def token_payload(user):
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserSerializer(user).data,
    }


class RegisterView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(token_payload(user), status=status.HTTP_201_CREATED)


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
        return Response(token_payload(user))


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh = request.data.get("refresh", "")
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
        return Response(status=status.HTTP_205_RESET_CONTENT)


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
            print(f"[PASSWORD_RESET_OTP] phone={phone} code={code}", flush=True)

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
        return Response({"detail": "رمز عبور با موفقیت تغییر کرد."})
