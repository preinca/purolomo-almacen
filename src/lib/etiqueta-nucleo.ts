import { renderSVG } from "uqr";
import { fechaCorta, horaRecepcion } from "./etiqueta-cava";
import { ZONA_HORARIA } from "./formato";
import { zplDeLineas } from "./zpl-etiqueta";

export type PaletaDeNucleo = {
  dosificacionId: number;
  token: string;
  codigo: string;
  descripcion: string;
  pesoTotal: number;
  nucleoProducto: string;
};

export type DatosEtiquetaNucleo = {
  id: number;
  linea: string;
  creadoEn: string;
  paletas: PaletaDeNucleo[];
};

/** La etiqueta impresa de una dosificación. Un token PLT- no cuenta. */
export function idDeQrDosificacion(texto: string) {
  const limpio = texto.replace(/\r/g, "").trim();
  if (!/PUROLOMO\s+DOSIFICACION/i.test(limpio)) return null;
  const id = Number(limpio.match(/ID:\s*(\d+)/i)?.[1]);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** El QR impreso identifica el núcleo. El detalle de cada paleta queda en la base. */
export function textoQrImpresoNucleo(datos: DatosEtiquetaNucleo) {
  return `PUROLOMO NUCLEO\nID:${datos.id}`;
}

export function lineasEtiquetaNucleo(datos: DatosEtiquetaNucleo) {
  return [
    `NUC ${datos.id}`,
    `Linea ${datos.linea}`,
    `${datos.paletas.length} paletas`,
    fechaDeCaracas(datos.creadoEn),
    horaRecepcion(datos.creadoEn),
  ].filter((linea) => linea.trim().length > 0);
}

export function zplEtiquetaNucleo(datos: DatosEtiquetaNucleo) {
  return zplDeLineas(lineasEtiquetaNucleo(datos), textoQrImpresoNucleo(datos));
}

export function svgQrNucleo(datos: DatosEtiquetaNucleo) {
  return renderSVG(textoQrImpresoNucleo(datos), {
    border: 4,
    ecc: "H",
    pixelSize: 8,
    blackColor: "#000000",
    whiteColor: "#ffffff",
  });
}

function fechaDeCaracas(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const dia = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_HORARIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  return fechaCorta(dia);
}
