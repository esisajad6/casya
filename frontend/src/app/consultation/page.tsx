import { Card, SectionHeading } from "@/components/ui";

export default function ConsultationPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-8">
      <SectionHeading
        title="درخواست مشاوره حقوقی"
        subtitle="فرم ثبت درخواست در فاز مشاوره فعال می‌شود."
      />
      <Card className="mt-8">
        <p className="text-sm leading-7 text-ink/70">
          پس از اتصال بک‌اند، می‌توانید شرح مسئله را ارسال و وکیل متخصص دریافت کنید.
        </p>
      </Card>
    </section>
  );
}
