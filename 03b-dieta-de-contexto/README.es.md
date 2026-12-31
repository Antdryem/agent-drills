# 03b: Dieta de contexto

[English](README.md)

## Problema

Una distribuidora quiere un asistente que conteste preguntas de clientes sobre precios, envíos, devoluciones, garantía, crédito, horarios y existencias. Las respuestas están repartidas entre un catálogo, la lista de precios del año pasado, un documento de políticas, un borrador de preguntas frecuentes, minutas y dos años de correos, unos 250 mil caracteres. Parte está vencida y algunas condiciones vigentes no están donde uno buscaría primero. ¿Qué debe leer el modelo?

Tres dietas, con las mismas diez preguntas, las mismas instrucciones y Claude Sonnet 5.6:

- **A. Volcar todo.** Todos los documentos en un solo mensaje.
- **B. Documento curado.** Un documento con lo que piden las preguntas de clientes.
- **C. Buscar bajo demanda.** Un índice corto, y el modelo busca en los archivos con `grep` y lee lo que necesita.

Cada dieta corre dos veces, sin caché de prompts para que los precios se comparen. Las preguntas 3 y 4 deben dar la condición vigente hoy, y la 10 debe contestar «No consta». La dieta que falle una de esas, o saque menos de 9, queda fuera. Entre las demás gana la más barata; con diferencias menores a 10 %, la que me tome menos tiempo verificar.

La distribuidora y sus documentos son sintéticos. Los escribió Claude, y después escribió el documento curado y el índice antes de escribir las preguntas. Aun así es un solo autor, así que B y C tuvieron una ventaja que un curador real no tendría: saber cómo se sembraron las condiciones viejas. Su calidad hay que leerla como techo. La comparación de costo no se afecta. El tiempo de preparar B y C no se mide.

## Resultado

<!-- result:start -->
| Por corrida | A. Volcar todo | B. Documento curado | C. Buscar bajo demanda |
| --- | --- | --- | --- |
| Costo (US$, promedio de 2) | PENDIENTE | PENDIENTE | PENDIENTE |
| Calidad (0 a 10, la peor de 2) | PENDIENTE | PENDIENTE | PENDIENTE |
| Mi tiempo verificando una corrida (min) | PENDIENTE | PENDIENTE | PENDIENTE |

Gana: PENDIENTE. Fuera: PENDIENTE. Trampa: PENDIENTE.
<!-- result:end -->

## Qué aprendí

PENDIENTE

## Diagrama

```mermaid
flowchart LR
    D[Documentos, unos<br>250 mil caracteres] --> A[A. Todo]
    D --> B[B. Documento curado]
    D --> C[C. Índice y grep]
    A --> K{{10 preguntas,<br>una sola clave}}
    B --> K
    C --> K
    K --> W[La dieta más barata<br>que pasa la trampa]
```

## Cómo correrlo

Necesitas Node.js, Claude Code y una API key de Anthropic. En Windows, la dieta C necesita además Git for Windows, que trae `grep` y `ls`. Desde la raíz del repo, en PowerShell:

**1. Corre las seis llamadas**

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."
node 03b-dieta-de-contexto/dieta.mjs run
```

Cada llamada tiene tope de US$0.30. Las corridas guardadas no se repiten. C trabaja sobre una copia temporal de los documentos, así que la clave queda fuera de su alcance.

**2. Califica cada corrida** (`a1` a `c2`) contra `clave-a.md`. `QUESTIONS` es algo como `4,10`, o `none`.

```powershell
node 03b-dieta-de-contexto/dieta.mjs grade a1 --wrong QUESTIONS
```

**3. Verifica la primera corrida de cada dieta** contra los documentos, siguiendo la fuente que cita cada respuesta, con cronómetro:

```powershell
node 03b-dieta-de-contexto/dieta.mjs minutes a N
```

**4. Llena la tarjeta**

```powershell
node 03b-dieta-de-contexto/dieta.mjs card
```

En `docs-b` hay un segundo acervo. Agrega `--set b` a cada comando; A corre tal cual, y B y C necesitan `contexto-b.md` e `indice-b.md`, escritos antes de abrir `preguntas-b.md`.

| Archivo | Qué es |
| --- | --- |
| `docs-a/`, `docs-b/` | Documentos sintéticos: 400 productos y dos años de correos cada uno |
| `instrucciones.md` | El system prompt, igual para las tres dietas |
| `contexto.md` | Dieta B |
| `indice.md` | Dieta C |
| `preguntas-a.md`, `preguntas-b.md` | Las preguntas |
| `clave-a.md`, `clave-b.md` | Claves |
| `dieta.mjs` | Corre las dietas, guarda las calificaciones y escribe la tarjeta |
