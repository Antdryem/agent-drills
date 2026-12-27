# Encargo: conciliación de cobranza

Tienes dos archivos:

- `ventas.csv`: facturas emitidas (folio, fecha, cliente, total, estatus, notas).
- `pagos.csv`: pagos recibidos (id_pago, fecha, referencia, monto).

Concílialos y entrega las excepciones.

## Reglas

1. Un pago corresponde a una factura cuando su referencia contiene el folio, sin importar mayúsculas, espacios ni guiones.
2. Dos pagos con la misma referencia, la misma fecha y el mismo monto son un solo pago capturado dos veces: cuéntalo una vez y repórtalo como DUPLICADO.
3. Una factura puede pagarse en varias partes: súmalas.
4. Una diferencia de hasta $1.00 entre lo pagado y el total es redondeo, no es excepción.
5. Las facturas CANCELADA no se concilian.

## Excepciones

| tipo | cuándo | monto que se reporta |
| --- | --- | --- |
| SIN PAGO | factura vigente sin ningún pago | total de la factura |
| PAGO PARCIAL | se pagó menos que el total | lo que falta |
| PAGO DE MÁS | se pagó más que el total | lo que sobra |
| DUPLICADO | el mismo pago capturado dos veces | monto de ese pago |
| SIN FACTURA | pago cuya referencia no corresponde a ninguna factura | monto del pago |

En SIN FACTURA, la columna folio lleva la referencia del pago tal como viene.

## Entrega

Una tabla en markdown con exactamente estas columnas y una fila por excepción:

| tipo | folio | monto |
| --- | --- | --- |

El monto va con dos decimales, sin signo de pesos y sin separador de miles.

Después de la tabla, una sola línea con lo que una persona deba revisar. Si no hay nada, escribe "Nada que revisar".
