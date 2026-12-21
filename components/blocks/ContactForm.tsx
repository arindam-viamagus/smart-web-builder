"use client";

import { useId, useState, type FormEvent } from "react";
import type { ContactFormBlock } from "@/lib/blocks/schemas";
import { fieldLabel, inputClass } from "@/components/ui/CalculatorParts";
import { buttonClass } from "./ButtonLink";
import { Section, SectionHeading } from "./Container";

// No server and nothing stored: the form opens the visitor's own email app
// with the message filled in, addressed to the company.
export function ContactForm({ heading, to, submitLabel = "Submit" }: Omit<ContactFormBlock, "type" | "submitLabel"> & { submitLabel?: string }) {
  const id = useId();
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const subject = String(data.get("subject") ?? "");
    const message = String(data.get("message") ?? "");
    const body = `${message}\n\n${name}\n${email}`.trim();
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  const field = (name: string, label: string, type = "text", required = true) => (
    <div>
      <label htmlFor={`${id}-${name}`} className={fieldLabel}>
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      <input id={`${id}-${name}`} name={name} type={type} required={required} autoComplete={name === "subject" ? "off" : name} className={`mt-2 ${inputClass}`} />
    </div>
  );

  return (
    <Section>
      <div className="mx-auto max-w-2xl">
        {heading && <SectionHeading align="center">{heading}</SectionHeading>}
        <form onSubmit={onSubmit} className="mt-8 space-y-5 rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            {field("name", "Your name")}
            {field("email", "Your email", "email")}
          </div>
          {field("subject", "Subject")}
          <div>
            <label htmlFor={`${id}-message`} className={fieldLabel}>
              Your message (optional)
            </label>
            <textarea id={`${id}-message`} name="message" rows={5} className={`mt-2 ${inputClass}`} />
          </div>
          <button type="submit" className={buttonClass("primary")}>
            {submitLabel}
          </button>
          <p className="text-sm text-fg-subtle" aria-live="polite">
            {sent
              ? `Your email app should now open with your message to ${to}. If it doesn't, write to us at ${to}.`
              : "Submitting opens your email app with this message ready to send."}
          </p>
        </form>
      </div>
    </Section>
  );
}
