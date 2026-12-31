import Link from "next/link";

const links = [
  { href: "/", label: "خانه" },
  { href: "/services", label: "خدمات" },
  { href: "/blog", label: "مجله حقوقی" },
  { href: "/contact", label: "تماس با ما" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40">
      {/* نوار بالا */}
      <div className="bg-brand-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs md:px-8">
          <div className="flex items-center gap-4">
            <span dir="ltr">021 - 22 22 22 22</span>
            <span dir="ltr">info@kasia.ir</span>
          </div>
          <Link href="/login" className="font-bold text-accent-400 hover:text-accent-500">
            ورود / ثبت‌نام
          </Link>
        </div>
      </div>

      {/* هدر اصلی */}
      <div className="bg-white shadow-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
          <Link href="/" className="text-2xl font-extrabold text-brand-900">
            کاسیا
          </Link>
          <nav
            className="hidden items-center gap-8 text-sm font-bold text-brand-900 md:flex"
            aria-label="منوی اصلی"
          >
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-brand-600">
                {link.label}
              </Link>
            ))}
          </nav>
          <Link href="/consultation" className="btn-primary">
            مشاوره حقوقی
          </Link>
        </div>
      </div>
    </header>
  );
}
