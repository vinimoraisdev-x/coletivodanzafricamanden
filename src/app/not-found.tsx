import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bogolan flex min-h-[70vh] flex-col items-center justify-center px-5 text-center text-bone">
      <p className="kicker text-gold">404</p>
      <h1 className="font-display mt-4 text-5xl">Este caminho ainda não foi tocado.</h1>
      <Link href="/" className="mt-8 rounded-full bg-clay px-6 py-3 text-sm uppercase tracking-[0.16em]">
        Voltar ao início
      </Link>
    </div>
  );
}
