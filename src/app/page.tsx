import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ClipboardList, Globe, Newspaper } from "lucide-react";

import { landingCards } from "@/lib/mock-data";

const iconMap = [Globe, Newspaper, ClipboardList, Globe];

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#1f2b38]">
      <div className="absolute inset-x-0 top-0 z-10 flex justify-end p-6">
        <div className="rounded-full border border-white/10 bg-slate-900/70 px-5 py-3 text-sm text-slate-200 shadow-lg shadow-slate-950/20 backdrop-blur">
          <Link href="/login" className="font-semibold transition hover:text-white">
            Log in
          </Link>
          <Link href="/register" className="ml-4 font-semibold transition hover:text-white">
            Register
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="flex justify-center">
          <Image
            src="/cozytalks-removebg-preview.png"
            alt="CozyTalks"
            width={320}
            height={320}
            className="h-auto w-[220px] sm:w-[280px]"
          />
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {landingCards.map((card, index) => {
            const Icon = iconMap[index] ?? Globe;
            const content = (
              <div className="group flex h-full rounded-[2rem] border border-white/10 bg-white/95 p-6 shadow-2xl shadow-slate-950/10 transition duration-300 hover:-translate-y-1 hover:shadow-slate-950/20">
                <div className="flex-1">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50">
                    {card.icon ? (
                      <Image src={card.icon} alt="" width={40} height={40} className="h-10 w-10 object-contain" />
                    ) : (
                      <Icon className="h-7 w-7 text-rose-500" />
                    )}
                  </div>

                  <h2 className="mt-6 text-xl font-semibold text-slate-900">{card.title}</h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-500">{card.description}</p>
                </div>
                <ArrowRight className="mx-4 h-6 w-6 shrink-0 self-center text-rose-500 transition group-hover:translate-x-1" />
              </div>
            );

            return card.href ? (
              <Link key={card.title} href={card.href} className="block">
                {content}
              </Link>
            ) : (
              <div key={card.title}>{content}</div>
            );
          })}
        </div>

        <div className="mt-10 text-center text-sm text-slate-500">
          Rebuilt with Next.js, Tailwind CSS, TypeScript, JWT auth, and a NestJS-ready API flow.
        </div>
      </div>
    </div>
  );
}
