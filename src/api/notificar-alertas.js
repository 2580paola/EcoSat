export default async function handler(req, res) {
  // Configurar cabeceras CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Método no permitido" });
  }

  try {
    const { to, subject, resumenAlertas } = req.body || {};
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        ok: false,
        error: "Falta configurar RESEND_API_KEY en las variables de entorno de Vercel.",
      });
    }

    const respuesta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: "EcoSat <onboarding@resend.dev>",
        to: [to || "anaperdomoavila19@gmail.com"],
        subject: subject || "EcoSat — Confirmación de Alertas y Notificaciones",
        text: `Se han actualizado las preferencias de alerta en la plataforma EcoSat:\n\n${resumenAlertas || ""}`,
      }),
    });

    const data = await respuesta.json();

    if (!respuesta.ok) {
      return res.status(respuesta.status).json({
        ok: false,
        error: data.message || "Error devuelto por Resend",
      });
    }

    return res.status(200).json({ ok: true, id: data.id });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : "Error interno al procesar la solicitud",
    });
  }
}