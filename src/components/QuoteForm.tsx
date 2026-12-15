"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircleIcon } from "@/components/icons";
import { fieldClassName } from "@/components/ContactForm";
import { useFormSubmit } from "@/components/useFormSubmit";
import { companyInfo } from "@/lib/nav";
import {
  CONTRACT_LENGTHS,
  DAYS_PER_WEEK,
  MAX_PER_RANK,
  NOT_PROVIDED,
  OFFICER_RANKS,
  RANKS_NOT_SURE,
  SHIFT_HOURS,
  SITE_TYPES,
  summarizeRanks,
  type RankKey,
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

function ChevronDownIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" className={className}>
      <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// fieldClassName without its top margin, for controls wrapped in a positioned
// container (the margin moves to the wrapper so the chevron stays centred).
const fieldWithoutMargin = fieldClassName.replace("mt-1.5 ", "");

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
    // The browser's own arrow ignores padding and hugs the edge, so it is
    // hidden (appearance-none) and replaced with a chevron inset like the text.
    <div className="relative mt-1.5">
      <select
        name={name}
        required={required}
        defaultValue={defaultValue}
        className={`${fieldWithoutMargin} cursor-pointer appearance-none pr-11`}
      >
        <option value="" disabled={required}>
          {required ? "Select…" : "—"}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
    </div>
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

const stepButtonClassName =
  "flex h-9 w-9 items-center justify-center rounded-full border border-border text-lg leading-none text-foreground transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40";

const clampCount = (value: number) =>
  Number.isFinite(value) ? Math.min(MAX_PER_RANK, Math.max(0, Math.round(value))) : 0;

/**
 * Officers needed, per rank. The steppers themselves have no `name`, so they
 * aren't submitted; instead two hidden fields carry the result: "ranks" (a
 * readable summary for the email) and "officers" (the total). With "Not sure"
 * ticked, the rows give way to a single headcount box.
 */
function RankPicker({
  counts,
  onCountsChange,
  notSure,
  onNotSureChange,
  open,
  onOpenChange,
  showError,
}: {
  counts: Record<RankKey, number>;
  onCountsChange: (counts: Record<RankKey, number>) => void;
  notSure: boolean;
  onNotSureChange: (notSure: boolean) => void;
  /** Whether the rank rows are expanded. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showError: boolean;
}) {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const setCount = (key: RankKey, value: number) =>
    onCountsChange({ ...counts, [key]: clampCount(value) });

  return (
    <div>
      <span id="officers-label" className={labelClassName}>
        Officers needed
      </span>

      {notSure ? (
        <>
          <input type="hidden" name="ranks" value={RANKS_NOT_SURE} />
          <label className="mt-3 block text-sm text-foreground">
            How many officers in total?
            <input
              type="number"
              name="officers"
              required
              min={1}
              max={999}
              step={1}
              inputMode="numeric"
              className={fieldClassName}
            />
          </label>
        </>
      ) : (
        <>
          <input type="hidden" name="ranks" value={summarizeRanks(counts)} />
          <input type="hidden" name="officers" value={total} />
          {/* Collapsed, this reads like the other fields: a summary of what's
              picked plus the total; expanding shows a stepper per rank. */}
          <button
            type="button"
            id="officers-toggle"
            onClick={() => onOpenChange(!open)}
            aria-expanded={open}
            aria-controls="officer-ranks"
            aria-labelledby="officers-label officers-toggle"
            className={`${fieldClassName} flex cursor-pointer items-center justify-between gap-3 text-left`}
          >
            <span className={total === 0 ? "text-foreground-muted" : "truncate"}>
              {total === 0 ? "Select ranks…" : summarizeRanks(counts, { short: true })}
            </span>
            <span className="flex shrink-0 items-center gap-3">
              {total > 0 && (
                <span className="text-foreground-muted">
                  Total <span className="font-semibold text-foreground">{total}</span>
                </span>
              )}
              <ChevronDownIcon
                className={`h-4 w-4 text-foreground-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              />
            </span>
          </button>
          <ul
            id="officer-ranks"
            hidden={!open}
            className="mt-2 divide-y divide-border rounded-lg border border-border"
          >
            {OFFICER_RANKS.map(({ key, label }) => (
              <li key={key} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span id={`rank-${key}`} className="text-sm text-foreground">
                  {label}
                </span>
                <div className="flex shrink-0 items-center gap-2" role="group" aria-labelledby={`rank-${key}`}>
                  <button
                    type="button"
                    className={stepButtonClassName}
                    onClick={() => setCount(key, counts[key] - 1)}
                    disabled={counts[key] === 0}
                    aria-label={`Fewer ${label}`}
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={MAX_PER_RANK}
                    inputMode="numeric"
                    value={counts[key]}
                    onChange={(event) => setCount(key, event.target.valueAsNumber)}
                    onFocus={(event) => event.target.select()}
                    aria-label={`Number of ${label}`}
                    className="w-12 rounded-md border border-border bg-background py-1.5 text-center text-sm text-foreground outline-none [appearance:textfield] focus:border-gold focus:ring-4 focus:ring-gold/15 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    className={stepButtonClassName}
                    onClick={() => setCount(key, counts[key] + 1)}
                    disabled={counts[key] >= MAX_PER_RANK}
                    aria-label={`More ${label}`}
                  >
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {showError && total === 0 && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              Add at least one officer, or tick &ldquo;Not sure&rdquo; below.
            </p>
          )}
        </>
      )}

      <label className="mt-3 flex items-center gap-2 text-sm text-foreground-muted">
        <input
          type="checkbox"
          checked={notSure}
          onChange={(event) => onNotSureChange(event.target.checked)}
          className="h-4 w-4 accent-gold"
        />
        Not sure which ranks, please recommend
      </label>
    </div>
  );
}

const emptyCounts = () =>
  Object.fromEntries(OFFICER_RANKS.map(({ key }) => [key, 0])) as Record<RankKey, number>;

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

  const [counts, setCounts] = useState(emptyCounts);
  const [notSure, setNotSure] = useState(false);
  const [showRankError, setShowRankError] = useState(false);
  const [ranksOpen, setRanksOpen] = useState(false);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  // Native validation covers the other fields; the rank rows need a total
  // above zero, which the browser can't check on hidden inputs.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (!notSure && total === 0) {
      event.preventDefault();
      setShowRankError(true);
      setRanksOpen(true);
      event.currentTarget.querySelector<HTMLButtonElement>("#officers-toggle")?.focus();
      return;
    }
    void handleSubmit(event);
  }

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
          onSubmit={onSubmit}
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
            <Field label="Site type">
              <Select name="siteType" options={SITE_TYPES} required defaultValue={siteType} />
            </Field>
            <RankPicker
              counts={counts}
              onCountsChange={setCounts}
              notSure={notSure}
              onNotSureChange={setNotSure}
              open={ranksOpen}
              onOpenChange={setRanksOpen}
              showError={showRankError}
            />
            <div className="grid gap-5 sm:grid-cols-2">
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
                placeholder="Anything else we should know, e.g. a supervisor on day shift only, special requirements or your current provider."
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
