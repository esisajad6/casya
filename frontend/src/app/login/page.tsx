import { Card, SectionHeading } from "@/components/ui";

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md px-4 py-16 md:px-8">
      <SectionHeading
        title="ورود به کاسیا"
        subtitle="ورود کاربران در فاز احراز هویت فعال می‌شود."
      />
      <Card className="mt-8">
        <p className="text-sm leading-7 text-ink/70">
          این بخش به احراز هویت امن سامانه متصل خواهد شد.
        </p>
      </Card>
    </section>
  );
}
