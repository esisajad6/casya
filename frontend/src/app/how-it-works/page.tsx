import Link from "next/link";
import { Card, SectionHeading } from "@/components/ui";

const steps = [
  ["۱. ثبت‌نام و ورود", "با شماره موبایل و رمز عبور وارد پنل کاربری شوید."],
  ["۲. ثبت درخواست مشاوره", "شرح موضوع و مدارک مرتبط را در فرم مشاوره ثبت کنید."],
  ["۳. بررسی توسط وکیل", "درخواست شما بررسی و در صورت نیاز، سؤال تکمیلی مطرح می‌شود."],
  ["۴. پیگیری در پنل", "وضعیت پرونده و پاسخ‌ها را از بخش پرونده‌های من دنبال کنید."],
];

export default function HowItWorksPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16 md:px-8">
      <SectionHeading
        title="نحوه کار با کاسیا"
        subtitle="از ثبت درخواست تا پیگیری پرونده، در چند گام ساده"
      />
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {steps.map(([title, text]) => (
          <Card key={title}>
            <h2 className="font-extrabold text-brand-900">{title}</h2>
            <p className="mt-3 text-sm leading-7 text-ink/70">{text}</p>
          </Card>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/consultation" className="btn-primary">
          شروع درخواست مشاوره
        </Link>
        <Link href="/faq" className="btn-primary">
          پرسش‌های متداول
        </Link>
      </div>
    </section>
  );
}
