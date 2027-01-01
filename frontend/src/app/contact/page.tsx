import Link from "next/link";
import { Card, SectionHeading } from "@/components/ui";

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-8">
      <SectionHeading title="تماس با ما" subtitle="شنبه تا چهارشنبه، ۹ تا ۱۷" />
      <Card className="mt-10 space-y-3 text-sm leading-7">
        <p>
          تلفن: <span dir="ltr">021 - 22 22 22 22</span>
        </p>
        <p>
          ایمیل: <span dir="ltr">info@kasia.ir</span>
        </p>
        <p>برای درخواست مشاوره از دکمه «مشاوره حقوقی» در هدر استفاده کنید.</p>
        <p>
          سؤال پرتکرار دارید؟{" "}
          <Link href="/faq" className="font-bold text-brand-800 hover:text-brand-600">
            پرسش‌های متداول
          </Link>{" "}
          را ببینید.
        </p>
      </Card>
    </section>
  );
}
