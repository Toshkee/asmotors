"use client";

import { useActionState, useState } from "react";
import { login } from "../actions";
import type { Texts } from "@/lib/admin-i18n";

export function LoginForm({ t }: { t: Texts }) {
  const [state, action, pending] = useActionState(login, {});
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="mt-6 space-y-3">
      {/* Lets the phone's password manager save and fill the password */}
      <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
      <div className="relative">
        <label htmlFor="password" className="sr-only">
          {t.password}
        </label>
        <input
          id="password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          // With "Show" on, phones would otherwise capitalise or autocorrect the password
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder={t.password}
          required
          autoFocus
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "login-error" : undefined}
          className="h-12 w-full rounded-xl border border-line bg-panel-2 pr-16 pl-4 text-base outline-none transition placeholder:text-mute focus:border-white/40 aria-invalid:border-brand"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute inset-y-0 right-0 px-4 text-sm text-mute"
          aria-pressed={show}
        >
          {show ? t.hide : t.show}
        </button>
      </div>
      {state.error && (
        <p id="login-error" role="alert" className="text-sm text-brand">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-12 w-full rounded-xl bg-brand font-medium transition active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? t.checking : t.logIn}
      </button>
    </form>
  );
}
