import { ArrowLeft, Scale } from "lucide-react";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-8 sm:px-8">
      <article className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-[0_20px_65px_-30px_#103e3c40] md:grid-cols-2">
        <div className="flex flex-col items-center px-5 py-9 text-center md:items-start md:px-14 md:py-16 md:text-start">
          <Scale aria-hidden="true" className="size-10 text-[#ac7735]" strokeWidth={1.6} />
          <h1 className="mt-5 text-5xl leading-tight font-extrabold md:text-6xl">کاسیا</h1>
          <p className="mt-2 text-lg text-ink/75 md:text-xl">پلتفرم دفتر وکالت آنلاین</p>
          {
            // placeholder — فاز بعد
          }
          <button
            type="button"
            disabled
            className="mt-8 inline-flex cursor-not-allowed items-center gap-6 rounded-xl bg-ink px-6 py-3 font-medium text-white"
          >
            دکمهٔ نمونه
            <ArrowLeft aria-hidden="true" size={18} />
          </button>
          <ul className="mt-10 flex w-full items-center justify-center gap-4 border-t border-ink/10 pt-5 text-sm text-ink/70 md:justify-start">
            <li dir="ltr">Next.js</li>
            <li className="border-x border-ink/20 px-4" dir="ltr">
              RTL
            </li>
            <li>وزیرمتن</li>
          </ul>
        </div>
        <div
          aria-hidden="true"
          className="order-first grid place-items-center bg-ink md:order-last"
        >
          <svg viewBox="0 0 360 360" className="h-52 max-w-full sm:h-64 md:h-auto md:w-full">
            <path fill="#19514d" d="M56 304V166a124 124 0 0 1 248 0v138Z" />
            <circle cx="180" cy="143" r="67" fill="#e6b875" />
            <g fill="none" stroke="#efcf99" strokeWidth="1.5">
              <path d="M43 304V166a137 137 0 0 1 274 0v138M20 304h320M48 314h264" />
              <path d="M89 100v20m-10-10h20m167-26v14m-7-7h14m7 26v8m-4-4h8" />
            </g>
            <g fill="#faf0d9" stroke="#103e3c" strokeWidth="3" strokeLinejoin="round">
              <path d="M66 167 180 111l114 56Z" />
              <path fill="#19514d" d="m101 159 79-38 79 38Z" />
              <circle cx="180" cy="143" r="7" fill="#e6b875" />
              <path d="M76 167h208v13H76z" />
              {[99, 153, 207, 261].map((x) => (
                <g key={x} transform={`translate(${x} 180)`}>
                  <path d="M-10 0h20l2 94h-24Z" />
                  <path d="M-16 0h32v10h-32zM-16 84h32v10h-32z" />
                  <path d="M0 17v60" stroke="#d9b581" />
                </g>
              ))}
              <path d="M76 274h208v10H76zM64 284h232v10H64zM52 294h256v10H52z" />
            </g>
          </svg>
        </div>
      </article>
    </main>
  );
}
