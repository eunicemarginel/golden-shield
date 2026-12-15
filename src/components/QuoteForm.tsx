"use client";

import type { ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircleIcon } from "@/components/icons";
import { fieldClassName } from "@/components/ContactForm";
import { useFormSubmit } from "@/components/useFormSubmit";
import { companyInfo } from "@/lib/nav";
import {
  CONTRACT_LENGTHS,
  DAYS_PER_WEEK,
  NOT_PROVIDED,
  SHIFT_HOURS,
  SITE_TYPES,
} from "@/lib/quoteOptions";

const labelClassName = "block text-sm font-medium text-foreground";

function Field({ label, optional, children }: { label: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className={labelClassName}>
      {label}
      {optional && <span className="ml-1 font-normal text-foreground-muted">(optional)</span>}
      {children}
    </label>
  );
}

function Select({
  name,
  options,
  required,
  defaultValue = "",
}: {
  name: string;
  options: readonly string[];
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <select name={name} required={required} defaultValue={defaultValue} className={fieldClassName}>
      <option value="" disabled={required}>
        {required ? "Select…" : "—"}
      </option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-5">
      <legend className="mb-4 text-xs font-semibold uppercase tracking-widest text-gold">{title}</legend>
      {children}
    </fieldset>
  );
}

export function QuoteForm({
  formId,
  minDate,
  defaultSiteType,
}: {
  formId: number;
  /** Earliest selectable start date (YYYY-MM-DD), today in Singapore. */
  minDate: string;
  defaultSiteType?: string;
}) {
  // Blank optional fields are sent as "Not provided" so the notification
  // email never shows a raw placeholder like "contractLength".
  const { status, handleSubmit } = useFormSubmit(formId, { blankValue: NOT_PROVIDED });
  const siteType = SITE_TYPES.find((type) => type === defaultSiteType) ?? "";

  return (
    <AnimatePresence mode="wait">
      {status === "success" ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="flex flex-col items-center gap-3 py-10 text-center"
        >
          <span className="text-gold">
            <CheckCircleIcon className="h-12 w-12" />
          </span>
          <p className="text-lg font-semibold text-foreground">Quote request received!</p>
          <p className="text-sm text-foreground-muted">
            We&apos;ll send your quotation within 1 business day.
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="space-y-10"
          onSubmit={handleSubmit}
        >
          <Group title="Your details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name">
                <input type="text" name="name" required autoComplete="name" className={fieldClassName} />
              </Field>
              <Field label="Company" optional>
                <input type="text" name="company" autoComplete="organization" className={fieldClassName} />
              </Field>
              <Field label="Email">
                <input type="email" name="email" required autoComplete="email" className={fieldClassName} />
              </Field>
              <Field label="Phone">
                <input type="tel" name="phone" required autoComplete="tel" className={fieldClassName} />
              </Field>
            </div>
          </Group>

          <Group title="Site & requirements">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Site type">
                <Select name="siteType" options={SITE_TYPES} required defaultValue={siteType} />
              </Field>
              <Field label="No. of officers">
                <input
                  type="number"
                  name="officers"
                  required
                  min={1}
                  step={1}
                  inputMode="numeric"
                  className={fieldClassName}
                />
              </Field>
              <Field label="Shift hours">
                <Select name="shiftHours" options={SHIFT_HOURS} required />
              </Field>
              <Field label="Days per week">
                <Select name="daysPerWeek" options={DAYS_PER_WEEK} required />
              </Field>
              <Field label="Start date">
                <input type="date" name="startDate" required min={minDate} className={fieldClassName} />
              </Field>
              <Field label="Contract length" optional>
                <Select name="contractLength" options={CONTRACT_LENGTHS} />
              </Field>
            </div>
            <Field label="Site address / postal code" optional>
              <input type="text" name="siteAddress" autoComplete="street-address" className={fieldClassName} />
            </Field>
            <Field label="Additional notes" optional>
              <textarea
                name="notes"
                rows={4}
                placeholder="Anything else we should know, e.g. special requirements or your current provider."
                className={fieldClassName}
              />
            </Field>
          </Group>

          {status === "error" && (
            <p className="text-sm text-red-600">
              Something went wrong sending that — please try again, or email us directly at{" "}
              {companyInfo.email}.
            </p>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full rounded-full bg-gold px-6 py-3 text-sm font-semibold text-gold-foreground transition-all duration-300 hover:bg-gold-bright hover:shadow-[0_0_24px_2px_rgba(214,185,94,0.35)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {status === "submitting" ? "Sending…" : "Request Quote"}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
