import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
      <p className="text-sm uppercase tracking-[0.28em] text-black/55">404</p>
      <h1 className="mt-3 text-4xl font-semibold text-black">This page is not in the collection.</h1>
      <p className="mt-3 text-sm text-black/70">
        The look you’re trying to reach may have moved. Explore the latest affordable fashion styles instead.
      </p>
      <Link
        href="/fashion"
        className="mt-6 inline-flex items-center rounded-full bg-black px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800"
      >
        Explore Fashion
      </Link>
    </main>
  );
}
