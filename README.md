# Feedback Analyzer - Alegra Technical Challenge

## Desarrollado por

**José David Muñoz Quiñónez**

Automation Support Intern (Aprendiz SENA) - Reto Técnico

---

#  Descripción

Este proyecto fue desarrollado como solución al reto técnico para la posición de **Automation Support Intern** en Alegra.

El objetivo es automatizar la recolección de comentarios de clientes y realizar un análisis automático utilizando Inteligencia Artificial para identificar el sentimiento del comentario y generar un resumen, almacenando toda la información en Google Sheets y visualizándola mediante un dashboard en Looker Studio.

---

# Objetivos

- Capturar feedback de clientes mediante un formulario web.
- Almacenar automáticamente la información en Google Sheets.
- Analizar cada comentario utilizando Inteligencia Artificial.
- Clasificar el sentimiento del comentario.
- Generar un resumen automático.
- Visualizar la información mediante un dashboard interactivo.

---

# Arquitectura

```
Formulario Web
       │
       ▼
Google Apps Script (Web App)
       │
       ▼
Servicio de IA
(Gemini / Groq)
       │
       ▼
Google Sheets
       │
       ▼
Looker Studio Dashboard
```

---

# Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- Google Apps Script
- Google Sheets
- Looker Studio
- API de Inteligencia Artificial
- JSON

---

# Estructura del proyecto

```
Feedback-Alegra/

│
├── index.html
├── styles.css
├── script.js
├── README.md
│
└── Apps Script
      └── Code.gs
```

---

# Funcionamiento

1. El usuario ingresa:

- Producto
- Nombre
- Comentario

2. El formulario envía la información al Web App de Apps Script.

3. Apps Script procesa la información y consulta un modelo de Inteligencia Artificial para:

- Analizar el sentimiento.
- Generar un resumen del comentario.

4. Finalmente toda la información es almacenada automáticamente en Google Sheets.

5. Looker Studio consume la hoja de cálculo y genera un dashboard interactivo con filtros y métricas.

---

# Dashboard

El dashboard desarrollado incluye:

Total de comentarios

Distribución por sentimiento

Cantidad de comentarios por producto

Tabla detallada de comentarios

Filtros por:

- Producto
- Sentimiento
- Fecha

---

# Inteligencia Artificial

La solución fue diseñada para consumir la API de Gemini, siguiendo el requerimiento planteado en el reto.

Durante las pruebas se presentó una limitación de cuota en la cuenta utilizada para el desarrollo (`HTTP 429 - Prepayment credits depleted`).

Para garantizar la continuidad del flujo y mantener la automatización completamente funcional, implementé un mecanismo de respaldo utilizando Groq como proveedor de Inteligencia Artificial.

El cambio no modifica la arquitectura del proyecto ni el proceso de análisis, ya que ambos servicios son consumidos mediante APIs REST y permiten realizar la clasificación del sentimiento y la generación de resúmenes de forma equivalente.

---

# Análisis realizado

Cada comentario es clasificado automáticamente en una de las siguientes categorías:

- Positivo
- Neutro
- Negativo

Además se genera un resumen corto del comentario para facilitar su análisis posterior.

---

# Posibles mejoras

Si el proyecto continuara evolucionando implementaría:

- Autenticación de usuarios.
- Dashboard en tiempo real.
- Análisis de tendencias.
- Notificaciones automáticas.
- Exportación de reportes PDF.
- Integración con CRM.
- Clasificación por categorías de problemas.
- Alertas automáticas cuando aumenten los comentarios negativos.

---

# Cómo ejecutar el proyecto

1. Crear una hoja de Google Sheets.
2. Crear un proyecto de Google Apps Script.
3. Configurar la API Key del proveedor de IA.
4. Publicar el proyecto como Web App.
5. Configurar la URL del Web App en el formulario.
6. Abrir el formulario y comenzar a registrar comentarios.

---

# Evidencias

El proyecto incluye:

- Formulario Web
- Google Sheets
- Código Apps Script
- Dashboard en Looker Studio

---
## Enlaces del proyecto

Para facilitar la revisión del reto técnico, comparto los recursos principales del proyecto:

###  Repositorio del proyecto
https://github.com/Arte-temporal/feedback-alegra

###  Dashboard en Looker Studio
https://datastudio.google.com/reporting/a1b3b6dc-a1f2-4db1-b849-75e55ab187c6

###  Google Sheets
https://docs.google.com/spreadsheets/d/1_IMJqNGSfujEqBB_iNypGeCJdp04Tc5HhGapk3_VmBc/edit?usp=sharing

---

**Nota:** Los enlaces fueron configurados con permisos de solo lectura para facilitar la evaluación del proyecto.

# Autor

José David Muñoz Quiñónez

Aprendiz SENA

Procesamiento de Datos para Modelos de Inteligencia Artificial

Julio 2026
