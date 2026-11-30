"use client";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import {
  deliverInquiry,
  deliveryEnabled,
  validateInquiry,
  validationSummary,
  type Inquiry,
  type InquiryErrors,
} from "@/lib/contact-delivery";
import { services } from "@/lib/commercial-content";
import { buttonClass, WhatsAppAction } from "./action";
import { Arrow } from "./arrow";
import "./action.css";
import "./contact-form.css";

// Formulario de contacto · Figma 11.4: A vacío, B validación, C enviando,
// D aceptado (no implica leído) y E error de entrega (conserva el contenido).
type State = "idle" | "invalid" | "sending" | "accepted" | "failed";

const icons = {
  alert: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 6.66667V10.8333M10 13.3333H10.0083"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  warning: (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8.58333 3.25L1.5 15C1.3548 15.2514 1.27779 15.5364 1.2766 15.8267C1.27541 16.117 1.35008 16.4026 1.49322 16.6552C1.63635 16.9078 1.84299 17.1186 2.09266 17.2668C2.34233 17.415 2.62638 17.4954 2.91667 17.5H17.0833C17.3736 17.4954 17.6577 17.415 17.9073 17.2668C18.157 17.1186 18.3636 16.9078 18.5068 16.6552C18.6499 16.4026 18.7246 16.117 18.7234 15.8267C18.7222 15.5364 18.6452 15.2514 18.5 15L11.4167 3.25C11.2672 3.00882 11.0586 2.80979 10.8107 2.67177C10.5628 2.53375 10.2837 2.4613 10 2.4613C9.71625 2.4613 9.43721 2.53375 9.18929 2.67177C8.94138 2.80979 8.7328 3.00882 8.58333 3.25Z"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 7.5V10.8333M10 14.1667H10.0083"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  spinner: (
    <svg
      className="form-spinner"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M17.5 10C17.4918 11.5829 16.983 13.1226 16.0465 14.3987C15.1099 15.6748 13.7937 16.6218 12.2861 17.1043C10.7785 17.5868 9.15697 17.5799 7.65356 17.0846C6.15014 16.5894 4.84195 15.6312 3.91628 14.3472C2.9906 13.0632 2.4949 11.5192 2.50014 9.93635C2.50538 8.35347 3.01129 6.81283 3.94544 5.53498C4.87959 4.25714 6.19409 3.30761 7.70076 2.82233C9.20742 2.33705 10.829 2.3409 12.3333 2.83333"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
};

const textFields = [
  ["name", "Nombre *", "Tu nombre", "text", "name", 120],
  [
    "email",
    "Correo electrónico",
    "tu@empresa.com",
    "email",
    "email",
    254,
  ],
  [
    "phone",
    "Teléfono o WhatsApp",
    "+51 · Número de contacto",
    "tel",
    "tel",
    25,
  ],
  [
    "company",
    "Empresa (opcional)",
    "Empresa u organización",
    "text",
    "organization",
    120,
  ],
] as const;

