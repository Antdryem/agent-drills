# Mis 10 tareas

### T1. Filtrar vacantes remotas contra mi CV
- Disparador: llegan vacantes nuevas a las fuentes que reviso
- Entrada: el texto de las vacantes y mi CV
- Salida: una lista corta con puntaje y un aviso por Telegram
- Pasos: siempre los mismos
- Verificación: abrir las mejor puntuadas y compararlas con el CV; mucho menos que leerlas todas
- Si sale mal: se pierde una vacante o se pierde tiempo; se corrige ajustando el filtro
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: WORKFLOW
- Defensa: Juntar, puntuar y avisar van siempre en el mismo orden. El modelo solo pone el puntaje.

### T2. Adaptar mi CV a una vacante
- Disparador: encuentro una vacante a la que quiero aplicar
- Entrada: la descripción de la vacante y mi CV base
- Salida: una versión del CV para esa vacante
- Pasos: siempre los mismos
- Verificación: leerla contra el CV base para que no afirme nada que no hice; pocos minutos
- Si sale mal: se manda un CV inexacto y ya no se puede retirar
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: NINGUNO/PROMPT
- Defensa: Es una sola petición con dos documentos pegados. Lo reviso antes de enviarlo.

### T3. Investigar una empresa antes del primer contacto
- Disparador: agrego una empresa a mi lista de prospectos
- Entrada: el nombre de la empresa y lo que haya público
- Salida: una ficha con giro, quién decide y cómo contactarlo, con sus fuentes
- Pasos: dependen de lo que se encuentre
- Verificación: abrir las fuentes citadas; mucho menos que investigar desde cero
- Si sale mal: la ficha apunta a la persona equivocada; no envía nada y se corrige antes de escribir
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: AGENTE
- Defensa: Cada hallazgo define la siguiente búsqueda. Solo lee, y las fuentes se revisan antes de escribirle a nadie.

### T4. Escribir el correo de primer contacto
- Disparador: tengo lista la ficha de una empresa
- Entrada: la ficha
- Salida: un borrador de correo
- Pasos: siempre los mismos
- Verificación: leerlo antes de mandarlo; cuesta menos que escribirlo
- Si sale mal: mala primera impresión; un correo enviado no se retira
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: NINGUNO/PROMPT
- Defensa: Pego la ficha en un chat y pido el borrador. No hace falta integrar nada.

### T5. Armar el demo de chat para un prospecto que respondió
- Disparador: un prospecto contesta con interés
- Entrada: datos de su negocio y la plantilla del demo
- Salida: un chat de demo con su clave, probado y listo para compartir
- Pasos: siempre los mismos
- Verificación: hacerle preguntas del negocio y revisar las respuestas; menos que armarlo
- Si sale mal: el demo inventa datos del negocio; se corrige antes de compartir el enlace
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: WORKFLOW
- Defensa: Cargar los datos, crear la clave y probar van en el mismo orden con cualquier negocio.

### T6. Encontrar por qué falló el demo en producción
- Disparador: el demo no responde o responde mal
- Entrada: logs del servidor, código y configuración
- Salida: la causa identificada y un cambio propuesto
- Pasos: dependen de lo que se encuentre
- Verificación: mandar un mensaje de prueba y ver que responda; muy barato comparado con buscar la causa
- Si sale mal: el demo sigue caído o empeora; el cambio está en git y se revierte
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: AGENTE
- Defensa: No sé de antemano qué hay que mirar. El arreglo se comprueba al momento y se puede revertir.

### T7. Revisar que no se suban llaves antes de publicar código
- Disparador: antes de cada push
- Entrada: los archivos por subir y los formatos conocidos de llaves
- Salida: push permitido o detenido, con el archivo y la línea
- Pasos: siempre los mismos
- Verificación: la coincidencia muestra archivo y línea; segundos
- Si sale mal: una llave queda pública y hay que rotarla; borrar el commit no basta
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: NINGUNO/REGLA
- Defensa: Las llaves tienen formatos conocidos. Un script los busca sin necesidad de un modelo.

### T8. Escribir un post de LinkedIn
- Disparador: termino algo que vale la pena contar
- Entrada: mis notas de lo que hice
- Salida: un borrador en inglés
- Pasos: siempre los mismos
- Verificación: leerlo y confirmar que no afirme nada que no pasó; pocos minutos
- Si sale mal: suena genérico o exagerado; se puede borrar, pero ya se vio
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: NINGUNO/PROMPT
- Defensa: Basta pedirlo en un chat con mis notas. El borrador lo publico yo.

### T9. Poner precio a una propuesta
- Disparador: un prospecto pide cotización
- Entrada: alcance, costo de operar el sistema y lo que sé del cliente
- Salida: precio y condiciones enviados
- Pasos: dependen de lo que se encuentre
- Verificación: solo se sabe con la respuesta del cliente y meses de operación; cuesta tanto o más que decidirlo
- Si sale mal: se pierde el trato o se opera con pérdida; un precio enviado es difícil de retirar
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: NINGUNO/PERSONA
- Defensa: Juzgar el precio pide el mismo criterio que ponerlo, y el error cuesta dinero y relación.

### T10. Decidir qué archivos y suscripciones viejas eliminar
- Disparador: toca limpieza de la nube y de cargos
- Entrada: la lista de archivos y de servicios pagados
- Salida: archivos borrados y suscripciones canceladas
- Pasos: dependen de lo que se encuentre
- Verificación: saber si algo sobraba exige revisarlo igual que al decidir
- Si sale mal: se pierde un archivo o se cae un servicio; a veces no se puede deshacer
- Frecuencia: PENDIENTE veces por semana × PENDIENTE min
- Clase: NINGUNO/PERSONA
- Defensa: Confirmar cada caso cuesta lo mismo que decidirlo, y borrar no siempre se revierte.
