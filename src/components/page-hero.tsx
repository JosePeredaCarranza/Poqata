import { Breadcrumbs } from "./breadcrumbs";
import "./page-hero.css";

export function PageHero({
  label,
  title,
  intro,
  name,
  parent,
  className = "",
}: {
  label: string;
  title: string;
  intro: string;
  name: string;
  parent?: { label: string; href: string };
  className?: string;
}) {
  return (
    <>
      <Breadcrumbs items={[...(parent ? [parent] : []), { label: name }]} />
      <section className={`page-hero ${className}`}>
        <p className="label">{label}</p>
        <h1>{title}</h1>
        <p className="lead">{intro}</p>
      </section>
    </>
  );
}
