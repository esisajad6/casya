import { Card, SectionHeading } from "@/components/ui";

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 md:px-8">
      <SectionHeading title="شرایط استفاده" subtitle="قواعد استفاده از خدمات آنلاین کاسیا" />
      <Card className="mt-10 space-y-4 text-sm leading-8 text-ink/80">
        <p>
          استفاده از کاسیا به معنای پذیرش این شرایط است. کاربر مسئول صحت اطلاعات و مدارک ارسالی خود
          است و باید از حساب کاربری خود محافظت کند.
        </p>
        <p>
          محتوای ارائه‌شده در کاسیا جنبه آموزشی و مشاوره‌ای دارد و به‌تنهایی جایگزین وکالت رسمی یا
          حضور در مراجع قضایی نیست.
        </p>
        <p>
          کاسیا می‌تواند در صورت سوءاستفاده، نقض قوانین یا اختلال امنیتی، دسترسی حساب متخلف را محدود
          کند.
        </p>
      </Card>
    </section>
  );
}
