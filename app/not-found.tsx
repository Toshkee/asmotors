import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-4xl text-brand">404</p>
      <h1 className="mt-4 font-display text-xl">This car isn&apos;t here anymore</h1>
      <p className="mt-2 text-mute">It may have been sold. Have a look at what&apos;s in stock now.</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-12 items-center rounded-xl bg-brand px-6 font-medium"
      >
        View inventory
      </Link>
    </div>
  );
}
