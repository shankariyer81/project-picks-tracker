"use client";

import { useActionState } from "react";
import { buttonStyle } from "@/components/button-style";
import { HANDLE_MAX, HANDLE_MIN } from "@/lib/handle";
import { chooseHandle } from "./actions";

export function HandleForm({ next }: { next: string }) {
  const [state, action, saving] = useActionState(chooseHandle, {
    handle: "",
    error: null,
  });

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div className="space-y-2">
        <label htmlFor="handle" className="block font-semibold">
          Handle
        </label>
        <div className="flex min-h-12 items-center rounded-md border border-line bg-panel px-4 focus-within:border-accent">
          <span aria-hidden className="text-quiet">
            @
          </span>
          <input
            id="handle"
            name="handle"
            defaultValue={state.handle}
            // React resets the form after each try. The key keeps what was typed.
            key={state.handle}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={state.error !== null}
            aria-describedby="handle-rules handle-error"
            className="min-h-12 w-full bg-transparent pl-1 text-lg outline-none"
          />
        </div>
        <p id="handle-rules" className="text-sm text-quiet">
          {HANDLE_MIN} to {HANDLE_MAX} characters: lowercase letters, numbers
          and underscores.
        </p>
        <p id="handle-error" role="alert" className="text-wrong">
          {state.error}
        </p>
      </div>
      <button disabled={saving} className={buttonStyle}>
        {saving ? "Saving" : "Save handle"}
      </button>
    </form>
  );
}