export function ContactForm({ whatsappUrl }: { whatsappUrl: string | null }) {
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [state, setState] = useState<State>("idle");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (state === "accepted") success.current?.focus();
    if (state === "failed") notice.current?.focus();
  }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "");
    const inquiry: Inquiry = {
      name: text("name"),
      email: text("email"),
      phone: text("phone"),
      company: text("company"),
      service: text("service"),
      need: text("need"),
      consent: data.get("consent") === "on",
    };
    const invalid = validateInquiry(inquiry);
    setErrors(invalid);
    const first = (["name", "email", "phone", "need", "consent"] as const).find(
      (key) => invalid[key] || (key === "email" && invalid.contact),
    );
    if (first) {
      setState("invalid");
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!deliveryEnabled && whatsappUrl) {
      const lines = [
        `Hola, soy ${inquiry.name.trim()}${inquiry.company.trim() ? ` de ${inquiry.company.trim()}` : ""}.`,
        inquiry.service ? `Me interesa: ${inquiry.service}.` : "",
        inquiry.need.trim(),
        inquiry.email.trim() ? `Correo: ${inquiry.email.trim()}` : "",
        inquiry.phone.trim() ? `Teléfono: ${inquiry.phone.trim()}` : "",
      ].filter(Boolean);
      window.open(
        `${whatsappUrl}?text=${encodeURIComponent(lines.join("\n"))}`,
        "_blank",
        "noopener",
      );
      setState("idle");
      return;
    }
    setState("sending");
    try {
      const receipt = await deliverInquiry(inquiry);
      if (receipt.delivered !== true) throw new Error("not-delivered");
      form.current?.reset();
      setState("accepted");
    } catch {
      setState("failed");
    }
  }

  if (state === "accepted") {
    return (
      <div
        className="contact-form contact-form--done"
        ref={success}
        tabIndex={-1}
        role="status"
      >
        <span className="form-success-icon" aria-hidden="true">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path
              d="M26.6667 8L12 22.6667L5.33333 16"
              stroke="currentColor"
              strokeWidth="2.66667"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <h2>Recibimos tu consulta</h2>
        <p>Te responderemos por el medio que indicaste.</p>
        <button
          type="button"
          className={buttonClass("secondary")}
          onClick={() => setState("idle")}
        >
          Volver a Contacto
          <Arrow />
        </button>
      </div>
    );
  }

  const sending = state === "sending";
  const describedBy = (...ids: (string | false | undefined)[]) =>
    ids.filter(Boolean).join(" ") || undefined;

  return (
    <form
      ref={form}
      className="contact-form"
      noValidate
      onSubmit={submit}
      aria-busy={sending}
      data-state={state}
    >
      <h2>Escribe tu consulta</h2>
      <div aria-live="polite" className="form-notice-slot">
        {state === "invalid" && (
          <div className="form-notice form-notice--error">
            {icons.alert}
            <p>{validationSummary(errors)}</p>
          </div>
        )}
        {sending && (
          <div className="form-notice form-notice--info">
            {icons.spinner}
            <p>Enviando tu consulta…</p>
          </div>
        )}
        {state === "failed" && (
          <div
            className="form-notice form-notice--error"
            ref={notice}
            tabIndex={-1}
            role="alert"
          >
            {icons.warning}
            <p>
              No pudimos enviar tu consulta. Tu mensaje sigue aquí para que lo
              intentes de nuevo.
            </p>
          </div>
        )}
      </div>

      <fieldset className="form-fields" disabled={sending}>
        {textFields.map(
          ([key, label, placeholder, type, autoComplete, max]) => {
            const error = errors[key as keyof InquiryErrors];
            const contactHint = key === "email" || key === "phone";
            return (
              <Fragment key={key}>
                <div className={`form-field form-field--${key}`}>
                  <label htmlFor={`contact-${key}`}>{label}</label>
                  <input
                    id={`contact-${key}`}
                    name={key}
                    type={type}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    maxLength={max}
                    required={key === "name"}
                    aria-invalid={!!error || undefined}
                    aria-describedby={describedBy(
                      error && `error-${key}`,
                      contactHint && errors.contact && "contact-method-hint",
                    )}
                  />
                  {error && (
                    <p className="field-error" id={`error-${key}`}>
                      {error}
                    </p>
                  )}
                </div>
                {key === "phone" && errors.contact && (
                  <p
                    id="contact-method-hint"
                    className={`field-hint form-contact-hint${errors.contact ? " field-hint--error" : ""}`}
                  >
                    Déjanos un correo o un teléfono para responderte.
                  </p>
                )}
              </Fragment>
            );
          },
        )}
        <div className="form-field form-field--service">
          <label htmlFor="contact-service">Servicio (opcional)</label>
          <span className="form-select">
            <select id="contact-service" name="service" defaultValue="">
              <option value="">Aún no lo sé</option>
              {services.map((service) => (
                <option key={service.key} value={service.key}>
                  {service.name}
                </option>
              ))}
            </select>
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4.5 6.75L9 11.25L13.5 6.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
        <div className="form-field form-field--need">
          <label htmlFor="contact-need">Cuéntanos tu necesidad *</label>
          <textarea
            id="contact-need"
            name="need"
            rows={6}
            required
            maxLength={5000}
            placeholder="Describe el problema, el objetivo o la idea con tus propias palabras."
            aria-invalid={!!errors.need || undefined}
            aria-describedby={errors.need ? "error-need" : undefined}
          />
          {errors.need && (
            <p className="field-error" id="error-need">
              {errors.need}
            </p>
          )}
        </div>
        <div className="form-consent">
          <label className="form-check">
            <input
              type="checkbox"
              name="consent"
              required
              aria-invalid={!!errors.consent || undefined}
              aria-describedby={errors.consent ? "error-consent" : undefined}
            />
            <span className="form-check-box" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M2.91667 7.29167L5.54167 9.91667L11.0833 4.375"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>
              Acepto la <Link href="/privacidad">Política de privacidad</Link>{" "}
              y autorizo el uso de mis datos para responder a mi consulta.
            </span>
          </label>
          {errors.consent && (
            <p className="field-error" id="error-consent">
              {errors.consent}
            </p>
          )}
        </div>
      </fieldset>

      <div className="form-actions">
        <button
          type="submit"
          className={`${buttonClass("primary")} form-submit`}
          disabled={!ready || sending}
          aria-disabled={sending || undefined}
        >
          {sending
            ? "Enviando…"
            : state === "invalid"
              ? "Corregir campos"
              : state === "failed"
                ? "Reintentar"
                : !deliveryEnabled && whatsappUrl
                  ? "Enviar por WhatsApp"
                  : "Enviar consulta"}
          {!sending && <Arrow />}
        </button>
        {state === "failed" && (
          <WhatsAppAction url={whatsappUrl} variant="secondary">
            Escribir por WhatsApp
          </WhatsAppAction>
        )}
      </div>
      <noscript>
        <p className="form-footnote">
          Activa JavaScript para validar y enviar el formulario.
        </p>
      </noscript>
    </form>
  );
}
