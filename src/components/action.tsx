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
