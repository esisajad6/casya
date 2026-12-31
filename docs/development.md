# روند توسعه

۱. شاخهٔ `main` فقط برای تغییرات تأییدشده است. برای هر فاز از آخرین وضعیت تأییدشده شاخه‌ای مستقل مطابق [قواعد نام‌گذاری](naming-conventions.md) بسازید؛ نمونه: `chore/phase-02-dev-setup`.

۲. تغییرات را به محدودهٔ همان فاز محدود کنید. فایل `.env`، رمزها، کلیدها و اطلاعات دسترسی را هرگز کامیت نکنید. در `.env.example` فقط نام متغیرها با مقدار خالی ثبت می‌شود. فرض فعلی این است که ارائه‌دهندهٔ پیامک بعداً انتخاب می‌شود.

۳. در پایان فاز، مستندات را به‌روز کنید، معیارهای پذیرش را بررسی و نتیجه را ثبت کنید. با `git status --short` فایل‌ها را بازبینی کنید، فقط مسیرهای مربوط را با `git add` انتخاب کنید و پیش از کامیت، `git diff --cached` را بررسی کنید.

۴. تغییرات را با پیام انگلیسی مطابق Conventional Commits ثبت کنید. در درخواست ادغام، خلاصهٔ تغییرات، نتیجهٔ بررسی‌ها و موارد باز را بنویسید. ادغام در `main` و شروع فاز بعد فقط پس از تأیید فاز مجاز است.

## توسعه محلی

در پوشهٔ `frontend/` با Node.js 22:

```sh
npm ci
npm run lint
npm run format
npm run format:check
npm run typecheck
npm test
npm run build
```

تا زمان اضافه شدن چارچوب آزمون فرانت، `npm test` همان بررسی نوع TypeScript است. در CI این بررسی یک بار اجرا می‌شود.

برای بک‌اند، طبق [راهنمای بک‌اند](../backend/README.md) متغیرهای محیطی و محیط مجازی Python 3.12 را آماده کنید. در `backend/` با PostgreSQL توسعه اجرا کنید:

```sh
python -m pip install -r requirements.txt -r requirements-dev.txt
ruff check .
ruff format .
ruff format --check .
python manage.py check
python manage.py migrate --run-syncdb
python manage.py test
```

Ruff هم lint و هم قالب‌بندی را انجام می‌دهد. بک‌اند ابزار جداگانه‌ای برای بررسی ایستای نوع ندارد. در GitHub Actions با هر push و pull request، فرانت و بک‌اند جداگانه بررسی می‌شوند. بک‌اند از PostgreSQL موقت استفاده می‌کند و پاسخ مسیر سلامت را نیز می‌سنجد.
