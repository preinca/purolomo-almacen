"use client";

import { useState } from "react";
import { guardarEtiquetaNucleo, imprimirEtiquetaNucleo } from "@/app/nucleo-acciones";

export function AccionesEtiquetaNucleo({
  id,
  guardar = false,
}: {
  id: number;
  guardar?: boolean;
}) {
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function imprimir() {
    setOcupado(true);
    setMensaje("");
    setError("");
    const resultado = await imprimirEtiquetaNucleo(id);
    setOcupado(false);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }
    setMensaje("Enviada a la impresora Zebra.");
  }

  async function guardarSinImprimir() {
    setOcupado(true);
    setMensaje("");
    setError("");
    const resultado = await guardarEtiquetaNucleo(id);
    setOcupado(false);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }
    setMensaje("Etiqueta guardada. No se envió a la impresora.");
  }

  return (
    <div className="grid w-full gap-2 print:hidden">
      <button
        type="button"
        disabled={ocupado}
        onClick={imprimir}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-700 px-4 text-center text-base font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
      >
        {ocupado ? "Enviando…" : "Imprimir en Zebra"}
      </button>
      {guardar ? (
        <button
          type="button"
          disabled={ocupado}
          onClick={guardarSinImprimir}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-border bg-white px-4 text-center text-base font-semibold hover:bg-muted disabled:opacity-60"
        >
          Guardar sin imprimir
        </button>
      ) : null}
      {mensaje ? <p className="text-center text-sm text-emerald-800">{mensaje}</p> : null}
      {error ? <p className="text-center text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
