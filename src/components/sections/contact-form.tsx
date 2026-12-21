"use client";

import { useRef, useState, type FormEvent } from "react";
import { contactMessages, contactSchema, projectTypes, timelines, type FieldErrors, type Inquiry } from "@/lib/contact-schema";
import { z } from "zod";
import { Mark } from "@/components/ui/mark";

const translations: Record<string, string> = {
  "Website / web app": "Situs / aplikasi web", "Mobile app": "Aplikasi mobile",
  "Fullstack development": "Pengembangan fullstack", "Technical consultation": "Konsultasi teknis",
  Other: "Lainnya", Flexible: "Fleksibel", ASAP: "Secepatnya", "1–3 months": "1–3 bulan", "3+ months": "3 bulan atau lebih",
  "Enter your name.": "Masukkan nama Anda.", "Enter a valid email address.": "Masukkan alamat email yang valid.",
  "Choose a project type.": "Pilih jenis proyek.", "Choose a timeline.": "Pilih jangka waktu.",
  "Describe your project.": "Jelaskan proyek Anda.",
  [contactMessages.invalid]: "Periksa kolom yang ditandai dan coba lagi.",
  [contactMessages.unavailable]: "Formulir belum tersedia. Hubungi saya melalui LinkedIn.",
  [contactMessages.limited]: "Terlalu banyak pesan. Silakan coba lagi dalam beberapa menit.",
  [contactMessages.pending]: "Sedang mengirim…",
  [contactMessages.success]: "Terima kasih. Pesan Anda sudah terkirim.",
  [contactMessages.error]: "Pesan gagal dikirim. Silakan coba lagi.",
};

type Field = Exclude<keyof Inquiry, "companyWebsite">;

function SelectField({
  id, label, options, fields, indonesia,
}: { indonesia: boolean; id: Field; label: string; options: readonly string[]; fields: FieldErrors }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className="form-select">
        <select id={id} name={id} required defaultValue=""
          aria-invalid={Boolean(fields[id])} aria-describedby={fields[id] ? `${id}-error` : undefined}>
          <option value="">{indonesia ? "Pilih salah satu" : "Choose an option"}</option>
          {options.map((option) => <option key={option} value={option}>{indonesia ? translations[option] : option}</option>)}
        </select>
        <Mark name="chevron" />
      </div>
      <FieldError indonesia={indonesia} id={id} fields={fields} />
    </div>
  );
}

function FieldError({ id, fields, indonesia }: { id: Field; fields: FieldErrors; indonesia: boolean }) {
  return fields[id]?.[0] ? <p className="field-error" id={`${id}-error`}>{indonesia ? translations[fields[id][0]] ?? fields[id][0] : fields[id][0]}</p> : null;
}

export function ContactForm({ indonesia }: { indonesia: boolean }) {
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
          <label htmlFor="name">{indonesia ? "Nama" : "Name"}</label>
          <input id="name" name="name" autoComplete="name" maxLength={120} required {...fieldState("name")} />
          <FieldError indonesia={indonesia} id="name" fields={fields} />
        </div>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required {...fieldState("email")} />
          <FieldError indonesia={indonesia} id="email" fields={fields} />
        </div>
        <SelectField indonesia={indonesia} id="projectType" label={indonesia ? "Jenis proyek" : "Project type"} options={projectTypes} fields={fields} />
        <SelectField indonesia={indonesia} id="timeline" label={indonesia ? "Jangka waktu" : "Timeline"} options={timelines} fields={fields} />
        <div className="form-field form-field--wide">
          <label htmlFor="description">{indonesia ? "Deskripsi proyek" : "Project description"}</label>
          <textarea id="description" name="description" rows={4} maxLength={3000} required {...fieldState("description")} />
          <FieldError indonesia={indonesia} id="description" fields={fields} />
        </div>
      </div>
      <div className="form-trap" aria-hidden="true">
        <label htmlFor="companyWebsite">{indonesia ? "Kosongkan kolom ini" : "Leave this field empty"}</label>
        <input id="companyWebsite" name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className="button button--lime contact-submit" aria-disabled={status === "pending"} data-magnetic>
        <span>{status === "pending" ? (indonesia ? translations[contactMessages.pending] : contactMessages.pending) : (indonesia ? "Kirim Pesan" : "Send Project Inquiry")}</span>
      </button>
      <p className="form-status" aria-live="polite" aria-atomic="true" data-status={status}>{indonesia ? translations[message] ?? message : message}</p>
    </form>
  );
}
