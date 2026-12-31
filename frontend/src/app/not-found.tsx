import Link from "next/link";
import { SectionHeading } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center md:px-8">
      <p className="text-6xl font-extrabold text-brand-800">۴۰۴</p>
      <div className="mt-6">
        <SectionHeading
          title="صفحه موردنظر یافت نشد"
          subtitle="ممکن است آدرس را اشتباه وارد کرده باشید یا صفحه منتقل شده باشد."
        />
      </div>
      <Link href="/" className="btn-primary mt-8">
        بازگشت به خانه
      </Link>
    </section>
  );
}
