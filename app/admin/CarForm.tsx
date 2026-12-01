"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { type SaveState, addCar, removeCar, saveCar } from "./actions";
import { PhotoManager, usePhotos } from "./PhotoManager";
import { Sheet } from "@/components/Sheet";
import { BODIES, DRIVETRAINS, FUELS, TRANSMISSIONS, type Car } from "@/lib/cars";

const num = (n: number | null | undefined) => (n == null ? "" : n.toLocaleString("de-DE"));

/**
 * Add a car (no `car`) or edit one. Change anything, then Save (one button, always
 * at the bottom of the screen). Leaving with unsaved changes asks first.
 */
export function CarForm({ car, makes, added }: { car?: Car; makes: string[]; added?: boolean }) {
  const [action] = useState(() => (car ? saveCar.bind(null, car.slug) : addCar));
  const [state, dispatch, saving] = useActionState<SaveState, FormData>(action, {});
  const [, startTransition] = useTransition();
  // Edits made vs. edits included in the last save: tells if there is anything left to save
  const [edits, setEdits] = useState(0);
  const [sentEdits, setSentEdits] = useState(0);
  const changed = () => setEdits((n) => n + 1);
  const dirty = edits > (state.saved ? sentEdits : 0);
  const photos = usePhotos(car?.photos ?? [], changed);
  const [sold, setSold] = useState(!!car?.sold);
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
      ? "Saving…"
      : "Adding…"
    : photos.uploading
      ? `Uploading photos… ${photos.uploading} left`
      : !car
        ? "Add car"
        : dirty
          ? "Save changes"
          : state.saved
            ? "Saved ✓"
            : "No changes yet";

  return (
    <>
      <form ref={form} onSubmit={submit} onChange={changed} noValidate className="mt-3">
        {added && !dirty && (
          <p role="status" className="mb-4 rounded-2xl border border-line bg-panel px-4 py-3 text-sm">
            Added to the site ✓ You can keep editing it here.
          </p>
        )}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl leading-tight">{car ? `${car.make} ${car.model}` : "Add a car"}</h1>
            {car?.trim && <p className="mt-1 truncate text-sm text-mute">{car.trim}</p>}
          </div>
          {car && (
            <a
              href={`/cars/${car.slug}`}
              target="_blank"
              className="flex h-9 shrink-0 items-center rounded-full border border-line bg-panel px-3.5 text-sm transition hover:border-white/25"
            >
              View on site
            </a>
          )}
        </div>

        <PhotoManager photos={photos} error={err.photos} />

        {/* Sold: the most common change, so it's near the top */}
        {car && (
          <label className="mt-6 flex cursor-pointer items-center gap-4 rounded-2xl border border-line bg-panel p-4">
            <span className="min-w-0 flex-1">
              <span className="block font-medium">Sold</span>
              <span className="block text-sm text-mute">
                {sold ? "Shown greyed out with a SOLD stamp, at the end of the list." : "For sale: shown normally on the site."}
              </span>
            </span>
            <input
              type="checkbox"
              name="sold"
              defaultChecked={car.sold}
              onChange={(e) => setSold(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="relative h-8 w-[52px] shrink-0 rounded-full bg-white/15 transition peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-white/60 after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
            />
          </label>
        )}

        <Section title="Price">
          <Field label="Price (EUR)" name="price" error={err.price} hint="Leave empty to show “Price on request”.">
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-mute">€</span>
              <input {...inputProps("price", err.price)} defaultValue={num(car?.price)} inputMode="numeric" placeholder="Price on request" className={`${inputClass} pl-9`} />
            </div>
          </Field>
        </Section>

        <Section title="The car">
          <Field label="Make" name="make" error={err.make}>
            {/* Suggests the brands already on the site, so the same brand is always spelled the same */}
            <input {...inputProps("make", err.make)} defaultValue={car?.make} list="makes" autoCapitalize="words" placeholder="e.g. Audi" className={inputClass} />
            <datalist id="makes">
              {makes.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </Field>
          <Field label="Model" name="model" error={err.model}>
            <input {...inputProps("model", err.model)} defaultValue={car?.model} placeholder="e.g. Q5" className={inputClass} />
          </Field>
          <Field label="Version" name="trim" error={err.trim} hint="Optional, e.g. 40 TDI quattro S line" wide>
            <input {...inputProps("trim", err.trim)} defaultValue={car?.trim} className={inputClass} />
          </Field>
          <Field label="Year" name="year" error={err.year}>
            <input {...inputProps("year", err.year)} defaultValue={car?.year} inputMode="numeric" maxLength={4} placeholder={String(new Date().getFullYear())} className={inputClass} />
          </Field>
          <Field label="Horsepower" name="hp" error={err.hp}>
            <input {...inputProps("hp", err.hp)} defaultValue={car?.hp} inputMode="numeric" className={inputClass} />
          </Field>
          <Field label="Kilometres" name="km" error={err.km} hint="0 = new. Empty = “km on request”.">
            <input {...inputProps("km", err.km)} defaultValue={num(car?.km)} inputMode="numeric" className={inputClass} />
          </Field>
          <Field label="Colour" name="color" error={err.color} wide>
            <input {...inputProps("color", err.color)} defaultValue={car?.color} className={inputClass} />
          </Field>
        </Section>

        <Section title="Technical">
          <Field label="Engine" name="engine" error={err.engine} hint="e.g. 2.0 TDI, 4.0 V8, Electric">
            <input {...inputProps("engine", err.engine)} defaultValue={car?.engine} className={inputClass} />
          </Field>
          <Field label="Fuel" name="fuel" error={err.fuel}>
            <Select name="fuel" options={FUELS} value={car?.fuel} error={err.fuel} />
          </Field>
          <Field label="Gearbox" name="transmission" error={err.transmission}>
            <Select name="transmission" options={TRANSMISSIONS} value={car?.transmission} error={err.transmission} />
          </Field>
          <Field label="Drive" name="drivetrain" error={err.drivetrain}>
            <Select name="drivetrain" options={DRIVETRAINS} value={car?.drivetrain} error={err.drivetrain} />
          </Field>
          <Field label="Body" name="body" error={err.body}>
            <Select name="body" options={BODIES} value={car?.body} error={err.body} />
          </Field>
        </Section>

        {car && (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="mt-8 h-11 w-full rounded-xl border border-brand/50 text-sm font-medium text-brand transition hover:bg-brand/10"
          >
            Delete this car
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

      {car && confirmDelete && <DeleteSheet car={car} onClose={() => setConfirmDelete(false)} />}
    </>
  );
}

function DeleteSheet({ car, onClose }: { car: Car; onClose: () => void }) {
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
            Cancel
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
            {pending ? "Deleting…" : "Delete"}
          </button>
        </div>
      }
    >
      <div className="px-gutter pt-4 pb-5 lg:p-8">
        <h2 className="font-display text-xl">Delete this car?</h2>
        <p className="mt-2 text-sm text-mute">
          {name} {car.trim} and its {car.photos.length} photos will be removed from the site for good. This can&apos;t be
          undone.
        </p>
        {!car.sold && (
          <p className="mt-3 text-sm text-white/80">Sold it? You can mark it as sold instead, so it stays on the site.</p>
        )}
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

function Select({ name, options, value, error }: { name: string; options: readonly string[]; value?: string; error?: string }) {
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
            Choose…
          </option>
        )}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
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
