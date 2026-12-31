import { Card, SectionHeading } from "@/components/ui";

export default function BlogPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
      <SectionHeading
        title="مجله حقوقی کاسیا"
        subtitle="آموزش‌ها و نکات حقوقی کاربردی به‌زودی در این بخش منتشر می‌شود."
      />
      <div className="mt-10">
        <Card>
          <p className="text-sm leading-7 text-ink/70">
            مقاله‌ای منتشر نشده است. محتوای آموزشی در فازهای بعدی اضافه می‌شود.
          </p>
        </Card>
      </div>
    </section>
  );
}
