import assert from "node:assert/strict";
import test from "node:test";
import { basePrueba } from "./db-prueba.ts";
import { idDeQrDosificacion, zplEtiquetaNucleo } from "./etiqueta-nucleo.ts";
import { consultarPaletaNucleo, crearNucleo } from "./nucleo.ts";

test("el qr de una dosificación se reconoce y un token de entrada no", () => {
  assert.equal(idDeQrDosificacion("PUROLOMO DOSIFICACION\nID:15"), 15);
  assert.equal(idDeQrDosificacion("purolomo dosificacion ID: 8"), 8);
  assert.equal(idDeQrDosificacion("PLT-MPCM01009-1009111126-6-59651802"), null);
  assert.equal(idDeQrDosificacion("PUROLOMO NUCLEO\nID:3"), null);
});

test("la etiqueta del núcleo usa el mismo tamaño y el qr a la derecha", () => {
  const zpl = zplEtiquetaNucleo({
    id: 4,
    linea: "1",
    creadoEn: "2026-11-25T14:00:00.000Z",
    paletas: [
      {
        dosificacionId: 1,
        token: "PLT-A",
        codigo: "MPCM01009",
        descripcion: "SAL",
        pesoTotal: 2,
        nucleoProducto: "N-1",
      },
    ],
  });
  assert.match(zpl, /\^FDNUC 4\^FS/);
  assert.match(zpl, /Linea 1/);
  assert.match(zpl, /\^PW456/);
  assert.match(zpl, /\^LL256/);
  assert.doesNotMatch(zpl, /\^BQ/);
  const cajas = [...zpl.matchAll(/\^FO(\d+),(\d+)\^GB(\d+),(\d+),/g)];
  let izquierda = 456;
  let derecha = 0;
  for (const caja of cajas) {
    const x = Number(caja[1]);
    izquierda = Math.min(izquierda, x);
    derecha = Math.max(derecha, x + Number(caja[3]));
  }
  assert.ok(izquierda >= 286);
  assert.ok(derecha <= 456);
});

test("solo una paleta dosificada de producción entra a un núcleo", async () => {
  const db = await basePrueba();
  await db.exec(`
    INSERT INTO dosificaciones (token, codigo, descripcion, nucleo, peso_unitario, cantidad, peso_total, usuario, destino, destino_codigo)
    VALUES
      ('PLT-A', 'MPCM01009', 'SAL', 'N-1', 1, 2, 2, 'ana', 'produccion', '40602-1'),
      ('PLT-B', 'MPCM01009', 'SAL', 'N-2', 1, 2, 2, 'ana', 'cerdo', '40602-3'),
      ('PLT-C', 'MPCM01009', 'SAL', 'N-3', 1, 2, 2, 'ana', 'makilas_induproca', '60993')
  `);
  const produccion = await db.get<{ id: number }>("SELECT id FROM dosificaciones WHERE token = 'PLT-A'");
  const cerdo = await db.get<{ id: number }>("SELECT id FROM dosificaciones WHERE token = 'PLT-B'");
  const maquila = await db.get<{ id: number }>("SELECT id FROM dosificaciones WHERE token = 'PLT-C'");
  const qr = (id: number) => `PUROLOMO DOSIFICACION\nID:${id}`;

  const ok = await consultarPaletaNucleo(db, qr(Number(produccion?.id)));
  assert.equal(ok.ok, true);
  const noCerdo = await consultarPaletaNucleo(db, qr(Number(cerdo?.id)));
  assert.equal(noCerdo.ok, false);
  const noMaquila = await consultarPaletaNucleo(db, qr(Number(maquila?.id)));
  assert.equal(noMaquila.ok, false);
  const entrada = await consultarPaletaNucleo(db, "PLT-MPCM01009-1009111126-6-59651802");
  assert.equal(entrada.ok, false);

  const creado = await crearNucleo(db, "1", [qr(Number(produccion?.id))], "ana");
  assert.equal(creado.ok, true);
  if (!creado.ok) return;
  assert.equal(creado.value.paletas[0]?.codigo, "MPCM01009");
  assert.equal(creado.value.paletas[0]?.descripcion, "SAL");
  const repetida = await crearNucleo(db, "1", [qr(Number(produccion?.id))], "ana");
  assert.equal(repetida.ok, false);
  const linea2 = await crearNucleo(db, "2", [qr(Number(produccion?.id))], "ana");
  assert.equal(linea2.ok, false);
});
