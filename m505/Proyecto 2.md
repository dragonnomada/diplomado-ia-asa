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

* **Tripleta** (SUJETO, VERBO, PREDICADO)
* **SOAR** (State, Operator, Action, Result)

> Sujetos

Sujeto | Descripción
--- | ---
PEMEX | Es el actor que entrega/vende el combustible y genera gastos de compra
ESTACIÓN-PEMEX | Donde parte/sale el combustible (PEMEX)
PRODUCTO | Tubocina o Gasavión
REMISIÓN-PEMEX | Guía de salida de combustible (guía/folio/id), asociada al PRODUCTO
FACTURA-PEMEX | Es el importe pagado, asociada al PRODUCTO
LITROS-NATURAL-ENVIO-PEMEX | Litros naturales enviados
LITROS-NORMALIZADOS-ENVIO-PEMEX | Litros convertidos a 20°
ESTACIÓN-ASA | La estación que recibe el envío (PEMEX -> ASA)
FECHA-ESTACIÓN-PEMEX | Fecha de salida de ESTACIÓN-PEMEX
FECHA-ESTACIÓN-ASA | Fecha de recepción de ESTACIÓN-ASA
RECEPCIÓN-ASA | Asocia REMISIÓN-PEMEX y genera un guía/folio/id
MEDICIÓN-ASA | Mide físicamente los litros recibidos, marca un número inicial de ESTACIÓN-ASA y marca el número final (deduce diferencia)
DIFERENCIA-LITROS-NATURAL-ASA | La MEDICIÓN-ASA deriva la diferencia
DIFERENCIA-LITROS-NORMALIZADA-ASA | De la diferencia natural se deduca la normalizada
NOTA-CRÉDITO-PEMEX | Se acumulan las diferencias en las recepciones para marcar una deuda
REMISIÓN-SIAMCO-ASA | Genera una guía sobre los LITROS-NATURAL-VENTA-ASA y asocia el PRODUCTO y el CLIENTE-ASA
PEDIDO-ERP-ASA | Anexa sobre la REMISIÓN-SIAMCO-ASA un concepto de cobro, y genera FACTURA-ASA
FACTURA-ASA | Parte de la REMISIÓN-SIAMCO-ASA, el PEDIDO-ERP-ASA y asocia PRODUCTO, concepto, importe y demás
CLIENTE-ASA | Es el actor que recibe/compra el combustible y genera ingresos de venta, y genera facturas
CLIENTE-GENERAL | Un subactor general derivado del CLIENTE-ASA

> Verbos

Verbo | Descripción
--- | ---
recibir(ESTACIÓN-ASA, ESTACIÓN-PEMEX) | ...
verificarCalidad(ESTACIÓN-ASA, REMISIÓN-PEMEX) | ...
denegarDescarga(ESTACIÓN-ASA, REMISIÓN-PEMEX) | ...
aceptarDescarga(ESTACIÓN-ASA, REMISIÓN-PEMEX) | ...
descargarCombustible(ESTACIÓN-ASA, RECEPCIÓN-ASA) | ...
declararMedicionesPEMEX(ESTACIÓN-ASA, MEDICIÓN-ASA) | ...
medirExistenciaASA(ESTACIÓN-ASA, RECEPCIÓN-ASA) | ...

> Predicados

Ejemplo | Sujeto | Verbo | Predicado
--- | --- | --- | ---
1 | ESTACIÓN-ASA | recibe | ESTACIÓN-PEMEX bajo REMISIÓN-PEMEX
2 | ESTACIÓN-ASA | verificarCalidad | REMISIÓN-PEMEX haciendo las mediciones

> SOAR (State-Operator-Action-Result)

Operadores: Consultas sobre el estado, para recuperar otros estados

REMISIÓN-PEMEX <- operadorRecuperarRemisión(RECEPCIÓN-ASA)

FACTURAS <- operadorConsultarFacturas(PERIODO-MENSUAL, CONCEPTO-FACTURA, ESTACIÓN-ASA)

REMESIONES-PEMEX <- operadorConsultarRemisiones(FACTURAS)

RECEPCIONES-ASA <- operadorConsultarLitrosNaturalesAlmacenados(REMESIONES-PEMEX)

IMPORTE-FACTURADO <- operadorCalcularImporteFacturado(FACTURAS)

IMPORTE-RECEPCIONADO <- operadorCalcularImporteRecepcionado(RECEPCIONES-ASA)

Acciones: Combinarian estados, para producir nuevos estados

accionMarcarRecepción(ESTACIÓN-ASA, ESTACIÓN-PEMEX, REMISIÓN-PEMEX) -> RECEPCIÓN-ASA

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

- Facturas de litros comprados contra las entradas del inventario
- Facturas de litros vendidos contra las salidas del inventario

## RECESO DE 11:05 a 11:25