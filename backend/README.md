# بک‌اند کاسیا

در ریشهٔ پروژه، مقادیر نمونهٔ `.env.example` را در `.env` تنظیم کنید. برای `SECRET_KEY` و رمزها مقادیر اختصاصی بسازید. در `ALLOWED_HOSTS` آدرس `127.0.0.1` را برای بررسی سلامت نگه دارید. مبدأهای مجاز مرورگر را در `CORS_ALLOWED_ORIGINS` با ویرگول جدا کنید.

```sh
docker compose up -d --build api db redis
curl -fsS http://127.0.0.1:8000/api/health/
```

در صورت تغییر `API_PORT` پورت درخواست را هم تغییر دهید. پیش از اجرای Gunicorn، دستور `migrate` اجرا می‌شود. مسیر عمومی `GET /api/health/` بدون کوئری دیتابیس پاسخ `{"status":"ok"}` می‌دهد.

برای اجرای محلی با Python 3.12.12 و PostgreSQL فعال، متغیرهای فایل محلی مورد اعتماد را از ریشه بارگذاری کنید:

```sh
set -a
. ./.env
set +a
export POSTGRES_HOST=127.0.0.1
cd backend
python3.12 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py check
python manage.py test
python manage.py runserver 127.0.0.1:8000
```
