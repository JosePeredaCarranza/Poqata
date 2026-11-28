import Link from "next/link";
import type { ReactNode } from "react";
import { shared } from "@/lib/commercial-content";
import { Arrow } from "./arrow";
import "./action.css";

export function Action({
  href = "/contacto/",
  children = shared.cta,
  light = false,
  icon = <Arrow />,
}: {
  href?: string;
  children?: ReactNode;
  light?: boolean;
  icon?: ReactNode;
}) {
  return (
    <Link className={`button${light ? " button--light" : ""}`} href={href}>
      {children}
      {icon}
    </Link>
  );
}
