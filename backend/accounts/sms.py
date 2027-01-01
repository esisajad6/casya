import logging

logger = logging.getLogger(__name__)


class ConsoleSMSBackend:
    """بک‌اند کنسول برای توسعه؛ در تولید با سرویس پیامک واقعی جایگزین می‌شود."""

    def send_password_reset_code(self, phone: str, code: str) -> bool:
        print(f"[PASSWORD_RESET_OTP] phone={phone} code={code}", flush=True)
        return True


def get_sms_backend():
    return ConsoleSMSBackend()
