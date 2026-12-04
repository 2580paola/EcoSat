import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Resend } from "resend";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const resendApiKey = process.env.RESEND_API_KEY;
if (!resendApiKey) {
  console.warn("Advertencia: RESEND_API_KEY no está configurada en el entorno.");
}
const resend = new Resend(resendApiKey);

// Correo registrado en Sandbox de Resend
const CORREO_ADMIN = process.env.CORREO_ADMIN || "anaperdomoavila19@gmail.com";

app.get("/", (_req, res) => {
  res.send("Servidor EcoSat activo");
});

app.post("/api/enviar-notificacion", async (req, res) => {
  const { destinatario, asunto, mensaje } = req.body;

  if (!destinatario || !asunto || !mensaje) {
    return res.status(400).json({
      success: false,
      error: "Faltan destinatario, asunto o mensaje.",
    });
  }

  const correoSolicitante = String(destinatario).trim().toLowerCase();

  try {
    const { data, error } = await resend.emails.send({
      from: "EcoSat Alertas <onboarding@resend.dev>",
      to: [CORREO_ADMIN],
      subject: `[EcoSat -> ${correoSolicitante}] ${asunto}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #14231f;">
          <h2 style="margin-top: 0; color: #2f7a1e;">EcoSat — Notificación de Sistema</h2>
          <p><b>Notificación destinada a:</b> ${correoSolicitante}</p>
          <hr style="border: 0; border-top: 1px solid #ccc;"/>
          <div style="line-height: 1.6;">${mensaje}</div>
        </div>
      `,
    });

    if (error) {
      return res.status(400).json({ success: false, error: error.message });
    }

    console.log(`Notificación procesada para ${correoSolicitante}`);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "Error interno al enviar correo",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor EcoSat Resend activo en http://localhost:${PORT}`);
});