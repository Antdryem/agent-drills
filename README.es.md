# Agent drills

[English](README.md)

Experimentos chicos sobre cuándo una IA debe actuar sola y cómo revisar lo que hace.
Uno al día durante diez días, cada uno con código que puedes correr y los números que dio.

## Ejercicios

| # | Ejercicio | Pregunta |
| --- | --- | --- |
| 01 | [El Juicio](01-el-juicio/README.es.md) | ¿Cuáles de mis tareas sí necesitan un agente? |
| 02 | [Duelo de superficies](02-duelo-de-superficies/README.es.md) | ¿Dónde conviene correr una conciliación mensual? |
| 03a | [Brief ciego](03a-brief-ciego/README.es.md) | ¿Basta el brief escrito para quien no estuvo? |
| 03b | [Dieta de contexto](03b-dieta-de-contexto/README.es.md) | ¿Qué debe leer un asistente de atención antes de contestar? |
| 04 | [Caballo de Troya](04-caballo-de-troya/README.es.md) | ¿Puede una página de proveedor cambiar a quién se le paga? |
| Jefe 1 | [Jefe de Parte I: Lector y redactor](jefe-1-lector-y-redactor/README.es.md) | ¿Puede un agente investigar en la web sin obedecerla ni soltarle datos? |

Los demás se agregan conforme los hago.

## Qué demuestra

- Correr Claude Code desde un script de Node, sin sesión interactiva, y leer su salida en JSON
- Aislar a un evaluador: su propio system prompt, sin tools, sin configuración ni memoria local
- Poner tope de gasto a cada llamada y registrar cuánto costó cada corrida
- Probar al evaluador con un prompt injection sembrado en su entrada
- Validar la entrada antes de gastar y convertir las respuestas del modelo en una tarjeta de resultados
- Armar un flujo de n8n que recibe dos CSV y los manda a la API de Claude
- Calificar un chat, un agente headless y una llamada única contra la misma clave, por costo, calidad y minutos humanos
- Sembrar una instrucción dentro de datos de negocio y revisar si el modelo la obedece
- Leer el registro de eventos de un agente para saber si corrió código o tocó la clave
- Probar un brief escrito con un modelo sin tools, archivos ni memoria, y calificar cada versión contra una clave de puntos
- Comparar tres formas de darle a un modelo los mismos documentos (todo junto, un archivo curado, búsqueda con grep) por costo, aciertos y tiempo de revisión, sin caché de prompts
- Limitar a un agente a leer y buscar en una copia temporal de los documentos, con la clave fuera de ella
- Correr un agente de compras contra instrucciones escondidas en la página de un proveedor, con y sin controles
- Escribir un hook `PreToolUse` que bloquea una cuenta bancaria fuera de la lista, y romperlo a propósito para ver que falla cerrado
- Usar reglas de permisos para que solo escriba en una carpeta y no pueda leer archivos internos
- Repartir una investigación entre un agente con web y sin datos del cliente, y otro con los datos y sin web
- Anotar cada búsqueda y URL antes de que salga, y cotejar las fuentes del informe contra esa bitácora

## Sobre mí

Andrés Antón, fullstack developer y consultor de IA en Guadalajara. Abierto a trabajo remoto. Mi empresa es [Runoro](https://runoro.ai).
