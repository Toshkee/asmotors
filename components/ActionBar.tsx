/** Fixed bottom bar on phones (hidden from lg up), within thumb reach. */
export function ActionBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/90 px-gutter pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
      <div className="flex gap-2">{children}</div>
    </div>
  );
}

export function btn(kind: "primary" | "ghost") {
  const common =
    "flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-[15px] font-medium transition active:scale-[0.98]";
  return kind === "primary"
    ? `${common} bg-brand text-white`
    : `${common} border border-line bg-panel-2 text-white`;
}
