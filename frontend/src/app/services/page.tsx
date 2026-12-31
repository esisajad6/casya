import { Card, SectionHeading } from "@/components/ui";

export default function ServicesPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
      <SectionHeading
        title="خدمات حقوقی کاسیا"
        subtitle="مشاوره، تنظیم اسناد و پیگیری پرونده؛ همه در یک پنل امن."
      />
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Card>
          <h2 className="font-extrabold text-brand-900">مشاوره حقوقی</h2>
          <p className="mt-3 text-sm leading-7 text-ink/70">
            پاسخ‌گویی وکیل به پرسش‌های شما به‌صورت متنی و صوتی.
          </p>
        </Card>
        <Card>
          <h2 className="font-extrabold text-brand-900">تنظیم دادخواست</h2>
          <p className="mt-3 text-sm leading-7 text-ink/70">
            تنظیم دادخواست، شکواییه و لایحه توسط وکیل متخصص.
          </p>
        </Card>
        <Card>
          <h2 className="font-extrabold text-brand-900">پیگیری پرونده</h2>
          <p className="mt-3 text-sm leading-7 text-ink/70">
            مشاهده وضعیت پرونده، جلسات و ابلاغیه‌ها در پنل کاربری.
          </p>
        </Card>
      </div>
    </section>
  );
}
