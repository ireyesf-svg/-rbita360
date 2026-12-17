// Integración con Gemini API desde el navegador (sin backend)
async function fetchGeminiGuide(placeName, fallbackData = null) {
  const apiKey = localStorage.getItem("AETHER_GEMINI_KEY") || "";

  if (!apiKey) {
    if (fallbackData) return fallbackData;
    return {
      env: "ciudad",
      history: `${placeName} es un destino emblemático listo para explorar en 360°. Conecta tu Gemini API Key en el icono de configuración para generar reseñas históricas y datos curiosos dinámicos al instante.`,
      facts: [
        "Puedes activar el audio ambiental en la barra inferior para una experiencia inmersiva.",
        "Usa el botón 'Modo VR' para dividir la pantalla en vista estereoscópica.",
        "En dispositivos móviles, el giroscopio sincroniza tu mirada automáticamente en modo VR."
      ]
    };
  }

  const prompt = `Actúa como un guía turístico experto. Para el lugar "${placeName}", responde EXCLUSIVAMENTE en formato JSON válido con esta estructura exacta (sin markdown ni bloques de código):
{
  "env": "playa | ciudad | museo | montaña",
  "history": "Breve reseña histórica de máximo 2 a 3 oraciones en español.",
  "facts": ["Dato curioso 1", "Dato curioso 2", "Dato curioso 3"]
}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: "application/json"
          }
        })
      }
    );

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);

    return {
      env: parsed.env || "ciudad",
      history: parsed.history || "Información histórica disponible al explorar el sitio.",
      facts: Array.isArray(parsed.facts) ? parsed.facts.slice(0, 3) : []
    };
  } catch (err) {
    console.warn("Error consultando Gemini API:", err);
    if (fallbackData) return fallbackData;
    return {
      env: "ciudad",
      history: `Explorando ${placeName}. No se pudo conectar con Gemini en este momento; revisa tu API Key en Configuración.`,
      facts: [
        "Verifica que tu Gemini API Key sea válida y tenga permisos.",
        "Mientras tanto, disfruta la vista panorámica en primera persona.",
        "El sintetizador de audio ambiental sigue funcionando localmente."
      ]
    };
  }
}
