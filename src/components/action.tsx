import Link from "next/link";
import type { ReactNode } from "react";
import { shared } from "@/lib/commercial-content";
import { Arrow } from "./arrow";
import "./action.css";

export type ButtonVariant = "primary" | "secondary" | "on-dark";

// R / Botón (Figma 2114:794). Para <a> externos o <button> se reutilizan las
// mismas clases con buttonClass().
export function buttonClass(variant: ButtonVariant = "primary") {
  return variant === "primary" ? "button" : `button button--${variant}`;
}

export function Action({
  href = "/contacto/",
  children = shared.cta,
  variant = "primary",
  icon = <Arrow />,
}: {
  href?: string;
  children?: ReactNode;
  variant?: ButtonVariant;
  icon?: ReactNode;
}) {
  return (
    <Link className={buttonClass(variant)} href={href}>
      {children}
      {icon}
    </Link>
  );
}

// WhatsApp solo se muestra cuando hay un número operativo configurado.
export function WhatsAppAction({
  url,
  variant = "secondary",
  children = shared.whatsappCta,
}: {
  url: string | null;
  variant?: ButtonVariant;
  children?: ReactNode;
}) {
  if (!url) return null;
  return (
    <a className={buttonClass(variant)} href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <Arrow />
      <span className="visually-hidden"> (se abre en una pestaña nueva)</span>
    </a>
  );
}
