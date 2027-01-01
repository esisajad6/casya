import { Card, SectionHeading } from "@/components/ui";

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 md:px-8">
      <SectionHeading
        title="حریم خصوصی"
        subtitle="نحوه جمع‌آوری و استفاده از اطلاعات کاربران در کاسیا"
      />
      <Card className="mt-10 space-y-4 text-sm leading-8 text-ink/80">
        <p>
          اطلاعاتی مانند شماره موبایل، نام و شرح پرونده صرفاً برای ارائه خدمات حقوقی، ورود امن به
          حساب و پیگیری درخواست شما دریافت می‌شود.
        </p>
        <p>
          رمز عبور به‌صورت هش‌شده نگهداری می‌شود و نشست ورود با کوکی HttpOnly مدیریت می‌گردد.
          اطلاعات شما برای تبلیغات به اشخاص ثالث فروخته نمی‌شود.
        </p>
        <p>برای درخواست حذف یا اصلاح اطلاعات، از طریق صفحه تماس با ما مکاتبه کنید.</p>
      </Card>
    </section>
  );
}
