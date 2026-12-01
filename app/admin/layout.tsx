import type { Metadata } from "next";

// The admin is for AS Motors only: keep it out of search engines.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="mx-auto w-full max-w-3xl px-gutter pt-6 pb-12 lg:pt-10">{children}</div>;
}
