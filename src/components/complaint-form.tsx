"use client";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  registerComplaint,
  registrationEnabled,
  validateComplaint,
  type Complaint,
  type ComplaintErrors,
  type ComplaintReceipt,
} from "@/lib/complaints";
import { Action, buttonClass } from "./action";
import { Arrow } from "./arrow";
import "./contact-form.css";
import "./complaint-form.css";

// Hoja de reclamación · Figma 2170:1455 (formulario) y 2175:1758 (registrada).
type State = "idle" | "invalid" | "sending" | "registered" | "failed";

const order: (keyof Complaint)[] = [
  "fullName",
  "documentNumber",
  "address",
  "email",
  "phone",
  "guardianName",
  "guardianDocument",
  "amount",
  "goodDescription",
  "detail",
  "request",
  "consent",
];

function Field({
  name,
  label,
  error,
  children,
  wide = true,
}: {
  name: string;
  label: string;
  error?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`form-field${wide ? "" : " form-field--half"}`}>
      <label htmlFor={`libro-${name}`}>{label}</label>
      {children}
      {error && (
        <p className="field-error" id={`error-libro-${name}`}>
          {error}
        </p>
      )}
    </div>
  );
}

function Choice({
  name,
  value,
  title,
  text,
  defaultChecked,
}: {
  name: string;
  value: string;
  title: string;
  text?: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="choice">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
      />
      <span className="choice-radio" aria-hidden="true" />
      <span className="choice-text">
        <span className="choice-title">{title}</span>
        {text && <span className="choice-help">{text}</span>}
      </span>
    </label>
  );
}

const group = (number: number, title: string) => (
  <legend className="complaint-group-title">
    <span aria-hidden="true">{number}</span>
    {title}
  </legend>
);

