# Proyecto 1 - Sistema de Análisis en la Medición del Desempeño en las Capacitaciones Aéreas

> Contexto: Implicados (Personas, Objetos, Áreas), Relaciones (Asociaciones y Restricciones)

¿Qué tipo de capacitaciones se dan? En 3 áreas son capaciones de seguridad de aviación, operación y factor humano.

¿Qué alcance tiene la capacitación? Es mostrar teoría y evaluarla

¿Qué se desea medir del instructor y del participante? Del instructor se requiere medir su experiencia general, la integración en otras áreas y proyectos y capacidades técnicas. Del participante: El texto de su experiencia: Positivo / Negativa, Puntos o Rúbricas alcanzadas, Conocimiento acumulado.

**Solución:**

Entrevistas guiadas a instructores y partcipantes:

1. La entrevista recopila información textual a partir de preguntas específicas para extraer dominios de conocimiento: valores positivas o negativas, extracción de habilidades, puntos o rúbricas alcanzadas y métricas basadas en alguna escala específica de reseña.
2. Procesamos cada pregunta para extraer las métricas usando un agente Humano/IA
3. Análisis del desempeño a través de estadística descriptiva y modelos de inferencia.

---

## 1. Diseño de las entrevistas

> Dirigido: Instructor / Participante

Pregunta 1. ¿...? Cuenta tu experiencia

Métricas:

* `TIPO` - Sentimiento (positivo / negativo)
* `VALORACIÓN` - Reseña (en una escala del 1 al 5 / 1 al 10 / -5 a 5)
* `PUNTOS ALCANZADOS` - Alcanzables (una lista de compración `CRITERIO 1 [*]`, `CRITERIO 2 [*]`, ...)

Ejemplo:

> Dirigido: Instructor

Pregunta 1. ¿Ha participado en algún proyecto relacionado a las capacitaciones que ha impartido hasta ahora? (Cuenta detalladamente tu experiencia, no se aceptan respuestas cortas como SI o NO)

Métricas:

* `Sentimiento` - Detecta si la experiencia es positiva o negativa en general, considera que positivo es haber participado de forma proactiva en algún proyecta, y negativo se considerará no haber participado en algún proyecto, haberlo hecho de forma obligada o se detecte un desinterés al contar su experiencia.
* `Cantidad de proyectos` - Detecta la reseña `0` si no ha participado en proyecto, `1` si ha participado de 1 a 5 proyectos, `2` si ha participado de 6 a 10 proyectos y `3` si ha participado en más de 10 proyectos.
* `Puntos de detección` - Detecta si cumplen los puntos: `1.` Si ha participado en al menos un proyecto, `2.` si no ha participado en ningún proyecto, `3.` Al menos un proyecto se relaciona al curso, `4.` Ningún proyecto se relaciona al curso, `5.` Todos los proyectos se relacionan al curso.

> **Ejercicio**: Modelar 2 preguntas a instructores y 3 a los participantes para detectar diferentes tipos de métricas (al menos una).