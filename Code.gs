const SHEET_NAME = "Feedback";

// No publiques estas claves.
// Pégalas directamente dentro de Apps Script.
const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY";
const GROQ_API_KEY = "YOUR_GROQ_API_KEY";

function doPost(e) {
  try {
    const hoja = SpreadsheetApp
      .getActiveSpreadsheet()
      .getSheetByName(SHEET_NAME);

    if (!hoja) {
      throw new Error('No se encontró la hoja "' + SHEET_NAME + '".');
    }

    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("No se recibieron datos desde el formulario.");
    }

    const datos = JSON.parse(e.postData.contents);

    const producto = limpiarTexto(datos.producto);
    const comentario = limpiarTexto(datos.comentario);
    const nombre = limpiarTexto(datos.nombre) || "Anónimo";

    if (!producto) {
      throw new Error("Debes seleccionar un producto.");
    }

    if (!comentario) {
      throw new Error("Debes escribir un comentario.");
    }

    const resultado = analizarFeedback(comentario);

    hoja.appendRow([
      new Date(),
      producto,
      comentario,
      nombre,
      resultado.sentimiento,
      resultado.resumen
    ]);

    return crearRespuesta({
      status: "ok",
      message: "Feedback registrado correctamente.",
      sentimiento: resultado.sentimiento,
      resumen: resultado.resumen,
      proveedorIA: resultado.proveedor
    });

  } catch (error) {
    console.error(error.stack || error.toString());

    return crearRespuesta({
      status: "error",
      message: error.message || error.toString()
    });
  }
}


/**
 * Intenta analizar primero con Gemini.
 * Si Gemini falla por cuota, usa Groq automáticamente.
 */
function analizarFeedback(comentario) {
  try {
    return analizarConGemini(comentario);
  } catch (errorGemini) {
    console.warn("Gemini no disponible: " + errorGemini.message);
    console.warn("Usando Groq como proveedor de respaldo.");

    try {
      return analizarConGroq(comentario);
    } catch (errorGroq) {
      console.error("Groq también falló: " + errorGroq.message);

      throw new Error(
        "No fue posible analizar el comentario con Gemini ni con Groq. " +
        "Gemini: " + errorGemini.message +
        " | Groq: " + errorGroq.message
      );
    }
  }
}


/**
 * Proveedor principal: Gemini.
 */
function analizarConGemini(comentario) {
  if (
    !GEMINI_API_KEY ||
    GEMINI_API_KEY.indexOf("PEGA_AQUI") !== -1
  ) {
    throw new Error("La API Key de Gemini no está configurada.");
  }

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    "gemini-2.5-flash:generateContent?key=" +
    encodeURIComponent(GEMINI_API_KEY);

  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: construirPrompt(comentario)
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: "application/json"
    }
  };

  const respuesta = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const codigo = respuesta.getResponseCode();
  const contenido = respuesta.getContentText();

  console.log("Código Gemini: " + codigo);
  console.log("Respuesta Gemini: " + contenido);

  if (codigo !== 200) {
    throw new Error(
      "HTTP " + codigo + ": " + extraerMensajeError(contenido)
    );
  }

  const json = JSON.parse(contenido);

  if (
    !json.candidates ||
    !json.candidates[0] ||
    !json.candidates[0].content ||
    !json.candidates[0].content.parts ||
    !json.candidates[0].content.parts[0]
  ) {
    throw new Error("Gemini devolvió una respuesta incompleta.");
  }

  const texto = json.candidates[0].content.parts[0].text;
  const resultado = procesarResultadoIA(texto);

  resultado.proveedor = "Gemini";

  return resultado;
}


/**
 * Proveedor de respaldo: Groq.
 */
