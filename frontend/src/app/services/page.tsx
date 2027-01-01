import Link from "next/link";
import { Card, SectionHeading } from "@/components/ui";

const services = [
  ["مشاوره حقوقی", "پاسخ‌گویی وکیل به پرسش‌های شما به‌صورت متنی و صوتی."],
  ["تنظیم دادخواست", "تنظیم دادخواست، شکواییه و لایحه توسط وکیل متخصص."],
  ["پیگیری پرونده", "مشاهده وضعیت پرونده، جلسات و ابلاغیه‌ها در پنل کاربری."],
  ["بررسی قرارداد", "بازبینی و مشاوره درباره مفاد قراردادها پیش از امضا."],
  ["خانواده و ارث", "مشاوره در موضوعات خانوادگی، طلاق، حضانت و تقسیم ارث."],
  ["شرکت و کسب‌وکار", "مشاوره ثبت شرکت، قراردادهای تجاری و اختلافات شرکا."],
];

export default function ServicesPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
      <SectionHeading
        title="خدمات حقوقی کاسیا"
        subtitle="مشاوره، تنظیم اسناد و پیگیری پرونده؛ همه در یک پنل امن."
      />
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {services.map(([title, text]) => (
          <Card key={title}>
            <h2 className="font-extrabold text-brand-900">{title}</h2>
            <p className="mt-3 text-sm leading-7 text-ink/70">{text}</p>
          </Card>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/consultation" className="btn-primary">
          درخواست مشاوره
        </Link>
        <Link href="/how-it-works" className="btn-primary">
          نحوه کار با کاسیا
        </Link>
      </div>
    </section>
  );
}
