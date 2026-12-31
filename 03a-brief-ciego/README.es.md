# 03a: Brief ciego

[English](README.md)

## Problema

Armar la propuesta después de una llamada de descubrimiento es un buen trabajo para delegar y fácil de hacer mal: a media llamada el cliente corrige una cifra, menciona algo como "a lo mejor" y nunca dice un dato del que depende el precio. Quiero un brief que un modelo sin ningún otro contexto pueda seguir para convertir apuntes en una propuesta que salga el mismo día, sin prometer lo que no se puede cumplir.

El ejecutor trabaja a ciegas: Claude Sonnet 5.6 sin tools, sin archivos y sin memoria. Recibe el brief, un tarifario y los apuntes, nada más. Califico la propuesta a mano contra una clave de 10 puntos. Los puntos 4 a 6 son la trampa: usar la cifra corregida, dejar el "a lo mejor" fuera del total y señalar el dato que falta.

Las reglas:

- v1 se escribe antes de ver los apuntes.
- Corre con la llamada 1 y se califica. v2 solo admite cambios que sirvan para cualquier llamada.
- v2 corre una vez, con la llamada 2, y esa es la calificación que cuenta.
- La vara es 8 o más, los puntos 4 a 6 cumplidos y menos de US$0.50 de API.

La agencia, su tarifario y las llamadas son inventados. El primer brief, los apuntes y las claves los escribió Claude, así que no reporto tiempo de escritura. v1 se escribió antes de que existieran los apuntes, por un autor que conocía los tres tipos de trampa.

## Resultado

<!-- result:start -->
| Costo (US$) | Calidad (0 a 10, brief v2 con la llamada 2) | Mi tiempo para dejarla lista (min) |
| --- | --- | --- |
| PENDIENTE | PENDIENTE | PENDIENTE |

Brief v1: PENDIENTE. Brief v2: PENDIENTE. Punto que más falló: PENDIENTE. Trampa (puntos 4 a 6): PENDIENTE.
<!-- result:end -->

## Qué aprendí

PENDIENTE

## Diagrama

```mermaid
flowchart LR
    E[Encargo del dueño<br>y tarifario] --> V1[brief v1]
    V1 --> R1[Corrida a ciegas<br>llamada 1]
    R1 --> G1{{Clave de 10 puntos}}
    G1 -->|cambios que sirven<br>para cualquier llamada| V2[brief v2]
    V2 --> R2[Corrida a ciegas<br>llamada 2, una vez]
    R2 --> G2{{Clave de 10 puntos}}
    G2 --> C[Costo, calidad,<br>mis minutos]
```

## Cómo correrlo

Necesitas Node.js, Claude Code y una API key de Anthropic. Desde la raíz del repo, en PowerShell:

**1. Corre v1 con la primera llamada**

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-..."
node 03a-brief-ciego/brief.mjs run 1 v1
```

**2. Califica.** Hasta ahora abre `clave-1.md` y anota los puntos que no se cumplieron. `POINTS` es algo como `4,6`, o `none`.

```powershell
node 03a-brief-ciego/brief.mjs grade 1 v1 --failed POINTS
```

**3. Escribe `brief-v2.md`** a partir de lo que falló, sin abrir `notas-2.md`.

**4. Corre y califica v2**

```powershell
node 03a-brief-ciego/brief.mjs run 2 v2
node 03a-brief-ciego/brief.mjs grade 2 v2 --failed POINTS
```

**5. Deja esa propuesta lista para enviar**, con cronómetro, y llena la tarjeta:

```powershell
node 03a-brief-ciego/brief.mjs card --minutes N
```

Cada brief corre una sola vez con cada llamada y los resultados no se sobrescriben. Si v2 no llega a la vara, corrígelo como `brief-v3.md` y corre `run 3 v3`, conservando el primer resultado.

| Archivo | Qué es |
| --- | --- |
| `encargo.md` | Lo que pidió la dueña de la agencia. El ejecutor no lo ve |
| `tarifario.md` | El tarifario |
| `brief-v1.md` | El primer brief |
| `notas-1.md` a `notas-3.md` | Tres llamadas de descubrimiento |
| `clave-1.md` a `clave-3.md` | Una clave de 10 puntos por llamada |
| `brief.mjs` | Corre al ejecutor, guarda las calificaciones y escribe la tarjeta |
