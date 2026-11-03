"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { CmsShell } from "./cms-shell";
import { HOME_FIELD, type Draft } from "../lib/editorial";

type ApiError = { error?: string; current?: Draft };
const UNSAVED_KEY = "poqata:inicio:hero_support:unsaved";

export function HomeEditor() {
  const router = useRouter();
  const [saved, setSaved] = useState<Draft | null>(null);
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState<Draft | null>(null);
  const [recovery, setRecovery] = useState<string | null>(null);
  const [pendingHref, setPendingHref] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const allowDiscardNavigation = useRef(false);
  const dirty = saved !== null && value !== saved.content;

  useEffect(() => {
    let active = true;
    fetch("/api/drafts", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("No se pudo recuperar el borrador local.");
        return await response.json() as Draft;
      })
      .then((draft) => {
        if (!active) return;
        setSaved(draft);
        let nextValue = draft.content;
        try {
          const pending = JSON.parse(sessionStorage.getItem(UNSAVED_KEY) || "null") as { value?: unknown; baseVersion?: unknown } | null;
          if (typeof pending?.value === "string" && pending.value !== draft.content) {
            if (pending.baseVersion === draft.version) {
              nextValue = pending.value;
              setNotice("Se recuperó texto sin guardar de esta sesión. Revísalo y guárdalo si deseas conservarlo.");
            } else {
              setRecovery(pending.value);
              setError("Hay texto sin guardar de una revisión anterior. Revísalo antes de recuperarlo.");
            }
          }
        } catch { /* La sesión puede bloquear almacenamiento; el borrador guardado sigue disponible. */ }
        setValue(nextValue);
      })
      .catch((reason) => { if (active) setError(String(reason.message || reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (dirty && !allowDiscardNavigation.current) { event.preventDefault(); event.returnValue = ""; }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!saved) return;
    try {
      if (dirty) sessionStorage.setItem(UNSAVED_KEY, JSON.stringify({ value, baseVersion: saved.version }));
      else if (recovery === null) sessionStorage.removeItem(UNSAVED_KEY);
    } catch { /* El aviso al salir sigue activo cuando el almacenamiento no está disponible. */ }
  }, [dirty, value, saved, recovery]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialogOpen && dialog && !dialog.open) dialog.showModal();
    if (!dialogOpen && dialog?.open) dialog.close();
  }, [dialogOpen]);

  function handleNavigate(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (!dirty) return;
    event.preventDefault();
    setPendingHref(href);
    setDialogOpen(true);
  }

  async function saveDraft() {
    if (!saved || !dirty || saving) return;
    setError("");
    setNotice("");
    setConflict(null);
    setSaving(true);
    const submitted = value;
    try {
      const response = await fetch("/api/drafts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageKey: HOME_FIELD.pageKey,
          fieldKey: HOME_FIELD.fieldKey,
          content: submitted,
          expectedVersion: saved.version,
        }),
      });
      const result = await response.json() as Draft & ApiError;
      if (!response.ok) {
        if (response.status === 409 && result.current) setConflict(result.current);
        throw new Error(result.error || "No se pudo guardar el borrador.");
      }
      setSaved(result);
      setRecovery(null);
      setValue((current) => current === submitted ? result.content : current);
      setNotice("Borrador guardado correctamente. No está publicado.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Error al guardar. Conserva el texto y reintenta.");
    } finally {
      setSaving(false);
    }
  }

  function loadCurrent() {
    if (!conflict) return;
    setSaved(conflict);
    setValue(conflict.content);
    setConflict(null);
    setError("");
    setNotice("Se cargó la revisión guardada más reciente.");
  }

  function restoreUnsaved() {
    if (recovery === null) return;
    setValue(recovery);
    setRecovery(null);
    setError("");
    setNotice("Texto local recuperado. Revisa la revisión actual antes de guardar.");
  }

  return (
    <CmsShell active="textos" onNavigate={handleNavigate}>
      <p className="eyebrow">TEXTOS DEL SITIO / INICIO</p>
      <h1>Editar propuesta de valor</h1>
      <p className="intro">Patrón reutilizado por Inicio, Servicios, Desarrollo web, Sistemas empresariales personalizados, Aplicaciones móviles, Nosotros y Contacto. No cambia nombres oficiales, rutas, logo ni estructura.</p>
      <p className="section-label">Inicio / sección principal — editor compartido</p>
      <div className="editor-form">
        <label htmlFor="home-support">Texto comercial</label>
        <textarea
          id="home-support"
          value={value}
          maxLength={HOME_FIELD.maxLength}
          disabled={loading || saved === null}
          onChange={(event) => { setValue(event.target.value); setNotice(""); }}
          aria-describedby="draft-meta draft-status"
          rows={3}
        />
        <p className="field-help" id="draft-meta">
          {loading ? "Cargando borrador…" : saved ? (
            saved.version === 0 ? "Valor inicial · todavía no hay un borrador guardado" :
              "Borrador guardado · revisión " + saved.version + " · " + new Date(saved.updatedAt || "").toLocaleString("es-PE")
          ) : "No se pudo cargar el valor guardado."}
        </p>
        <div className="editor-secondary">
          <label htmlFor="home-description">Descripción complementaria</label>
          <textarea id="home-description" readOnly value="Explica qué puede resolver Poqata sin prometer resultados." rows={4} aria-describedby="description-note" />
          <p className="field-help" id="description-note">Este campo se habilitará en el siguiente incremento.</p>
        </div>
      </div>
      <div className="info-panel editor-info" id="draft-status" role="status" aria-live="polite">
        {error ? <><strong>Error recuperable:</strong> {error} {conflict && <button type="button" className="inline-action" onClick={loadCurrent}>Cargar revisión guardada</button>} {recovery !== null && <button type="button" className="inline-action" onClick={restoreUnsaved}>Recuperar texto local</button>}</> :
          notice || (dirty ? "Tienes cambios pendientes. Guárdalos antes de salir o abrir la vista previa." :
            "Los cambios son privados hasta que se solicite y verifique su publicación.")}
      </div>
      <div className="editor-actions">
        <button type="button" className="button button--primary" onClick={saveDraft} disabled={loading || !dirty || saving}>
          {saving ? "Guardando…" : "Guardar borrador"}
        </button>
        <button type="button" className="button button--secondary" onClick={() => {
          if (dirty) { setError("Guarda los cambios antes de abrir la vista previa."); return; }
          router.push("/textos/inicio/vista-previa");
        }} disabled={loading || saved === null}>Vista previa</button>
      </div>
      <p className="editor-note">Guardar un borrador no inicia una publicación ni modifica el sitio público.</p>
      <dialog ref={dialogRef} className="unsaved-dialog" onCancel={() => setDialogOpen(false)} aria-labelledby="unsaved-title" aria-describedby="unsaved-description">
        <h2 id="unsaved-title">Tienes cambios sin guardar</h2>
        <p id="unsaved-description">Si sales, los cambios hechos desde el último guardado se perderán. Puedes continuar editando o descartarlos.</p>
        <div className="dialog-actions">
          <button type="button" className="button button--primary" autoFocus onClick={() => setDialogOpen(false)}>Continuar editando</button>
          <button type="button" className="button button--secondary" onClick={() => {
            allowDiscardNavigation.current = true;
            try { sessionStorage.removeItem(UNSAVED_KEY); } catch { /* El descarte sigue navegando. */ }
            setDialogOpen(false);
            if (pendingHref) window.location.assign(pendingHref);
          }}>Descartar cambios</button>
        </div>
      </dialog>
    </CmsShell>
  );
}
