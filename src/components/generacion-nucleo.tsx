"use client";

import { useState } from "react";
import { leerPaletaParaNucleo, registrarNucleo } from "@/app/nucleo-acciones";
import { AccionesEtiquetaNucleo } from "@/components/acciones-etiqueta-nucleo";
import { EscanerToken } from "@/components/escaner-token";
import { EtiquetaNucleo } from "@/components/etiqueta-nucleo";
import { idDeQrDosificacion, type DatosEtiquetaNucleo, type PaletaDeNucleo } from "@/lib/etiqueta-nucleo";
import { formatoKg } from "@/lib/formato";

export function GeneracionNucleo({ guia }: { guia: { tipo: string; kg: number }[] }) {
  const [linea, setLinea] = useState<"1" | "2" | null>(null);
  const [paletas, setPaletas] = useState<PaletaDeNucleo[]>([]);
  const [textos, setTextos] = useState<string[]>([]);
  const [escrito, setEscrito] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [nucleo, setNucleo] = useState<DatosEtiquetaNucleo | null>(null);

  if (!linea) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <button type="button" onClick={() => setLinea("1")} className="min-h-36 rounded-2xl border bg-white p-5 text-left hover:bg-muted">
          <p className="text-xl font-semibold">Línea 1</p>
          <p className="mt-2 text-sm text-muted-foreground">Crear un núcleo con paletas dosificadas para producción.</p>
        </button>
        <button type="button" onClick={() => setLinea("2")} className="min-h-36 rounded-2xl border bg-white p-5 text-left hover:bg-muted">
          <p className="text-xl font-semibold">Línea 2</p>
          <p className="mt-2 text-sm text-muted-foreground">Todavía no está disponible.</p>
        </button>
      </div>
    );
  }

  if (linea === "2") {
    return (
      <div className="grid max-w-xl gap-4">
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          La línea 2 todavía no genera núcleos.
        </p>
        <button type="button" onClick={() => setLinea(null)} className="h-11 justify-self-start rounded-lg border px-4 text-sm">
          Volver
        </button>
      </div>
    );
  }

  if (nucleo) {
    return (
      <div className="mx-auto grid w-full max-w-xl gap-4">
        <p className="text-center text-lg font-semibold text-emerald-800">Núcleo {nucleo.id} creado</p>
        <EtiquetaNucleo datos={nucleo} />
        <AccionesEtiquetaNucleo id={nucleo.id} guardar />
        <button type="button" onClick={reiniciar} className="inline-flex min-h-12 items-center justify-center rounded-xl border px-4 font-semibold">
          Crear otro núcleo
        </button>
      </div>
    );
  }

  return (
    <div className="grid max-w-xl gap-4">
      <button type="button" onClick={() => setLinea(null)} className="h-11 justify-self-start rounded-lg border px-4 text-sm">
        Volver
      </button>
      <p className="text-lg font-semibold">Línea 1</p>
      {guia.length > 0 ? (
        <div className="rounded-xl border bg-white px-4 py-3 text-sm">
          <p className="font-semibold">Receta vigente de la línea</p>
          <p className="mt-1 text-muted-foreground">
            Más adelante estas cantidades van a limitar el núcleo. Por ahora sirven de referencia.
          </p>
          <ul className="mt-2 grid gap-1">
            {guia.map((item) => (
              <li key={item.tipo}>
                {item.tipo}: {formatoKg(item.kg)}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="rounded-xl border bg-white px-4 py-3 text-sm text-muted-foreground">
          Todavía no hay una receta vigente para la línea 1. El núcleo se arma con las paletas que escanees.
        </p>
      )}
      <EscanerToken
        aceptar={aceptarQrDosificado}
        mensajeInvalido="Esa imagen no es la etiqueta de una paleta dosificada."
        onToken={(texto) => void agregar(texto)}
      />
      <form
        className="grid gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void agregar(escrito);
        }}
      >
        <label htmlFor="qr-nucleo" className="text-sm font-medium">
          QR de la paleta dosificada
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="qr-nucleo"
            value={escrito}
            onChange={(event) => setEscrito(event.target.value)}
            className="h-11 min-w-0 flex-1 rounded-lg border px-3 font-mono text-sm"
            placeholder="PUROLOMO DOSIFICACION"
          />
          <button type="submit" disabled={ocupado} className="h-11 rounded-lg border px-4 text-sm font-semibold">
            Agregar
          </button>
        </div>
      </form>
      {error ? <p className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-950">{error}</p> : null}
      <ul className="grid gap-2">
        {paletas.map((paleta) => (
          <li key={paleta.dosificacionId} className="flex items-start justify-between gap-3 rounded-xl border bg-white px-4 py-3">
            <div>
              <p className="font-semibold">{paleta.descripcion}</p>
              <p className="text-sm text-muted-foreground">
                {paleta.codigo} · paleta #{paleta.dosificacionId} · {formatoKg(paleta.pesoTotal)}
              </p>
            </div>
            <button type="button" onClick={() => quitar(paleta.dosificacionId)} className="text-sm underline">
              Quitar
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        disabled={ocupado || paletas.length === 0}
        onClick={() => void terminar()}
        className="inline-flex min-h-14 items-center justify-center rounded-xl bg-green-600 px-4 text-base font-semibold text-white hover:bg-green-700 disabled:opacity-60"
      >
        {ocupado ? "Guardando…" : "Terminar núcleo"}
      </button>
    </div>
  );

  async function agregar(texto: string) {
    const limpio = texto.trim();
    if (!limpio) return;
    setError(null);
    if (paletas.some((paleta) => idDeQrDosificacion(limpio) === paleta.dosificacionId)) {
      setError("Esa paleta ya está en este núcleo.");
      return;
    }
    setOcupado(true);
    const resultado = await leerPaletaParaNucleo(limpio);
    setOcupado(false);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }
    setPaletas((actual) => [...actual, resultado.value]);
    setTextos((actual) => [...actual, limpio]);
    setEscrito("");
  }

  function quitar(id: number) {
    setPaletas((actual) => actual.filter((paleta) => paleta.dosificacionId !== id));
    setTextos((actual) => actual.filter((texto) => idDeQrDosificacion(texto) !== id));
  }

  async function terminar() {
    setOcupado(true);
    setError(null);
    const resultado = await registrarNucleo("1", textos);
    setOcupado(false);
    if (!resultado.ok) {
      setError(resultado.error);
      return;
    }
    setNucleo(resultado.value);
  }

  function reiniciar() {
    setNucleo(null);
    setPaletas([]);
    setTextos([]);
    setError(null);
    setEscrito("");
  }
}

function aceptarQrDosificado(texto: string) {
  return idDeQrDosificacion(texto) ? texto : null;
}
