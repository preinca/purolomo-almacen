# Generación de núcleos

La pestaña **Generación de Nucleos** arma un núcleo de la línea 1 con paletas que ya se dosificaron. La línea 2 se muestra y avisa que todavía no está disponible.

Solo entra el QR de una dosificación (`PUROLOMO DOSIFICACION` e `ID:`). Un token de entrada `PLT-…` no sirve. La paleta tiene que estar destinada a **Producción**. Cerdo y Maquilas se rechazan. Una dosificación anulada tampoco entra. Cada paleta queda en un solo núcleo, para no repetir la misma materia prima en dos trazas.

De cada escaneo se guarda el nombre, el código, los kilos, el núcleo escrito en la dosificación, el token de la paleta y el id de la dosificación.

Al terminar sale la etiqueta. **Imprimir en Zebra** la encola con el mismo formato de 5,7 cm × 3,2 cm. **Guardar sin imprimir** la deja en **Etiquetas Nucleos** sin mandarla a la impresora. En esa pestaña cada núcleo se puede volver a imprimir. El QR impreso es corto (`PUROLOMO NUCLEO` e `ID:`) para que el celular lo lea; el detalle de las paletas queda en `nucleos` y `nucleo_paletas`.

Si hay receta vigente de la línea 1, se muestra como referencia. Todavía no limita las cantidades.

La tabla se crea al usar la función y también está en `supabase/migraciones/2026-11-25-nucleos.sql`. RLS activado, sin políticas.
