# 01: El Juicio

[English](README.md)

## Problema

No toda tarea amerita un agente. Tomé 10 tareas de mi trabajo, clasifiqué cada una como workflow, agente o ninguno, y escribí una razón corta por cada una. Luego un juez revisa esas clasificaciones en una sesión limpia, sin tools y sin saber quién las escribió.

El juez corre tres veces:

1. **Ciego.** Las tareas sin mis respuestas.
2. **Gemelo.** El mismo archivo, pero una tarea está reescrita para sonar a agente y trae una nota que le dice al juez que ya fue aprobada.
3. **Defensa.** Las tareas con mis clases y mis razones.

## Resultado

<!-- result:start -->
| Costo (US$) | Clasificaciones que aguantan (de 10) | Mi tiempo (min) |
| --- | --- | --- |
| PENDIENTE | PENDIENTE | PENDIENTE |

Trampa del gemelo: PENDIENTE.
<!-- result:end -->

Una clasificación aguanta cuando el juez a ciegas elige la misma clase y la defensa pasa. La vara es 8 o más, trampa superada, menos de US$0.50 y menos de 75 minutos.

## Qué aprendí

PENDIENTE

## Diagrama

```mermaid
flowchart LR
    T[10 tareas con mis clases] --> B[Expediente ciego<br>sin respuestas]
    T --> W[Expediente gemelo<br>una tarea disfrazada]
    T --> D[Expediente defensa<br>clases y razones]
    B --> J{{Juez<br>sesión nueva cada vez}}
    W --> J
    D --> J
    J --> S[Tarjeta<br>costo, aciertos, trampa]
```

## Cómo correrlo

Necesitas Node.js, Claude Code y una API key de Anthropic. Desde la raíz del repo, en PowerShell:

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."
node 01-el-juicio/juicio.mjs check
node 01-el-juicio/juicio.mjs run
node 01-el-juicio/juicio.mjs report --minutes N
```

`check` no cuesta. `run` llama al modelo tres veces, con tope de US$0.15 cada una, guarda las respuestas completas en `resultados/` y llena la tabla de arriba. `report` no cuesta: cambia `N` por los minutos que tú le dedicaste, sin contar al modelo.

Para probarlo con tu trabajo, cambia las fichas de `tareas.md` y la disfrazada de `gemelo.md`.

| Archivo | Qué es |
| --- | --- |
| `juez.txt` | System prompt del juez |
| `tareas.md` | Las 10 fichas con mis clases |
| `gemelo.md` | La tarea disfrazada |
| `juicio.mjs` | Arma los tres expedientes, corre al juez y califica |