function analizarConGroq(comentario) {
  if (
    !GROQ_API_KEY ||
    GROQ_API_KEY.indexOf("PEGA_AQUI") !== -1
  ) {
    throw new Error("La API Key de Groq no está configurada.");
  }

  const url = "https://api.groq.com/openai/v1/chat/completions";

  const payload = {
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content:
          "Eres un analista de feedback de clientes. " +
          "Clasifica el sentimiento y crea un resumen breve. " +
          "Responde exclusivamente en JSON válido."
      },
      {
        role: "user",
        content: construirPrompt(comentario)
      }
    ],
    temperature: 0.1,
    max_tokens: 180,
    response_format: {
      type: "json_object"
    }
  };

  const respuesta = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    headers: {
      Authorization: "Bearer " + GROQ_API_KEY
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const codigo = respuesta.getResponseCode();
  const contenido = respuesta.getContentText();

  console.log("Código Groq: " + codigo);
  console.log("Respuesta Groq: " + contenido);

  if (codigo !== 200) {
    throw new Error(
      "HTTP " + codigo + ": " + extraerMensajeError(contenido)
    );
  }

  const json = JSON.parse(contenido);

  if (
    !json.choices ||
    !json.choices[0] ||
    !json.choices[0].message ||
    !json.choices[0].message.content
  ) {
    throw new Error("Groq devolvió una respuesta incompleta.");
  }

  const texto = json.choices[0].message.content;
  const resultado = procesarResultadoIA(texto);

  resultado.proveedor = "Groq";

  return resultado;
}


function construirPrompt(comentario) {
  return `
Analiza el siguiente comentario de un cliente:

"${comentario}"

Devuelve únicamente un objeto JSON válido con esta estructura exacta:

{
  "sentimiento": "Positivo",
  "resumen": "Resumen breve del comentario"
}

Reglas:
- El sentimiento solo puede ser "Positivo", "Neutro" o "Negativo".
- El resumen debe tener máximo 20 palabras.
- No agregues explicaciones.
- No utilices bloques de código.
`;
}


function procesarResultadoIA(texto) {
  let contenido = String(texto || "").trim();

  contenido = contenido
    .replace(/^```json/i, "")
    .replace(/^```/i, "")
    .replace(/```$/i, "")
    .trim();

  let resultado;

  try {
    resultado = JSON.parse(contenido);
  } catch (error) {
    throw new Error(
      "La IA no devolvió un JSON válido: " + contenido
    );
  }

  const sentimiento = normalizarSentimiento(resultado.sentimiento);
  const resumen = limpiarTexto(resultado.resumen);

  if (!resumen) {
    throw new Error("La IA no generó un resumen.");
  }

  return {
    sentimiento: sentimiento,
    resumen: resumen
  };
}


function normalizarSentimiento(valor) {
  const sentimiento = limpiarTexto(valor).toLowerCase();

  if (sentimiento === "positivo") {
    return "Positivo";
  }

  if (sentimiento === "negativo") {
    return "Negativo";
  }

  if (sentimiento === "neutro" || sentimiento === "neutral") {
    return "Neutro";
  }

  throw new Error(
    'La IA devolvió un sentimiento no permitido: "' + valor + '".'
  );
}


function extraerMensajeError(contenido) {
  try {
    const json = JSON.parse(contenido);

    if (json.error && json.error.message) {
      return json.error.message;
    }

    return contenido;
  } catch (error) {
    return contenido;
  }
}


function limpiarTexto(valor) {
  return String(valor || "").trim();
}


function crearRespuesta(datos) {
  return ContentService
    .createTextOutput(JSON.stringify(datos))
    .setMimeType(ContentService.MimeType.JSON);
}


/**
 * Ejecuta manualmente esta función para comprobar Groq
 * antes de probar el formulario.
 */
function probarGroq() {
  const resultado = analizarConGroq(
    "La aplicación es muy buena, pero algunas veces tarda en cargar."
  );

  console.log(JSON.stringify(resultado, null, 2));
}


/**
 * Ejecuta manualmente esta función para comprobar
 * el sistema completo con respaldo automático.
 */
function probarAnalisisCompleto() {
  const resultado = analizarFeedback(
    "Me cobraron dos veces y todavía no recibo una solución."
  );

  console.log(JSON.stringify(resultado, null, 2));
}