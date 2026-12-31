from rest_framework_simplejwt.authentication import JWTAuthentication


class CookieJWTAuthentication(JWTAuthentication):
    def get_header(self, request):
        header = super().get_header(request)
        if header:
            return header
        token = request.COOKIES.get("kasia_access")
        if token:
            return f"Bearer {token}".encode()
        return header
