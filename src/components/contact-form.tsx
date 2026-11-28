"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  deliverInquiry,
  validateInquiry,
  type Inquiry,
} from "@/lib/contact-delivery";
import { services } from "@/lib/commercial-content";
import { Arrow } from "./arrow";
import "./action.css";
import "./field-hint.css";
import "./contact-form.css";

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Inquiry, string>>>(
    {},
  );
  const [state, setState] = useState<
    "idle" | "processing" | "error" | "confirmed"
  >("idle");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "processing") return;
    const data = new FormData(event.currentTarget);
    const inquiry = Object.fromEntries(
      ["name", "email", "phone", "company", "service", "need"].map((key) => [
        key,
        String(data.get(key) ?? ""),
      ]),
    ) as Inquiry;
    const invalid = validateInquiry(inquiry);
    setErrors(invalid);
    setMessage("");
    const first = Object.keys(invalid)[0];
    if (first) {
      setState("idle");
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState("processing");
    try {
      const receipt = await deliverInquiry(inquiry);
      if (receipt.delivered !== true || !receipt.receiptId)
        throw new Error(
          "No hemos podido confirmar la entrega. Conserva tu consulta e inténtalo más tarde.",
        );
      setState("confirmed");
      setMessage("Tu consulta se ha entregado. Gracias por escribir a Poqata.");
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo enviar la consulta. Inténtalo más tarde.",
      );
    }
  }
  const fields = [
    ["name", "Nombre *", "Tu nombre", "text", "name"],
    [
      "email",
      "Correo electrónico (opcional)",
      "tu@empresa.com",
      "email",
      "email",
    ],
    ["phone", "Teléfono (opcional)", "+51 · Número de contacto", "tel", "tel"],
    [
      "company",
      "Empresa (opcional)",
      "Empresa u organización",
      "text",
      "organization",
    ],
  ] as const;
  return (
    <form
      ref={form}
      className="panel contact-form"
      noValidate
      onSubmit={submit}
      aria-busy={state === "processing"}
    >
      <h2>Escribe tu consulta</h2>
      <p>Indica tu nombre, la necesidad y al menos un medio de contacto.</p>
      <p className="form-availability">
        El envío del formulario está pendiente de habilitación. Puedes completar
        y revisar tu consulta aquí.
      </p>
      {fields.map(([key, label, placeholder, type, autoComplete]) => (
        <div className="form-field" key={key}>
          <label htmlFor={`contact-${key}`}>{label}</label>
          <input
            id={`contact-${key}`}
            name={key}
            type={type}
            autoComplete={autoComplete}
            placeholder={placeholder}
            maxLength={key === "email" ? 254 : 120}
            required={key === "name"}
            aria-invalid={!!errors[key]}
            aria-describedby={
              [
                errors[key] ? `error-${key}` : "",
                key === "email" || key === "phone" ? "contact-method-hint" : "",
              ]
                .filter(Boolean)
                .join(" ") || undefined
            }
          />
          {errors[key] && (
            <p className="field-error" id={`error-${key}`}>
              {errors[key]}
            </p>
          )}
          {key === "phone" && (
            <p className="field-hint" id="contact-method-hint">
              Completa al menos uno: correo electrónico o teléfono.
            </p>
          )}
        </div>
      ))}
      <div className="form-field">
        <label htmlFor="contact-service">Servicio de interés (opcional)</label>
        <select id="contact-service" name="service">
          <option value="">No estoy seguro de cuál necesito</option>
          {services.map((service) => (
            <option key={service.key} value={service.key}>
              {service.name}
            </option>
          ))}
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="contact-need">Cuéntanos tu necesidad *</label>
        <textarea
          id="contact-need"
          name="need"
          rows={7}
          required
          maxLength={5000}
          placeholder="Describe el problema, el objetivo o la idea con tus propias palabras."
          aria-invalid={!!errors.need}
          aria-describedby={errors.need ? "error-need" : undefined}
        />
        {errors.need && (
          <p className="field-error" id="error-need">
            {errors.need}
          </p>
        )}
      </div>
      <p className="field-hint">
        La información del formulario se utilizará para responder a tu consulta
        cuando esté habilitado el envío. <a href="/privacidad/">Privacidad</a>.
      </p>
      <button
        type="submit"
        className="button"
        disabled={!ready || state === "processing" || state === "confirmed"}
      >
        {state === "processing"
          ? "Procesando consulta…"
          : state === "confirmed"
            ? "Consulta entregada"
            : "Enviar consulta"}
        <Arrow />
      </button>
      {message && (
        <p
          className={`form-message form-message--${state}`}
          role={state === "error" ? "alert" : "status"}
        >
          {message}
        </p>
      )}
      <p className="field-hint">
        No se genera una cotización ni se confirma entrega al correo
        automáticamente.
      </p>
      <noscript>
        <p>
          Activa JavaScript para validar el formulario. El envío aún no está
          habilitado.
        </p>
      </noscript>
    </form>
  );
}
