"use client";

import { useRef, useState } from "react";
import { Sheet } from "./Sheet";
import { type Car, formatKm, formatPrice, titleOf } from "@/lib/cars";
import { photoAsJpeg, logoPng } from "@/lib/share/images";

type Option = "photos" | "pdf" | "link" | "invite";

/**
 * "Share" on a car: pick what to send (photos, a PDF spec sheet, the car's link,
 * an invite to the site), then the phone's own share menu opens with all of it.
 *
 * Phones only allow the share menu straight after a tap, so photos and the PDF
 * are prepared in the background while the options are being picked; the Share
 * button waits until they are ready instead of making the tap wait.
 */
export function ShareCar({ car }: { car: Car }) {
  const [open, setOpen] = useState(false);
  const prep = usePreparedFiles(car);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          prep.start("photos");
        }}
        className="flex h-10 items-center gap-2 rounded-full border border-line bg-panel-2 px-4 text-sm transition hover:border-white/25 active:scale-95"
      >
        <ShareIcon /> Share
      </button>
      {open && <ShareSheet car={car} prep={prep} onClose={() => setOpen(false)} />}
    </>
  );
}

function ShareSheet({
  car,
  prep,
  onClose,
}: {
  car: Car;
  prep: ReturnType<typeof usePreparedFiles>;
  onClose: () => void;
}) {
  const [picked, setPicked] = useState<Record<Option, boolean>>({ photos: true, pdf: false, link: true, invite: false });
  const [note, setNote] = useState<string | null>(null);

  const toggle = (o: Option) => {
    const on = !picked[o];
    setPicked({ ...picked, [o]: on });
    setNote(null);
    if (on && (o === "photos" || o === "pdf")) prep.start(o);
  };

  const waiting = (picked.photos && !prep.ready.photos) || (picked.pdf && !prep.ready.pdf);
  const failed = (picked.photos && prep.failed.photos) || (picked.pdf && prep.failed.pdf);
  const nothing = !Object.values(picked).some(Boolean);

  const share = () => {
    const origin = window.location.origin;
    const carUrl = `${origin}/cars/${car.slug}`;
    const lines = [
      `${titleOf(car)} · ${car.year} · ${formatKm(car.km)} · ${car.hp} HP`,
      formatPrice(car),
      picked.link ? carUrl : "",
      picked.invite ? `See all our cars at AS Motors, Tirana: ${origin}` : "",
    ].filter(Boolean);
    const text = lines.join("\n");
    const files = [
      ...(picked.photos ? prep.files.photos : []),
      ...(picked.pdf && prep.files.pdf ? [prep.files.pdf] : []),
    ];
    const hasLinks = picked.link || picked.invite;

    // Some apps (WhatsApp on iPhone) drop the text when pictures are attached,
    // so the links also go to the clipboard, ready to paste.
    if (files.length && hasLinks) navigator.clipboard?.writeText(text).catch(() => {});

    if (files.length && navigator.canShare?.({ files })) {
      navigator
        .share({ files, text, title: titleOf(car) })
        .then(() => setNote(hasLinks ? "Sent. The link is also copied, paste it if it didn't come through." : "Sent."))
        .catch(() => {});
      return;
    }
    if (files.length) {
      // Desktop browsers that can't share files: download them instead
      for (const f of files) download(f);
      if (hasLinks) navigator.clipboard?.writeText(text).catch(() => {});
      setNote(`Downloaded ${files.length} file${files.length > 1 ? "s" : ""}${hasLinks ? ", link copied" : ""}.`);
      return;
    }
    if (navigator.share) {
      navigator.share({ text, title: titleOf(car) }).catch(() => {});
      return;
    }
    navigator.clipboard?.writeText(text).then(
      () => setNote("Copied, paste it anywhere."),
      () => setNote("Couldn't copy, please try again."),
    );
  };

  const options: { id: Option; label: string; hint: string }[] = [
    { id: "photos", label: `Photos (${car.photos.length})`, hint: "Sent as pictures" },
    { id: "pdf", label: "PDF document", hint: "One page: photos, specs and price" },
    { id: "link", label: "Direct link to this car", hint: "Opens this car on the site" },
    { id: "invite", label: "Invite to AS Motors", hint: "Link to all our cars" },
  ];

  return (
    <Sheet
      label="Share this car"
      onClose={onClose}
      footer={
        <button
          type="button"
          onClick={share}
          disabled={waiting || nothing || failed}
          className="h-12 w-full rounded-xl bg-brand font-medium transition disabled:opacity-50"
        >
          {failed ? "Couldn't prepare the files" : waiting ? "Preparing…" : "Share"}
        </button>
      }
    >
      <div className="px-gutter pt-4 pb-5 lg:p-8">
        <h2 className="font-display text-xl">Share this car</h2>
        <p className="mt-1 text-sm text-mute">{titleOf(car)}</p>
        <div className="mt-5 divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {options.map((o) => (
            <label key={o.id} className="flex cursor-pointer items-center gap-3 bg-panel-2 px-4 py-3.5">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px]">{o.label}</span>
                <span className="block text-xs text-mute">{o.hint}</span>
              </span>
              <input
                type="checkbox"
                checked={picked[o.id]}
                onChange={() => toggle(o.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="grid size-6 shrink-0 place-items-center rounded-md border border-white/25 transition peer-checked:border-brand peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-white/60"
              >
                {picked[o.id] && (
                  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                )}
              </span>
            </label>
          ))}
        </div>
        {note && (
          <p className="mt-4 text-sm text-white/80" role="status">
            {note}
          </p>
        )}
      </div>
    </Sheet>
  );
}

/** Photos (as JPEG) and the PDF, made once per car and kept while the page is open */
function usePreparedFiles(car: Car) {
  const started = useRef<Partial<Record<"photos" | "pdf", boolean>>>({});
  const [files, setFiles] = useState<{ photos: File[]; pdf?: File }>({ photos: [] });
  const [ready, setReady] = useState({ photos: false, pdf: false });
  const [failed, setFailed] = useState({ photos: false, pdf: false });
  const base = `AS-Motors-${`${car.make}-${car.model}-${car.year}`.replace(/[^A-Za-z0-9]+/g, "-")}`;

  const jpegs = useRef<Promise<Blob[]> | null>(null);
  const loadJpegs = () => (jpegs.current ??= Promise.all(car.photos.map((p) => photoAsJpeg(p.src))));

  const start = (what: "photos" | "pdf") => {
    if (started.current[what]) return;
    started.current[what] = true;
    setFailed((f) => ({ ...f, [what]: false }));
    const job =
      what === "photos"
        ? loadJpegs().then((blobs) => {
            const photos = blobs.map((b, i) => new File([b], `${base}-${i + 1}.jpg`, { type: "image/jpeg" }));
            setFiles((f) => ({ ...f, photos }));
          })
        : Promise.all([import("@/lib/share/pdf"), loadJpegs(), logoPng()]).then(async ([{ carPdf }, blobs, logo]) => {
            const url = `${window.location.origin}/cars/${car.slug}`;
            const pdf = await carPdf({ car, url, logo, photos: blobs });
            setFiles((f) => ({ ...f, pdf: new File([pdf], `${base}.pdf`, { type: "application/pdf" }) }));
          });
    job.then(
      () => setReady((r) => ({ ...r, [what]: true })),
      () => {
        started.current[what] = false; // let a later tap try again
        setFailed((f) => ({ ...f, [what]: true }));
      },
    );
  };

  return { start, files, ready, failed };
}

function download(file: File) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function ShareIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  );
}
