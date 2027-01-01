from django.urls import path

from .views import (
    AdminUserDetailView,
    AdminUserListView,
    CookieTokenRefreshView,
    LoginView,
    LogoutView,
    MeView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    RegisterView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("register", RegisterView.as_view(), name="register_no_slash"),
    path("login/", LoginView.as_view(), name="login"),
    path("login", LoginView.as_view(), name="login_no_slash"),
    path("me/", MeView.as_view(), name="me"),
    path("me", MeView.as_view(), name="me_no_slash"),
    path(
        "password-reset/request/",
        PasswordResetRequestView.as_view(),
        name="password_reset_request",
    ),
    path(
        "password-reset/request",
        PasswordResetRequestView.as_view(),
        name="password_reset_request_no_slash",
    ),
    path(
        "password-reset/confirm/",
        PasswordResetConfirmView.as_view(),
        name="password_reset_confirm",
    ),
    path(
        "password-reset/confirm",
        PasswordResetConfirmView.as_view(),
        name="password_reset_confirm_no_slash",
    ),
]
urlpatterns += [
    path("refresh/", CookieTokenRefreshView.as_view(), name="refresh"),
    path("refresh", CookieTokenRefreshView.as_view(), name="refresh_no_slash"),
]
urlpatterns += [
    path("logout/", LogoutView.as_view(), name="logout"),
    path("logout", LogoutView.as_view(), name="logout_no_slash"),
]

urlpatterns += [
    path("admin-users/", AdminUserListView.as_view(), name="admin-users"),
    path("admin-users", AdminUserListView.as_view(), name="admin-users-no-slash"),
    path(
        "admin-users/<int:pk>/", AdminUserDetailView.as_view(), name="admin-user-detail"
    ),
    path(
        "admin-users/<int:pk>",
        AdminUserDetailView.as_view(),
        name="admin-user-detail-no-slash",
    ),
]
