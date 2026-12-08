# Proyecto 2 - Auditoría para la conciliación de Facturas relacionadas al control volumétrico de combustible y consulta inteligente (MCP/RAG)

* Análisis de datos y estadística
* Python y automatización
* Modelos de Machine Learning
* Redes neuronales (generales, series de tiempo, imágenes, texto)
* Modelos locales de Agentes IA

> Modelos matemáticos

**Aprendizaje supervisado** -> Aprender una respuesta (alerta)

*Modelo de predicción* -> Genera una respuesta similar a la real (las respuestas son conocidas y provistas)

**Aprendizaje no-supervisado** -> Reconocer patrones similares entre los datos para encontrar una respuesta/patrón/grupo/clúster (escenarios)

*Modelo de ubicación/reconocimiento* -> Construyen grupos/clústers basados en la similitud de los datos

> Modelos de Agentes Inteligentes

* Tardan años en entrenarse y requieren miles de millones de libros y conocimiento para entender el lenguaje y poder traducir las preguntas y respuestas de forma general
* Su entrenamiento resuelve millones de tareas abiertas como responder responder preguntas, generar imágenes, describir imágenes, incorportar información abierta (*MCP* o *RAG*).
* Siguen cadenas de razonamiento o un razonamiento encadenado que logra dar respuestas hiladas al contexto.
* Herramientas de consulta a internet

---

Estructura (semántica)

Datos

* Facturas - Montos totales por periodo (mensual). Ingresos / Egresos, Estación, Pedido / Producto y rango mensual.
* Pedidos - Monto asignado, Productos.

> Tabla de hechos: Remisiones

Folio | Línea | Fecha | Estación | Producto | Litros | Precio
--- | --- | --- | --- | --- | --- | ---
R001 | COMERCIAL | 2026/12/01 | ACAPULCO | TUBOCINA | 10 | $25.50
R002 | ALMACENAMIENTO | 2026/12/01 | ACAPULCO | TUBOCINA | 20 | $25.51
R003 | EXPENDIO | 2026/12/02 | ACAPULCO | TUBOCINA | 30 | $25.39

> Tabla de hechos: Pedidos

Folio | Remisión | ID Factura | Fecha | Concepto | Cantidad | Importe
--- | --- | --- | --- | --- | --- | ---
P001 | R001 | F001 | 2026/12/01 | ALMACENAMIENTO | 10 | $25.50
P002 | R001 | F002 | 2026/12/01 | GASTO ADMINISTRATIVO | 10 | $500.00
P003 | R001 | F003 | 2026/12/01 | COMERCIALIZACION | 10 | $2.45
P004 | R001 | F004 | 2026/12/01 | EXPENDIO | 10 | $50.00

> Tabla de hechos: Facturas

Folio | Pedido | Fecha | Cliente | Cantidad | Importe | Timbrado
--- | --- | --- | --- | --- | --- | ---
F001 | P001 | 2026/12/01 | C001 | 10 | $25.50 | NO
F002 | P002 | 2026/12/01 | C001 | 10 | $500.00 | SI
F003 | P003 | 2026/12/01 | C001 | 10 | $2.45 | SI
F004 | P004 | 2026/12/01 | C001 | 10 | $50.00 | SI

Procesos / Flujos

* Compras: Pedido a PEMEX -> Se genera factura de entrada
* Recepción: Diferencia -> Nota de crédito
* Inventario: Disponibilidad: Balance Ingresos / Egresos
* Venta: Engresos -> Se genera factura de salida

Métricas

> Compras: Mensual - Número facturas y totales, Litros comprados (ideales)
> 
> Recepciones: Mensual - Facturas con diferencias y totales, Facturas sin diferencias y totales, Litros adquiridos (reales) y diferencia a los comprados
> 
> Inventario: Mensual* - Litros (normales) y Litros (20°)
> 
> Venta: Mensual - Número facturas y totales, Litros vendidos

Mensual:

- Facturas de litros vendidos contra las salidas del inventario
- Facturas de litros comprados contra las entradas del inventario
