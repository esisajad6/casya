from celery import shared_task

from .sms import get_sms_backend


@shared_task
def send_password_reset_code_task(phone: str, code: str) -> bool:
    return get_sms_backend().send_password_reset_code(phone, code)
