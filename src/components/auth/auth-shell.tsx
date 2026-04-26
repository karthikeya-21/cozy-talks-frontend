import Image from "next/image";
import Link from "next/link";

export function AuthShell({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="mb-6">
        <Image
          src="/cozytalks-removebg-preview.png"
          alt="CozyTalks"
          width={112}
          height={112}
          className="h-24 w-24 object-contain"
        />
      </Link>

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white p-8 shadow-2xl shadow-slate-900/20">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        </div>
        {children}
        {footer ? <div className="mt-6 text-sm text-slate-500">{footer}</div> : null}
      </div>
    </div>
  );
}
