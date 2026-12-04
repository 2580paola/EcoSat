import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// 1. Configuración de Gmail / Nodemailer
const CORREO_ANA = "anaperdomoavila19@gmail.com";
const gmailUser = process.env.GMAIL_USER?.trim() || CORREO_ANA;
const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "") || "";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: gmailUser,
    pass: gmailPass,
  },
});

// 2. Inicialización de Gemini API
const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";
const ai = new GoogleGenAI({ apiKey: geminiApiKey });

app.get("/", (_req, res) => {
  res.send("Servidor EcoSat activo con Gmail y Gemini AI");
});

// Ruta para Notificaciones por Correo
app.post("/api/enviar-notificacion", async (req, res) => {
  const { destinatario, asunto, mensaje } = req.body ?? {};

  if (!asunto || !mensaje) {
    return res.status(400).json({
      success: false,
      error: "Faltan asunto o mensaje.",
    });
  }

  try {
    const info = await transporter.sendMail({
      from: `"EcoSat Alertas" <${gmailUser}>`,
      to: destinatario || CORREO_ANA,
      subject: asunto,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #14231f;">
          <h2 style="margin-top: 0; color: #2f7a1e;">EcoSat — Notificación de Sistema</h2>
          <p><b>Destinatario:</b> ${destinatario || CORREO_ANA}</p>
          <hr style="border: 0; border-top: 1px solid #ccc;"/>
          <div style="line-height: 1.6;">${mensaje}</div>
        </div>
      `,
    });

    console.log(`Correo enviado correctamente a ${destinatario || CORREO_ANA}`);
    return res.status(200).json({ success: true, messageId: info.messageId });
  } catch (err) {
    console.error("Error enviando con Gmail:", err);
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "Error interno al enviar correo",
    });
  }
});

// Ruta para el Asistente Agrícola con Gemini API
app.post("/api/asistente-agricola", async (req, res) => {
  const { pregunta, imagenBase64, mimeType } = req.body ?? {};

  if (!pregunta && !imagenBase64) {
    return res.status(400).json({
      success: false,
      error: "Debes enviar al menos una pregunta o una imagen.",
    });
  }

  if (!geminiApiKey) {
    return res.status(500).json({
      success: false,
      error: "Falta configurar GEMINI_API_KEY en el archivo src/lib/.env.",
    });
  }

  try {
    const contents = [];

    if (imagenBase64) {
      const base64Limpio = imagenBase64.includes(",")
        ? imagenBase64.split(",")[1]
        : imagenBase64;
      contents.push({
        inlineData: {
          data: base64Limpio,
          mimeType: mimeType || "image/jpeg",
        },
      });
    }

    contents.push(
      pregunta ||
        "Analiza el estado agrícola y de suelo mostrado en la imagen."
    );

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction:
          "Eres el asistente agrícola oficial de EcoSat Michoacán (Uruapan, Zamora, Los Reyes, Morelia y Maravatío). Tu especialidad exclusiva es el cuidado del suelo, drenaje, riego, pH, hierro, cultivos de aguacate y fresa, e indicadores NDVI. Si el usuario realiza una consulta no relacionada con la agricultura, indícale amablemente que únicamente puedes resolver dudas sobre el sector agrícola.",
      },
    });

    return res.status(200).json({
      success: true,
      respuesta: response.text || "No se pudo generar una respuesta agrícola.",
    });
  } catch (err) {
    console.error("Error consultando Gemini API:", err);
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "Error interno al procesar con Gemini",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor EcoSat activo en http://localhost:${PORT}`);
});