export function ComplaintForm() {
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<ComplaintErrors>({});
  const [minor, setMinor] = useState(false);
  const [receipt, setReceipt] = useState<ComplaintReceipt | null>(null);
  const [kind, setKind] = useState("Reclamo");
  const [ready, setReady] = useState(false);
  // Fecha del día en Lima, calculada en el navegador (el sitio es estático).
  const [today, setToday] = useState("");
  useEffect(() => {
    setReady(true);
    setToday(
      new Intl.DateTimeFormat("es-PE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "America/Lima",
      }).format(new Date()),
    );
  }, []);
  useEffect(() => {
    if (state === "registered") done.current?.focus();
    if (state === "failed") notice.current?.focus();
  }, [state]);

  const describedBy = (name: keyof Complaint) =>
    errors[name] ? `error-libro-${name}` : undefined;
  const invalid = (name: keyof Complaint) => (errors[name] ? true : undefined);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "");
    const complaint: Complaint = {
      fullName: text("fullName"),
      documentType: text("documentType") as Complaint["documentType"],
      documentNumber: text("documentNumber"),
      address: text("address"),
      email: text("email"),
      phone: text("phone"),
      minor: data.get("minor") === "on",
      guardianName: text("guardianName"),
      guardianDocument: text("guardianDocument"),
      goodType: text("goodType") as Complaint["goodType"],
      amount: text("amount"),
      orderNumber: text("orderNumber"),
      goodDescription: text("goodDescription"),
      kind: text("kind") as Complaint["kind"],
      detail: text("detail"),
      request: text("request"),
      consent: data.get("consent") === "on",
    };
    const found = validateComplaint(complaint);
    setErrors(found);
    const first = order.find((key) => found[key]);
    if (first) {
      setState("invalid");
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setKind(complaint.kind);
    setState("sending");
    try {
      setReceipt(await registerComplaint(complaint));
      setState("registered");
    } catch {
      setState("failed");
    }
  }

  if (state === "registered" && receipt) {
    return (
      <div
        className="contact-form complaint-done"
        ref={done}
        tabIndex={-1}
        role="status"
      >
        <span
          className="form-success-icon complaint-done-icon"
          aria-hidden="true"
        >
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
            <path
              d="M26.6667 8L12 22.6667L5.33333 16"
              stroke="currentColor"
              strokeWidth="2.66667"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <h2>Registramos tu hoja de reclamación</h2>
        <p>
          Guarda el número de tu hoja. Lo necesitarás si quieres hacer
          seguimiento.
        </p>
        <dl className="complaint-receipt">
          <div>
            <dt>N.° de hoja</dt>
            <dd className="complaint-number">{receipt.number}</dd>
          </div>
          <div>
            <dt>Fecha de registro</dt>
            <dd>{receipt.registeredAt}</dd>
          </div>
          <div>
            <dt>Tipo</dt>
            <dd>{kind}</dd>
          </div>
          <div>
            <dt>Respuesta a más tardar</dt>
            <dd>{receipt.respondBy} · 15 días hábiles</dd>
          </div>
        </dl>
        <p>
          Enviamos una copia a <strong>{receipt.copySentTo}</strong>. Si no la
          ves en unos minutos, revisa la carpeta de correo no deseado.
        </p>
        <Action href="/" variant="secondary">
          Volver al inicio
        </Action>
      </div>
    );
  }

  const sending = state === "sending";
  return (
    <form
      ref={form}
      className="contact-form complaint-form"
      noValidate
      onSubmit={submit}
      aria-busy={sending}
    >
      <div className="complaint-head">
        <div className="complaint-title-row">
          <h2>Hoja de reclamación</h2>
          <div className="complaint-chips">
            <span>N.° se asigna al registrar</span>
            {today && <span>{today}</span>}
          </div>
        </div>
        <p className="form-intro">
          Completa los campos marcados con *. Te enviaremos una copia de esta
          hoja a tu correo.
        </p>
        {!registrationEnabled && state === "idle" && (
          <p className="form-pending">
            El registro en línea se habilitará pronto. Si lo intentas ahora,
            conservaremos lo que escribas.
          </p>
        )}
        <div aria-live="polite" className="form-notice-slot">
          {state === "invalid" && (
            <div className="form-notice form-notice--error">
              <p>
                Revisa los campos marcados. Los datos que escribiste se
                mantienen.
              </p>
            </div>
          )}
          {state === "failed" && (
            <div
              className="form-notice form-notice--error"
              ref={notice}
              tabIndex={-1}
              role="alert"
            >
              <p>
                No pudimos registrar tu hoja. Conservamos lo que escribiste para
                que lo intentes otra vez.
              </p>
            </div>
          )}
        </div>
      </div>

      <fieldset className="complaint-group" disabled={sending}>
        {group(1, "Tus datos")}
        <Field
          name="fullName"
          label="Nombres y apellidos *"
          error={errors.fullName}
        >
          <input
            id="libro-fullName"
            name="fullName"
            autoComplete="name"
            placeholder="Como figuran en tu documento"
            maxLength={160}
            aria-invalid={invalid("fullName")}
            aria-describedby={describedBy("fullName")}
          />
        </Field>
        <Field name="documentType" label="Tipo de documento *" wide={false}>
          <span className="form-select">
            <select
              id="libro-documentType"
              name="documentType"
              defaultValue="DNI"
            >
              <option value="DNI">DNI</option>
              <option value="CE">Carné de extranjería</option>
              <option value="Pasaporte">Pasaporte</option>
              <option value="RUC">RUC</option>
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
        </Field>
        <Field
          name="documentNumber"
          label="Número de documento *"
          error={errors.documentNumber}
          wide={false}
        >
          <input
            id="libro-documentNumber"
            name="documentNumber"
            inputMode="numeric"
            placeholder="8 dígitos"
            maxLength={20}
            aria-invalid={invalid("documentNumber")}
            aria-describedby={describedBy("documentNumber")}
          />
        </Field>
        <Field name="address" label="Domicilio *" error={errors.address}>
          <input
            id="libro-address"
            name="address"
            autoComplete="street-address"
            placeholder="Dirección, distrito, provincia y departamento"
            maxLength={240}
            aria-invalid={invalid("address")}
            aria-describedby={describedBy("address")}
          />
        </Field>
        <Field
          name="email"
          label="Correo electrónico *"
          error={errors.email}
          wide={false}
        >
          <input
            id="libro-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            maxLength={254}
            aria-invalid={invalid("email")}
            aria-describedby={describedBy("email")}
          />
        </Field>
        <Field
          name="phone"
          label="Teléfono *"
          error={errors.phone}
          wide={false}
        >
          <input
            id="libro-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+51 · Número de contacto"
            maxLength={25}
            aria-invalid={invalid("phone")}
            aria-describedby={describedBy("phone")}
          />
        </Field>
        <label className="form-check complaint-wide">
          <input
            type="checkbox"
            name="minor"
            checked={minor}
            onChange={(event) => setMinor(event.target.checked)}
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
            Soy menor de edad. Pediremos los datos de mi padre, madre o
            apoderado.
          </span>
        </label>
        {minor && (
          <>
            <Field
              name="guardianName"
              label="Padre, madre o apoderado: nombres y apellidos *"
              error={errors.guardianName}
            >
              <input
                id="libro-guardianName"
                name="guardianName"
                maxLength={160}
                aria-invalid={invalid("guardianName")}
                aria-describedby={describedBy("guardianName")}
              />
            </Field>
            <Field
              name="guardianDocument"
              label="Padre, madre o apoderado: número de documento *"
              error={errors.guardianDocument}
            >
              <input
                id="libro-guardianDocument"
                name="guardianDocument"
                inputMode="numeric"
                maxLength={20}
                aria-invalid={invalid("guardianDocument")}
                aria-describedby={describedBy("guardianDocument")}
              />
            </Field>
          </>
        )}
      </fieldset>

      <fieldset className="complaint-group" disabled={sending}>
        {group(2, "Lo que contrataste")}
        <div
          className="choice-field complaint-wide"
          role="radiogroup"
          aria-label="Tipo de lo contratado"
        >
          <p className="choice-label" aria-hidden="true">
            Tipo *
          </p>
          <div className="choice-row">
            <Choice
              name="goodType"
              value="Servicio"
              title="Servicio"
              defaultChecked
            />
            <Choice name="goodType" value="Producto" title="Producto" />
          </div>
        </div>
        <Field
          name="amount"
          label="Monto reclamado (opcional)"
          error={errors.amount}
          wide={false}
        >
          <input
            id="libro-amount"
            name="amount"
            inputMode="decimal"
            placeholder="S/ 0.00"
            maxLength={14}
            aria-invalid={invalid("amount")}
            aria-describedby={describedBy("amount")}
          />
        </Field>
        <Field
          name="orderNumber"
          label="N.° de pedido o comprobante (opcional)"
          wide={false}
        >
          <input
            id="libro-orderNumber"
            name="orderNumber"
            placeholder="Ej.: F001-000245"
            maxLength={40}
          />
        </Field>
        <Field
          name="goodDescription"
          label="Descripción *"
          error={errors.goodDescription}
        >
          <input
            id="libro-goodDescription"
            name="goodDescription"
            placeholder="Ej.: desarrollo del sitio web corporativo"
            maxLength={240}
            aria-invalid={invalid("goodDescription")}
            aria-describedby={describedBy("goodDescription")}
          />
        </Field>
      </fieldset>

      <fieldset className="complaint-group" disabled={sending}>
        {group(3, "Tu reclamo o queja")}
        <div
          className="choice-field complaint-wide"
          role="radiogroup"
          aria-label="Tipo de hoja"
        >
          <p className="choice-label" aria-hidden="true">
            Tipo *
          </p>
          <div className="choice-row">
            <Choice
              name="kind"
              value="Reclamo"
              title="Reclamo"
              text="No estoy conforme con el servicio o producto."
              defaultChecked
            />
            <Choice
              name="kind"
              value="Queja"
              title="Queja"
              text="Me molestó la atención recibida."
            />
          </div>
        </div>
        <Field name="detail" label="Detalle *" error={errors.detail}>
          <textarea
            id="libro-detail"
            name="detail"
            rows={6}
            maxLength={5000}
            placeholder="Cuéntanos qué pasó, con fechas si las tienes."
            aria-invalid={invalid("detail")}
            aria-describedby={describedBy("detail")}
          />
        </Field>
        <Field name="request" label="Pedido *" error={errors.request}>
          <textarea
            id="libro-request"
            name="request"
            rows={4}
            maxLength={2000}
            placeholder="¿Qué solución esperas de nosotros?"
            aria-invalid={invalid("request")}
            aria-describedby={describedBy("request")}
          />
        </Field>
      </fieldset>

      <fieldset className="complaint-group" disabled={sending}>
        {group(4, "Respuesta de Poqata")}
        <div className="complaint-reply complaint-wide">
          <p>Esta parte la completamos nosotros.</p>
          <p>
            Registraremos las acciones adoptadas y la fecha de respuesta, y te
            las enviaremos por correo.
          </p>
        </div>
      </fieldset>

      <div className="complaint-group complaint-submit">
        <div className="form-consent">
          <label className="form-check">
            <input
              type="checkbox"
              name="consent"
              disabled={sending}
              aria-invalid={invalid("consent")}
              aria-describedby={describedBy("consent")}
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
              Leí la <Link href="/privacidad/">Política de privacidad</Link> y
              autorizo el uso de mis datos para atender esta hoja de
              reclamación.
            </span>
          </label>
          {errors.consent && (
            <p className="field-error" id="error-libro-consent">
              {errors.consent}
            </p>
          )}
        </div>
        <button
          type="submit"
          className={`${buttonClass("primary")} form-submit`}
          disabled={!ready || sending}
        >
          {sending
            ? "Registrando…"
            : state === "failed"
              ? "Reintentar"
              : "Registrar hoja de reclamación"}
          {!sending && <Arrow />}
        </button>
        <p className="form-footnote">
          Al registrarla verás el número de tu hoja y recibirás una copia en tu
          correo.
        </p>
      </div>
    </form>
  );
}
