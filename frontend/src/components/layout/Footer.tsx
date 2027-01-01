import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-brand-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 md:px-8">
        <div>
          <div className="text-2xl font-extrabold">کاسیا</div>
          <p className="mt-4 text-sm leading-7 text-white/70">
            پلتفرم دفتر وکالت آنلاین؛ مشاوره با وکیل، چت با هوش مصنوعی و پیگیری پرونده در یکجا.
          </p>
        </div>

        <div>
          <h3 className="font-extrabold text-accent-400">دسترسی سریع</h3>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li>
              <Link href="/" className="hover:text-white">
                خانه
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-white">
                خدمات وکالت
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-white">
                مجله حقوقی
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                تماس با ما
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white">
                درباره ما
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="hover:text-white">
                نحوه کار
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-white">
                پرسش‌های متداول
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-white">
                حریم خصوصی
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                شرایط استفاده
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-extrabold text-accent-400">تماس با ما</h3>
          <ul className="mt-4 space-y-3 text-sm text-white/80">
            <li>
              تلفن: <span dir="ltr">021 - 22 22 22 22</span>
            </li>
            <li>
              ایمیل: <span dir="ltr">info@kasia.ir</span>
            </li>
            <li>ساعات کاری: شنبه تا چهارشنبه، ۹ تا ۱۷</li>
          </ul>
        </div>

        <div>
          <h3 className="font-extrabold text-accent-400">خبرنامه کاسیا</h3>
          <p className="mt-4 text-sm leading-7 text-white/70">
            از آخرین آموزش‌ها و تغییرات قوانین باخبر شوید.
          </p>
          <form className="mt-4 flex gap-2" action="/newsletter">
            <label htmlFor="newsletter-email" className="sr-only">
              ایمیل
            </label>
            <input
              id="newsletter-email"
              name="email"
              type="email"
              required
              placeholder="ایمیل شما"
              className="w-full rounded-full bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-accent-400"
            />
            <button type="submit" className="btn-primary shrink-0">
              عضویت
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/60 md:flex-row md:px-8">
          <span>© تمام حقوق این سایت محفوظ می‌باشد.</span>
          <a href="#top" className="font-bold hover:text-white">
            بازگشت به بالای صفحه ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
