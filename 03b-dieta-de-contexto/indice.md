# Qué hay y cómo buscar

- catalogo-2026.md: 400 productos con clave, precio sin IVA y disponibilidad. Vigente desde febrero de 2026.
- correos/AAAA-MM.md: un archivo por mes, 2025-01 a 2026-12. Cada correo abre con "## fecha · De · Para · Asunto".
- minutas.md: acuerdos de junta con fecha. Ahí se deciden los cambios de condiciones.
- politicas.md: condiciones generales al 12 de enero de 2026. Varias cambiaron después.
- preguntas-frecuentes-borrador.md: borrador sin aprobar.
- lista-precios-2025.md: precios vencidos.

Cómo buscar:
- Una condición: grep -i "palabra" minutas.md correos/2026-*.md, y vale lo último que se acordó o se avisó.
- Avisos a clientes o a ventas: grep -E "Para: (Clientes|Ventas)" correos/2026-*.md
- Un producto: grep -i "nombre" catalogo-2026.md; luego busca su clave en correos/2026-*.md por si cambió.
