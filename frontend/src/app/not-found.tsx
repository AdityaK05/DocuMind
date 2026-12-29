import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FE] px-4 py-10">
      <div className="w-full max-w-md rounded-[32px] border border-[#E9EDF7] bg-white p-8 text-center shadow-sm">
        <p className="text-5xl font-bold text-[#4318FF]">404</p>
        <h1 className="mt-4 text-xl font-bold text-[#2B3674]">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">The address may be mistyped, or the page no longer exists.</p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-2xl bg-[#4318FF] px-5 text-sm font-semibold text-white"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
