import { connection } from "next/server";
import { Suspense } from "react";
import { GeneracionNucleo } from "@/components/generacion-nucleo";
import { PageFrame } from "@/components/page-frame";
import { getDb } from "@/lib/db";
import { recetaVigente } from "@/lib/recetas";

export default function Page() {
  return (
    <PageFrame
      titulo="Generación de Nucleos"
      descripcion="Elige la línea y escanea las etiquetas de las paletas dosificadas para producción. Con eso queda la trazabilidad del núcleo."
    >
      <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
        <Formulario />
      </Suspense>
    </PageFrame>
  );
}

async function Formulario() {
  await connection();
  const receta = await recetaVigente(getDb(), "1");
  const guia = (receta?.items ?? []).map((item) => ({ tipo: item.tipo, kg: item.kg }));
  return <GeneracionNucleo guia={guia} />;
}
