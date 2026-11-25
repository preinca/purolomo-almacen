import { connection } from "next/server";
import { Suspense } from "react";
import { AccionesEtiquetaNucleo } from "@/components/acciones-etiqueta-nucleo";
import { EtiquetaNucleo } from "@/components/etiqueta-nucleo";
import { PageFrame } from "@/components/page-frame";
import { getDb } from "@/lib/db";
import { formatoFecha, ZONA_HORARIA } from "@/lib/formato";
import { listarNucleos } from "@/lib/nucleo";

export default function Page() {
  return (
    <PageFrame
      titulo="Etiquetas Nucleos"
      descripcion="Etiquetas de los núcleos creados, de la más reciente a la más antigua."
    >
      <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando etiquetas…</p>}>
        <Listado />
      </Suspense>
    </PageFrame>
  );
}

async function Listado() {
  await connection();
  const nucleos = await listarNucleos(getDb());
  if (nucleos.length === 0) {
    return <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">Todavía no hay núcleos.</p>;
  }
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {nucleos.map((nucleo) => (
        <section key={nucleo.id} className="grid gap-2">
          <p className="text-sm font-semibold text-muted-foreground">{formatoFecha(diaEnCaracas(nucleo.creadoEn))}</p>
          <AccionesEtiquetaNucleo id={nucleo.id} />
          <EtiquetaNucleo datos={nucleo} />
        </section>
      ))}
    </div>
  );
}

function diaEnCaracas(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_HORARIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
