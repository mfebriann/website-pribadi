"use client";

import { useRef, useState, type FormEvent } from "react";
import { budgets, contactMessages, contactSchema, projectTypes, timelines, type FieldErrors, type Inquiry } from "@/lib/contact-schema";
import { z } from "zod";
import { Mark } from "@/components/ui/mark";

type Field = Exclude<keyof Inquiry, "companyWebsite">;

function SelectField({
  id, label, options, optional, fields,
}: { id: Field; label: string; options: readonly string[]; optional?: boolean; fields: FieldErrors }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label} {optional && <span>(optional)</span>}</label>
      <div className="form-select">
        <select id={id} name={id} required={!optional} defaultValue=""
          aria-invalid={Boolean(fields[id])} aria-describedby={fields[id] ? `${id}-error` : undefined}>
          <option value="">{optional ? "Prefer not to say" : "Choose an option"}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <Mark name="chevron" />
      </div>
      <FieldError id={id} fields={fields} />
    </div>
  );
}

function FieldError({ id, fields }: { id: Field; fields: FieldErrors }) {
  return fields[id]?.[0] ? <p className="field-error" id={`${id}-error`}>{fields[id][0]}</p> : null;
}

export function ContactForm() {
  const [fields, setFields] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const sending = useRef(false);

  function showErrors(form: HTMLFormElement, nextFields: FieldErrors) {
    setFields(nextFields);
    const first = Object.keys(nextFields)[0];
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form));
    const validation = contactSchema.safeParse(payload);
    if (!validation.success) {
      showErrors(form, z.flattenError(validation.error).fieldErrors);
      setStatus("error");
      setMessage(contactMessages.invalid);
      return;
    }
    sending.current = true;
    setFields({});
    setStatus("pending");
    setMessage(contactMessages.pending);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
        signal: AbortSignal.timeout(15_000),
      });
      const result: { message?: string; fields?: FieldErrors } = await response.json();
      if (response.ok && result.message === contactMessages.success) {
        form.reset();
        setStatus("success");
        setMessage(result.message);
      } else {
        if (result.fields) showErrors(form, result.fields);
        setStatus("error");
        setMessage(result.message ?? contactMessages.error);
      }
    } catch {
      setStatus("error");
      setMessage(contactMessages.error);
    } finally {
      sending.current = false;
    }
  }

  const fieldState = (id: Field) => ({
    "aria-invalid": Boolean(fields[id]),
    "aria-describedby": fields[id] ? `${id}-error` : undefined,
  });

  return (
    <form className="contact-form" noValidate method="post" action="/api/contact" onSubmit={submit}>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" autoComplete="name" maxLength={120} required {...fieldState("name")} />
          <FieldError id="name" fields={fields} />
        </div>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required {...fieldState("email")} />
          <FieldError id="email" fields={fields} />
        </div>
        <SelectField id="projectType" label="Project type" options={projectTypes} fields={fields} />
        <SelectField id="budget" label="Estimated budget" options={budgets} fields={fields} optional />
        <SelectField id="timeline" label="Timeline" options={timelines} fields={fields} />
        <div className="form-field form-field--wide">
          <label htmlFor="description">Project description</label>
          <textarea id="description" name="description" rows={4} maxLength={3000} required {...fieldState("description")} />
          <FieldError id="description" fields={fields} />
        </div>
      </div>
      <div className="form-trap" aria-hidden="true">
        <label htmlFor="companyWebsite">Leave this field empty</label>
        <input id="companyWebsite" name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className="button button--lime contact-submit" aria-disabled={status === "pending"} data-magnetic>
        <span>{status === "pending" ? contactMessages.pending : "Send Project Inquiry"}</span>
      </button>
      <p className="form-status" aria-live="polite" aria-atomic="true" data-status={status}>{message}</p>
    </form>
  );
}
