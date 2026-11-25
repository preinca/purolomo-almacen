import { svgQrNucleo, type DatosEtiquetaNucleo } from "@/lib/etiqueta-nucleo";
import { formatoFecha, formatoHora, formatoKg, ZONA_HORARIA } from "@/lib/formato";

export function EtiquetaNucleo({ datos }: { datos: DatosEtiquetaNucleo }) {
  const dia = diaEnCaracas(datos.creadoEn);
  return (
    <article className="mx-auto w-full min-w-0 max-w-xl overflow-hidden rounded-xl border bg-white p-4 text-[#071422]">
      <div className="flex items-start justify-between gap-3 border-b pb-2">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-purolomo.png" alt="Purolomo" className="mb-1 h-7 w-auto object-contain" />
          <p className="text-xs font-semibold text-[#e30613]">Núcleo de producción</p>
        </div>
        <p className="font-mono text-lg font-bold">NUC {datos.id}</p>
      </div>
      <div className="mt-3 grid grid-cols-1 items-start gap-3 sm:grid-cols-[12rem_1fr]">
        <div
          className="mx-auto w-full max-w-48 rounded-md bg-white [&_svg]:h-auto [&_svg]:w-full"
          dangerouslySetInnerHTML={{ __html: svgQrNucleo(datos) }}
        />
        <dl className="grid gap-1 text-sm">
          <Dato etiqueta="Línea" valor={datos.linea} />
          <Dato etiqueta="Paletas" valor={String(datos.paletas.length)} />
          <Dato etiqueta="Fecha" valor={`${formatoFecha(dia)} ${formatoHora(datos.creadoEn)}`.trim()} />
        </dl>
      </div>
      <ul className="mt-4 grid gap-2 border-t pt-3 text-sm">
        {datos.paletas.map((paleta) => (
          <li key={paleta.dosificacionId} className="rounded-lg bg-muted/60 px-3 py-2">
            <p className="font-semibold">{paleta.descripcion}</p>
            <p className="text-muted-foreground">
              {paleta.codigo} · paleta #{paleta.dosificacionId} · {formatoKg(paleta.pesoTotal)}
              {paleta.nucleoProducto ? ` · núcleo ${paleta.nucleoProducto}` : ""}
            </p>
          </li>
        ))}
      </ul>
    </article>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
      <dd className="font-medium">{valor}</dd>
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
