# قواعد نام‌گذاری

نام‌ها باید هدف را روشن کنند. نام‌های مبهم مانند `data`، `temp`، `misc` و `new` ممنوع‌اند.

| مورد | قاعده | نمونه |
| --- | --- | --- |
| پوشه و فایل فرانت‌اند | kebab-case | `case-list/case-card.tsx` |
| کامپوننت React | PascalCase | `CaseCard` |
| هوک | camelCase با پیشوند use | `useCaseList` در `use-case-list.ts` |
| متغیر و تابع TypeScript | camelCase | `caseTitle`، `fetchCases` |
| ثابت‌ها | UPPER_SNAKE_CASE | `MAX_FILE_SIZE` |
| ماژول و تابع پایتون | snake_case | `case_search.py`، `find_cases` |
| کلاس پایتون | PascalCase | `CaseService` |
| مدل Django | PascalCase مفرد | `LegalCase` |
| فیلد مدل | snake_case | `opened_at` |
| جدول پایگاه داده | snake_case | `legal_cases` |
| بخش‌های مسیر URL در API | kebab-case | `/api/legal-cases/` |

نام شاخه با یکی از پیشوندهای `feature/`، `fix/`، `docs/` یا `chore/` شروع می‌شود و ادامهٔ آن kebab-case است؛ مانند `docs/phase-01-repository-guide`.

پیام کامیت به انگلیسی و مطابق Conventional Commits باشد: `type(scope): description`. محدوده اختیاری است؛ نمونه: `docs(repo): describe development workflow`.
