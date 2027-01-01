import Link from "next/link";
import { Card, SectionHeading } from "@/components/ui";

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 md:px-8">
      <SectionHeading
        title="درباره کاسیا"
        subtitle="پلتفرم دفتر وکالت آنلاین برای مشاوره، تنظیم اسناد و پیگیری پرونده"
      />
      <Card className="mt-10 space-y-4 text-sm leading-8 text-ink/80">
        <p>
          کاسیا بستری امن برای دسترسی سریع‌تر به خدمات حقوقی است. کاربر می‌تواند پس از ثبت‌نام و
          ورود، درخواست مشاوره ثبت کند، شرح پرونده را ارائه دهد و مراحل رسیدگی به درخواست خود را در
          پنل کاربری پیگیری کند.
        </p>
        <p>
          هدف ما ساده‌کردن شروع فرایند حقوقی، شفاف بودن وضعیت درخواست و کاهش رفت‌وآمدهای غیرضروری
          است؛ بدون اینکه جایگزین مشاوره حضوری وکیل در موارد پیچیده شویم.
        </p>
        <p>برای شروع، از صفحه خدمات با انواع خدمات آشنا شوید یا مستقیم درخواست مشاوره ثبت کنید.</p>
      </Card>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/services" className="btn-primary">
          مشاهده خدمات
        </Link>
        <Link href="/consultation" className="btn-primary">
          درخواست مشاوره
        </Link>
      </div>
    </section>
  );
}
