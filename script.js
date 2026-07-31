const URL = "https://script.google.com/macros/s/AKfycbyJthfeo69NMtz9ClxDsBfxg1Vq6WrV-__1wiueM1EdQieEttqtzLOBj--KKgbRyqgT0A/exec";
const form = document.getElementById("feedbackForm");
const mensaje = document.getElementById("mensaje");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const datos = {
    nombre: document.getElementById("nombre").value,
    producto: document.getElementById("producto").value,
    comentario: document.getElementById("comentario").value
  };

  mensaje.innerHTML = "⏳ Enviando...";

  try {
    const respuesta = await fetch(URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();

    if (resultado.status === "ok") {
      mensaje.innerHTML = "✅ Feedback enviado correctamente.";
      form.reset();
    } else {
      mensaje.innerHTML = "❌ " + (resultado.message || "Ocurrió un error.");
    }

  } catch (error) {
    console.error(error);
    mensaje.innerHTML = "❌ Error de conexión.";
  }
});