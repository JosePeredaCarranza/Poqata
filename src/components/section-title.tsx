import "./section-title.css";

export function SectionTitle({
  label,
  title,
}: {
  label: string;
  title: string;
}) {
  return (
    <div className="section-heading">
      <p className="label">{label}</p>
      <h2>{title}</h2>
    </div>
  );
}
