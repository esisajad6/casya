import Link from "next/link";
import { Card, SectionHeading } from "@/components/ui";

const services = [
  {
    title: "مشاوره حقوقی آنلاین",
    text: "گفت‌وگوی متنی و صوتی با وکلای پایه یک دادگستری در هر ساعت از شبانه‌روز.",
    badge: "پرطرفدار",
  },
  {
    title: "تنظیم دادخواست و شکواییه",
    text: "تنظیم تخصصی دادخواست، لایحه و شکواییه توسط وکیل، با بررسی مدارک شما.",
    badge: "تخصصی",
  },
  {
    title: "پیگیری پرونده",
    text: "وضعیت پرونده، جلسات رسیدگی و ابلاغیه‌ها را لحظه‌ای در پنل کاربری ببینید.",
  },
  {
    title: "چت با هوش مصنوعی حقوقی",
    text: "پاسخ اولیه به پرسش‌های حقوقی با دستیار هوشمند، پیش از ارجاع به وکیل.",
    badge: "جدید",
  },
  {
    title: "قرارداد و اسناد",
    text: "بررسی و تنظیم قراردادها، مبایعه‌نامه و اسناد رسمی با نظارت وکیل.",
  },
  {
    title: "مطالبات و اجرای احکام",
    text: "پیگیری وصول مطالبات، توقیف اموال و اجرای حکم از مسیر قانونی.",
    badge: "۱۰٪ تخفیف",
  },
];

const features = [
  {
    title: "محرمانگی کامل",
    text: "تمام گفت‌وگوها و مدارک شما رمزنگاری شده و فقط در اختیار وکیل پرونده است.",
  },
  {
    title: "دسترسی سریع به وکیل",
    text: "بدون مراجعه حضوری؛ در کمتر از چند دقیقه به وکیل متخصص وصل شوید.",
  },
  {
    title: "شفافیت هزینه‌ها",
    text: "قبل از شروع هر خدمت، مبلغ دقیق و مراحل کار مشخص و مکتوب است.",
  },
  {
    title: "پیگیری لحظه‌ای",
    text: "از ثبت درخواست تا صدور رأی، وضعیت پرونده را آنلاین دنبال کنید.",
  },
];

const faqs = [
  {
    q: "هزینه مشاوره حقوقی چطور محاسبه می‌شود؟",
    a: "هزینه بر اساس نوع خدمت و تخصص وکیل از قبل در سامانه نمایش داده می‌شود و هیچ مبلغ پنهانی دریافت نمی‌شود.",
  },
  {
    q: "آیا گفت‌وگو با وکیل محرمانه است؟",
    a: "بله. تمام پیام‌ها و مدارک رمزنگاری می‌شوند و طبق اصول محرمانگی وکالت، نزد هیچ شخص ثالثی افشا نمی‌شوند.",
  },
  {
    q: "امکان بازگشت وجه وجود دارد؟",
    a: "اگر خدمت پیش از شروع توسط وکیل تخصیص‌یافته لغو شود، مبلغ کامل به کیف پول شما بازمی‌گردد.",
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="bg-brand-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center md:px-8 md:py-28">
          <p className="text-sm font-bold text-accent-400">دفتر وکالت آنلاین کاسیا</p>
          <h1 className="mt-4 text-3xl font-extrabold leading-snug md:text-5xl">
            بهترین خدمات حقوقی را در کاسیا تجربه کنید
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-white/80">
            از مشاوره فوری با وکیل تا پیگیری کامل پرونده؛ یادگیری و اقدام حقوقی را متوقف نکنید.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/consultation"
              className="btn-primary bg-accent-500 text-brand-950 hover:bg-accent-400"
            >
              مشاهده خدمات
            </Link>
            <Link
              href="/services"
              className="btn-outline border-white text-white hover:bg-white hover:text-brand-900"
            >
              بیشتر بدانید
            </Link>
          </div>
        </div>
      </section>

      {/* خدمات برجسته */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <SectionHeading
          title="خدمات شاخصremark کاسیا"
          subtitle="خدمات حقوقی پرکاربرد، با وکیل متخصص و پیگیری آنلاین"
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Card key={s.title} className="relative">
              {s.badge ? (
                <span className="absolute left-4 top-4 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold text-brand-950">
                  {s.badge}
                </span>
              ) : null}
              <h3 className="text-lg font-extrabold text-brand-900">{s.title}</h3>
              <p className="mt-3 text-sm leading-7 text-ink/70">{s.text}</p>
              <Link
                href="/consultation"
                className="mt-5 inline-block text-sm font-bold text-brand-700 hover:text-brand-900"
              >
                درخواست مشاوره ←
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* اعتمادسازها */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:grid-cols-2 lg:grid-cols-4 md:px-8">
          {features.map((f) => (
            <div key={f.title} className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-xl font-extrabold text-brand-800">
                ✓
              </div>
              <h3 className="mt-4 font-extrabold text-brand-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-7 text-ink/70">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* درباره ما */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:px-8">
        <div>
          <SectionHeading title="درباره کاسیا" align="start" />
          <p className="mt-5 text-sm leading-8 text-ink/70">
            کاسیا پلتفرمی برای دسترسی سریع و شفاف به خدمات حقوقی است؛ جایی که می‌توانید با وکیل
            گفت‌وگو کنید، مدارک را امن ارسال کنید و تمام مراحل پرونده را شفاف پیگیری کنید — بدون
            رفت‌وآمد حضوری و اتلاف وقت.
          </p>
          <Link href="/contact" className="btn-primary mt-6">
            تماس با ما
          </Link>
        </div>
        <div className="card-base flex h-64 items-center justify-center bg-brand-800 text-xl font-extrabold text-white">
          دفتر وکالت آنلاین کاسیا
        </div>
      </section>

      {/* سوالات متداول */}
      <section className="mx-auto max-w-4xl px-4 pb-20 md:px-8">
        <SectionHeading title="سوالات متداول" />
        <div className="mt-8 space-y-4">
          {faqs.map((f) => (
            <details key={f.q} className="card-base p-5">
              <summary className="cursor-pointer font-extrabold text-brand-900">{f.q}</summary>
              <p className="mt-3 text-sm leading-7 text-ink/70">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
