"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { type SaveState, addCar, removeCar, saveCar } from "./actions";
import { PhotoManager, usePhotos } from "./PhotoManager";
import { Sheet } from "@/components/Sheet";
import { type Texts, fmt } from "@/lib/admin-i18n";
import { ArrowLeft, ArrowRight } from "@/components/icons";
import { BODIES, DRIVETRAINS, FUELS, STATUSES, TRANSMISSIONS, type Car, type Status, type StripItem, statusOf } from "@/lib/cars";

const num = (n: number | null | undefined) => (n == null ? "" : n.toLocaleString("de-DE"));

/**
 * Add a car (no `car`) or edit one. Change anything, then Save (one button, always
 * at the bottom of the screen). Leaving with unsaved changes asks first.
 */
export function CarForm({
  car,
  makes,
  strip,
  added,
  t,
}: {
  car?: Car;
  makes: string[];
  /** The Featured strip in its current order */
  strip: StripItem[];
  added?: boolean;
  t: Texts;
}) {
  const [action] = useState(() => (car ? saveCar.bind(null, car.slug) : addCar));
  const [state, dispatch, saving] = useActionState<SaveState, FormData>(action, {});
  const [, startTransition] = useTransition();
  // Edits made vs. edits included in the last save: tells if there is anything left to save
  const [edits, setEdits] = useState(0);
  const [sentEdits, setSentEdits] = useState(0);
  const changed = () => setEdits((n) => n + 1);
  const dirty = edits > (state.saved ? sentEdits : 0);
  const photos = usePhotos(car?.photos ?? [], changed);
  const [status, setStatus] = useState<Status>(car ? statusOf(car) : "sale");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const err = state.errors ?? {};
  const busy = saving || photos.uploading > 0;

  // Warn before leaving the page with unsaved changes
  useEffect(() => {
    if (!dirty || saving) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, saving]);

  // After a failed save, jump to the first field that needs fixing
  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // send it ourselves, so the form keeps what was typed
    const data = new FormData(e.currentTarget);
    setSentEdits(edits);
    startTransition(() => dispatch(data));
  };

  const label = saving
    ? car
      ? t.saving
      : t.adding
    : photos.uploading
      ? fmt(t.uploading, { n: photos.uploading })
      : !car
        ? t.addCarButton
        : dirty
          ? t.saveChanges
          : state.saved
            ? t.saved
            : t.noChanges;

  return (
    <>
      <form ref={form} onSubmit={submit} onChange={changed} noValidate className="mt-3">
        {added && !dirty && (
          <p role="status" className="mb-4 rounded-2xl border border-line bg-panel px-4 py-3 text-sm">
            {t.added}
          </p>
        )}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl leading-tight">{car ? `${car.make} ${car.model}` : t.addACar}</h1>
            {car?.trim && <p className="mt-1 truncate text-sm text-mute">{car.trim}</p>}
          </div>
          {car && (
            <a
              href={`/cars/${car.slug}`}
              target="_blank"
              className="flex h-9 shrink-0 items-center rounded-full border border-line bg-panel px-3.5 text-sm transition hover:border-white/25"
            >
              {t.viewOnSite}
            </a>
          )}
        </div>

        <PhotoManager photos={photos} error={err.photos} t={t} />

        {/* Status: the most common change, so it's near the top. A new car can't be sold yet. */}
        <fieldset className="mt-6 rounded-2xl border border-line bg-panel p-4">
          <legend className="sr-only">{t.status}</legend>
          <div className={`grid gap-1 rounded-xl bg-panel-2 p-1 ${car ? "grid-cols-3" : "grid-cols-2"}`}>
            {STATUSES.filter((s) => car || s !== "sold").map((s) => (
              <label key={s} className="min-w-0">
                <input
                  type="radio"
                  name="status"
                  value={s}
                  defaultChecked={status === s}
                  onChange={() => setStatus(s)}
                  className="peer sr-only"
                />
                <span
                  className={`flex h-10 cursor-pointer items-center justify-center rounded-lg px-1 text-center text-[13px] leading-tight font-medium text-white/75 transition peer-focus-visible:ring-2 peer-focus-visible:ring-white/60 sm:text-sm ${
                    s === "sold" ? "peer-checked:bg-brand peer-checked:text-white" : "peer-checked:bg-white peer-checked:text-ink"
                  }`}
                >
                  {t.statuses[s]}
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-mute">{t.statusHints[status]}</p>
        </fieldset>

        {/* Sold cars leave the strip, so the choice is only offered for cars for sale or coming */}
        {status !== "sold" && <FeaturedPicker car={car} strip={strip} onMove={changed} t={t} />}

        <Section title={t.sectionPrice}>
          <Field label={t.price} name="price" error={err.price} hint={t.priceHint}>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-mute">€</span>
              <input {...inputProps("price", err.price)} defaultValue={num(car?.price)} inputMode="numeric" placeholder={t.pricePlaceholder} className={`${inputClass} pl-9`} />
            </div>
          </Field>
        </Section>

        <Section title={t.sectionCar}>
          <Field label={t.make} name="make" error={err.make}>
            {/* Suggests the brands already on the site, so the same brand is always spelled the same */}
            <input {...inputProps("make", err.make)} defaultValue={car?.make} list="makes" autoCapitalize="words" placeholder={`${t.eg} Audi`} className={inputClass} />
            <datalist id="makes">
              {makes.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </Field>
          <Field label={t.model} name="model" error={err.model}>
            <input {...inputProps("model", err.model)} defaultValue={car?.model} placeholder={`${t.eg} Q5`} className={inputClass} />
          </Field>
          <Field label={t.version} name="trim" error={err.trim} hint={t.versionHint} wide>
            <input {...inputProps("trim", err.trim)} defaultValue={car?.trim} className={inputClass} />
          </Field>
          <Field label={t.year} name="year" error={err.year}>
            <input {...inputProps("year", err.year)} defaultValue={car?.year} inputMode="numeric" maxLength={4} placeholder={String(new Date().getFullYear())} className={inputClass} />
          </Field>
          <Field label={t.hp} name="hp" error={err.hp}>
            <input {...inputProps("hp", err.hp)} defaultValue={car?.hp} inputMode="numeric" className={inputClass} />
          </Field>
          <Field label={t.km} name="km" error={err.km} hint={t.kmHint}>
            <input {...inputProps("km", err.km)} defaultValue={num(car?.km)} inputMode="numeric" className={inputClass} />
          </Field>
          <Field label={t.color} name="color" error={err.color} wide>
            <input {...inputProps("color", err.color)} defaultValue={car?.color} className={inputClass} />
          </Field>
        </Section>

        <Section title={t.sectionTech}>
          <Field label={t.engine} name="engine" error={err.engine} hint={t.engineHint}>
            <input {...inputProps("engine", err.engine)} defaultValue={car?.engine} className={inputClass} />
          </Field>
          <Field label={t.fuel} name="fuel" error={err.fuel}>
            <Select name="fuel" options={FUELS} value={car?.fuel} error={err.fuel} t={t} />
          </Field>
          <Field label={t.transmission} name="transmission" error={err.transmission}>
            <Select name="transmission" options={TRANSMISSIONS} value={car?.transmission} error={err.transmission} t={t} />
          </Field>
          <Field label={t.drivetrain} name="drivetrain" error={err.drivetrain}>
            <Select name="drivetrain" options={DRIVETRAINS} value={car?.drivetrain} error={err.drivetrain} t={t} />
          </Field>
          <Field label={t.body} name="body" error={err.body}>
            <Select name="body" options={BODIES} value={car?.body} error={err.body} t={t} />
          </Field>
        </Section>

        {car && (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="mt-8 h-11 w-full rounded-xl border border-brand/50 text-sm font-medium text-brand transition hover:bg-brand/10"
          >
            {t.deleteCar}
          </button>
        )}

        {/* Save bar: always in reach of the thumb */}
        <div className="sticky bottom-0 z-10 -mx-gutter mt-6 border-t border-line bg-ink/90 px-gutter pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-xl">
          {state.error && (
            <p role="alert" className="mb-2 text-sm text-brand">
              {state.error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy || (!!car && !dirty)}
            className="h-12 w-full rounded-xl bg-brand font-medium transition active:scale-[0.98] disabled:bg-panel-2 disabled:text-mute"
          >
            {label}
          </button>
        </div>
      </form>

      {car && confirmDelete && <DeleteSheet car={car} t={t} onClose={() => setConfirmDelete(false)} />}
    </>
  );
}

function DeleteSheet({ car, t, onClose }: { car: Car; t: Texts; onClose: () => void }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const name = `${car.make} ${car.model}`;

  return (
    <Sheet
      label={`Delete ${name}`}
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="h-12 flex-1 rounded-xl border border-line bg-panel-2 font-medium">
            {t.cancel}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await removeCar(car.slug);
                if (res?.error) setError(res.error);
              })
            }
            className="h-12 flex-1 rounded-xl bg-brand font-medium disabled:opacity-60"
          >
            {pending ? t.deleting : t.delete}
          </button>
        </div>
      }
    >
      <div className="px-gutter pt-4 pb-5 lg:p-8">
        <h2 className="font-display text-xl">{t.deleteTitle}</h2>
        <p className="mt-2 text-sm text-mute">
          {fmt(t.deleteBody, { name: `${name} ${car.trim}`.trim(), n: car.photos.length })}
        </p>
        {!car.sold && <p className="mt-3 text-sm text-white/80">{t.deleteSoldHint}</p>}
        {error && (
          <p role="alert" className="mt-3 text-sm text-brand">
            {error}
          </p>
        )}
      </div>
    </Sheet>
  );
}

const inputClass =
  "h-12 w-full rounded-xl border border-line bg-panel-2 px-4 text-base outline-none transition placeholder:text-white/30 focus:border-white/40 aria-invalid:border-brand";

const inputProps = (name: string, error?: string) => ({
  id: name,
  name,
  type: "text",
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${name}-error` : undefined,
});

/**
 * "Featured" switch: puts the car in the big photos at the top of the site (with its cover
 * photo). When on, shows the strip's order with this car in it, and arrows to move it.
 */
function FeaturedPicker({ car, strip, onMove, t }: { car?: Car; strip: StripItem[]; onMove: () => void; t: Texts }) {
  const index = car ? strip.findIndex((s) => s.slug === car.slug) : -1;
  const [on, setOn] = useState(index >= 0);
  // Place from 1. A car newly added to the strip goes first
  const [place, setPlace] = useState(index >= 0 ? index + 1 : 1);
  const others = strip.filter((s) => s.slug !== car?.slug);
  const order = [...others];
  order.splice(place - 1, 0, { slug: "", name: car ? `${car.make} ${car.model}` : t.thisCar });
  const move = (to: number) => {
    setPlace(to);
    onMove();
  };

  return (
    <div className="mt-3 rounded-2xl border border-line bg-panel p-4">
      <label className="flex cursor-pointer items-center gap-4">
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{t.featured}</span>
          <span className="block text-sm text-mute">{on ? t.featuredOn : t.featuredOff}</span>
        </span>
        <input
          type="checkbox"
          name="featured"
          checked={on}
          onChange={(e) => setOn(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-8 w-[52px] shrink-0 rounded-full bg-white/15 transition peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-white/60 after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
        />
      </label>

      {on && (
        <div className="mt-4 border-t border-line pt-4">
          <input type="hidden" name="featuredPos" value={place} />
          <p className="text-xs font-semibold tracking-[0.16em] text-mute uppercase">{t.featuredOrder}</p>
          <ol className="mt-2 space-y-1">
            {order.map((s, i) => (
              <li
                key={s.slug || "this"}
                className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm ${
                  s.slug ? "text-white/60" : "bg-white font-medium text-ink"
                }`}
              >
                <span className="w-4 shrink-0 text-center tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate">{s.name}</span>
                {!s.slug && (
                  <span className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => move(place - 1)}
                      disabled={place === 1}
                      aria-label={t.moveUp}
                      className="grid size-8 place-items-center rounded-full bg-ink/10 transition disabled:opacity-30"
                    >
                      <ArrowLeft width={16} height={16} className="rotate-90" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(place + 1)}
                      disabled={place > others.length}
                      aria-label={t.moveDown}
                      className="grid size-8 place-items-center rounded-full bg-ink/10 transition disabled:opacity-30"
                    >
                      <ArrowRight width={16} height={16} className="rotate-90" />
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-7">
      <legend className="text-xs font-semibold tracking-[0.16em] text-mute uppercase">{title}</legend>
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">{children}</div>
    </fieldset>
  );
}

function Field({
  label,
  name,
  error,
  hint,
  wide,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  // Fields with a hint get the full width, so the hint has room on phones
  return (
    <div className={wide || hint ? "col-span-2" : "col-span-1"}>
      <label htmlFor={name} className="mb-1.5 block text-sm">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 text-sm text-brand">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-mute">{hint}</p>
      )}
    </div>
  );
}

function Select({
  name,
  options,
  value,
  error,
  t,
}: {
  name: string;
  options: readonly string[];
  value?: string;
  error?: string;
  t: Texts;
}) {
  return (
    <div className="relative">
      <select
        id={name}
        name={name}
        defaultValue={value ?? ""}
        aria-invalid={error ? true : undefined}
        className={`${inputClass} appearance-none pr-10`}
      >
        {!value && (
          <option value="" disabled>
            {t.choose}
          </option>
        )}
        {options.map((o) => (
          <option key={o} value={o}>
            {t.choices[o] ?? o}
          </option>
        ))}
      </select>
      <svg
        aria-hidden
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-mute"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
  );
}
