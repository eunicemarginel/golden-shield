"use client";

import { useState, type FormEvent } from "react";

export type FormStatus = "idle" | "submitting" | "success" | "error";

/**
 * Submits a native <form> to a Payload form-builder form via
 * /api/form-submissions. By default blank fields are left out; pass
 * `blankValue` to send blanks as that text instead (so email templates
 * never print a raw {{placeholder}} for an optional field).
 */
export function useFormSubmit(formId: number, { blankValue }: { blankValue?: string } = {}) {
  const [status, setStatus] = useState<FormStatus>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Captured before the first await: React nulls out event.currentTarget
    // once the synchronous part of the handler finishes, so referencing
    // event.currentTarget after an await throws instead of resetting the
    // form - which was silently flipping a successful submission to an
    // error state.
    const form = event.currentTarget;
    setStatus("submitting");

    const submissionData = Array.from(new FormData(form).entries())
      .filter(([, value]) => typeof value === "string")
      .map(([field, value]) => ({ field, value: String(value).trim() }))
      .flatMap(({ field, value }) =>
        value !== "" ? [{ field, value }] : blankValue !== undefined ? [{ field, value: blankValue }] : [],
      );

    try {
      const res = await fetch("/api/form-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form: formId, submissionData }),
      });
      if (!res.ok) throw new Error("Submission failed");
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return { status, handleSubmit };
}
