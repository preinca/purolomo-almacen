"use server";

import { revalidatePath } from "next/cache";
import { zplEtiquetaNucleo } from "@/lib/etiqueta-nucleo";
import { encolarZpl } from "@/lib/impresion";
import { buscarNucleo, consultarPaletaNucleo, crearNucleo, marcarNucleoGuardado, type Nucleo, type PaletaAceptada } from "@/lib/nucleo";
import { getDb } from "@/lib/db";
import type { Resultado } from "@/lib/lotes";
import { exigirRango, exigirSesion } from "@/lib/usuarios";

async function exigirNucleo() {
  return exigirRango(["administrador", "pesador"]);
}

export async function leerPaletaParaNucleo(texto: string): Promise<Resultado<PaletaAceptada>> {
  await exigirNucleo();
  return consultarPaletaNucleo(getDb(), texto);
}

export async function registrarNucleo(linea: string, textos: string[]): Promise<Resultado<Nucleo>> {
  const sesion = await exigirNucleo();
  const resultado = await crearNucleo(getDb(), linea, textos, sesion.usuario);
  if (!resultado.ok) return resultado;
  revalidatePath("/nucleos");
  revalidatePath("/etiquetas-nucleos");
  return resultado;
}

export async function imprimirEtiquetaNucleo(id: number): Promise<Resultado> {
  await exigirSesion();
  const fila = await buscarNucleo(getDb(), id);
  if (!fila) return { ok: false, error: "No se encontró esa etiqueta." };
  return encolarZpl(getDb(), zplEtiquetaNucleo(fila));
}

export async function guardarEtiquetaNucleo(id: number): Promise<Resultado> {
  await exigirSesion();
  const fila = await buscarNucleo(getDb(), id);
  if (!fila) return { ok: false, error: "No se encontró esa etiqueta." };
  await marcarNucleoGuardado(getDb(), id);
  revalidatePath("/etiquetas-nucleos");
  return { ok: true, value: undefined };
}
