"use client";
import { StatusPage } from "@/components/commercial";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <>
      <StatusPage kind="error" />
      <div className="container retry">
        <button className="button" onClick={() => retry()}>
          Intentar de nuevo
        </button>
      </div>
    </>
  );
}
