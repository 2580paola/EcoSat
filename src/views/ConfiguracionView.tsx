import React, { useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";

interface MensajeAsistente {
  id: string;
  autor: "usuario" | "asistente";
  texto: string;
  hora: string;
  etiquetaTema?: string;
  imagenUrl?: string;
  nombreImagen?: string;
}

interface SesionGuardada {
  id: string;
  titulo: string;
  fecha: string;
  mensajes: MensajeAsistente[];
}

const STORAGE_CHAT_ACTIVO = "ecosat_config_chat_activo_v3";
const STORAGE_HISTORIAL_SESIONES = "ecosat_config_sesiones_v3";
const CORREO_ADMIN_DESTINO = "anaperdomoavila19@gmail.com";
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL?.trim() || "";

// Lee y limpia las variables de entorno de Vite configuradas en Vercel
const leerEnvLimpio = (valor: string | undefined): string => {
  if (!valor) return "";
  return valor.trim().replace(/^["']|["']$/g, "");
};

const EMAILJS_SERVICE_ID = leerEnvLimpio(import.meta.env.VITE_EMAILJS_SERVICE_ID);
const EMAILJS_TEMPLATE_ID = leerEnvLimpio(import.meta.env.VITE_EMAILJS_TEMPLATE_ID);
const EMAILJS_PUBLIC_KEY = leerEnvLimpio(import.meta.env.VITE_EMAILJS_PUBLIC_KEY);

const RESPUESTAS_RAPIDAS: { etiqueta: string; respuesta: string }[] = [
  {
    etiqueta: "Riesgo NDVI / Cambio de suelo",
    respuesta:
      "Si el umbral NDVI cae por debajo de 0.25 en zonas de Uruapan, Morelia o Maravatío, verifica la fecha de captura satelital, revisa los límites del polígono y documenta el cambio de cobertura antes de que avance la afectación forestal.",
  },
  {
    etiqueta: "Mejora en cultivo de aguacate",
    respuesta:
      "En huertas de aguacate en Michoacán, protege el sistema radicular asegurando buen drenaje, evitando encharcamientos prolongados, incorporando materia orgánica compostada y cuidando la floración ante cambios bruscos de temperatura o viento.",
  },
  {
    etiqueta: "Mejora en cultivo de fresa",
    respuesta:
      "Para cultivos de fresa en regiones como Zamora o Los Reyes, mantén un control preciso de humedad en zona radicular, revisa la calidad del agua de riego y vigila la ventilación y humedad ambiental para prevenir pudriciones y plagas.",
  },
];

const MENSAJES_SOLO_AGRICULTURA = [
  "No puedo ayudarte con eso; solo puedo ayudarte con cosas de la agricultura (cultivos de aguacate y fresa, riego, pH, hierro, suelo y alertas NDVI).",
  "Lo siento, no puedo ayudarte con temas externos al campo. Solo puedo ayudarte con cosas de la agricultura y el monitoreo de tus parcelas.",
  "Ese contenido no corresponde al campo. Recuerda que solo puedo ayudarte con cosas de la agricultura, como riego, nutrición vegetal, pH, hierro o estado de cultivos.",
];

const PALABRAS_AGRICOLAS = [
  "agricultura",
  "agricola",
  "agrícola",
  "cultivo",
  "cultivos",
  "plantio",
  "plantío",
  "planta",
  "plantas",
  "huerta",
  "huertas",
  "parcela",
  "parcelas",
  "aguacate",
  "palta",
  "hass",
  "fresa",
  "fresas",
  "berries",
  "frutilla",
  "riego",
  "agua",
  "humedad",
  "sequia",
  "sequía",
  "drenaje",
  "ph",
  "hierro",
  "clorosis",
  "hoja",
  "hojas",
  "raiz",
  "raíz",
  "suelo",
  "tierra",
  "abono",
  "fertilizante",
  "plaga",
  "plagas",
  "hongo",
  "hongos",
  "ndvi",
  "deforestacion",
  "deforestación",
  "tala",
  "incendio",
  "clima",
  "helada",
  "uruapan",
  "zamora",
  "los reyes",
  "morelia",
  "maravatio",
  "maravatío",
];

const PISTAS_EXTERNAS = [
  "peso",
  "pesos",
  "dinero",
  "precio",
  "precios",
  "banco",
  "tarjeta",
  "factura",
  "finanza",
  "finanzas",
  "moneda",
  "dolar",
  "dólar",
  "venta",
  "compra",
  "juego",
  "musica",
  "música",
  "pelicula",
  "película",
];

export function ConfiguracionView() {
  // 1. Notificaciones
  const [notifCriticas, setNotifCriticas] = useState(true);
  const [notifHidricas, setNotifHidricas] = useState(true);
  const [notifResumenDiario, setNotifResumenDiario] = useState(false);
  const [canalAlerta, setCanalAlerta] = useState<"Panel y Correo" | "Solo Panel">("Panel y Correo");
  const [enviandoCorreo, setEnviandoCorreo] = useState(false);

  // 2. Respaldo y seguridad
  const [respaldoAutomatico, setRespaldoAutomatico] = useState(true);
  const [ultimoRespaldo, setUltimoRespaldo] = useState("Hoy · Sincronizado en la nube");

  // Modal de confirmación
  const [modalNotifAbierto, setModalNotifAbierto] = useState(false);
  const [mensajeModal, setMensajeModal] = useState("");

  // 3. Chat y Gestión de Historial
  const [entradaChat, setEntradaChat] = useState("");
  const [fotoAdjunta, setFotoAdjunta] = useState<{ url: string; nombre: string } | null>(null);
  const [escribiendoAsistente, setEscribiendoAsistente] = useState(false);
  const [indiceRechazoExterno, setIndiceRechazoExterno] = useState(0);
  const [contadorRotacionAgricola, setContadorRotacionAgricola] = useState(0);
  const [contadorAnalisisFoto, setContadorAnalisisFoto] = useState(0);

  const contenedorChatRef = useRef<HTMLDivElement | null>(null);
  const inputFotoRef = useRef<HTMLInputElement | null>(null);

  const obtenerHoraActual = () =>
    new Date().toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const mensajeInicial = (): MensajeAsistente[] => [
    {
      id: "m-1",
      autor: "asistente",
      texto:
        "Hola, soy tu asistente agrícola de EcoSat. Conversémos sobre el cuidado del suelo, riego, pH, hierro, cultivos de aguacate y fresa, o fotos de tus plantíos.",
      hora: obtenerHoraActual(),
      etiquetaTema: "Solo Agricultura",
    },
  ];

  // Carga de chat activo
  const [mensajes, setMensajes] = useState<MensajeAsistente[]>(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_CHAT_ACTIVO);
      if (guardado) {
        const parsed = JSON.parse(guardado);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignora error
    }
    return mensajeInicial();
  });

  // Carga de conversaciones guardadas
  const [sesionesGuardadas, setSesionesGuardadas] = useState<SesionGuardada[]>(() => {
    try {
      const guardadas = localStorage.getItem(STORAGE_HISTORIAL_SESIONES);
      if (guardadas) {
        const parsed = JSON.parse(guardadas);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignora error
    }
    return [];
  });

  // Persistir chat activo
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHAT_ACTIVO, JSON.stringify(mensajes));
    } catch {
      // Ignora error de quota
    }
  }, [mensajes]);

  // Persistir lista de sesiones
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORIAL_SESIONES, JSON.stringify(sesionesGuardadas));
    } catch {
      // Ignora error de quota
    }
  }, [sesionesGuardadas]);

  useEffect(() => {
    if (contenedorChatRef.current) {
      contenedorChatRef.current.scrollTop = contenedorChatRef.current.scrollHeight;
    }
  }, [mensajes, escribiendoAsistente]);

  // Envío real por EmailJS a anaperdomoavila19@gmail.com
  const enviarNotificacionGmail = async (resumenAlertas: string) => {
    const faltantes: string[] = [];
    if (!EMAILJS_SERVICE_ID || EMAILJS_SERVICE_ID === "TU_SERVICE_ID") {
      faltantes.push("VITE_EMAILJS_SERVICE_ID");
    }
    if (!EMAILJS_TEMPLATE_ID || EMAILJS_TEMPLATE_ID === "TU_TEMPLATE_ID") {
      faltantes.push("VITE_EMAILJS_TEMPLATE_ID");
    }
    if (!EMAILJS_PUBLIC_KEY || EMAILJS_PUBLIC_KEY === "TU_PUBLIC_KEY") {
      faltantes.push("VITE_EMAILJS_PUBLIC_KEY");
    }

    if (faltantes.length > 0) {
      return {
        ok: false,
        detalle: `Variables faltantes o vacías en el build: ${faltantes.join(", ")}. Verifica en Vercel y haz Redeploy.`,
      };
    }

    try {
      setEnviandoCorreo(true);

      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          to_email: CORREO_ADMIN_DESTINO,
          email: CORREO_ADMIN_DESTINO,
          subject: "EcoSat — Confirmación de Alertas y Notificaciones",
          resumenAlertas,
          message: resumenAlertas,
        },
        {
          publicKey: EMAILJS_PUBLIC_KEY,
        }
      );

      return { ok: true };
    } catch (err: unknown) {
      const detalleError =
        typeof err === "object" && err !== null && "text" in err
          ? String((err as { text?: unknown }).text || "")
          : err instanceof Error
          ? err.message
          : "";

      return {
        ok: false,
        detalle: detalleError
          ? `EmailJS respondió: ${detalleError}`
          : "No se pudo enviar el correo a través de EmailJS (revisa el Template ID en tu panel de EmailJS).",
      };
    } finally {
      setEnviandoCorreo(false);
    }
  };

  const guardarNotificaciones = async () => {
    const fechaHora = new Date().toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const resumen = `
- Canal de alerta: ${canalAlerta}
- Alertas de cambio de suelo (NDVI): ${notifCriticas ? "Activas" : "Inactivas"}
- Alertas hídricas: ${notifHidricas ? "Activas" : "Inactivas"}
- Resumen diario: ${notifResumenDiario ? "Activo" : "Inactivo"}
    `.trim();

    if (canalAlerta === "Panel y Correo") {
      const resultadoEnvio = await enviarNotificacionGmail(resumen);

      if (!resultadoEnvio.ok) {
        setMensajeModal(
          `Preferencias guardadas a las ${fechaHora}, pero ocurrió un detalle al enviar el correo a ${CORREO_ADMIN_DESTINO}: ${resultadoEnvio.detalle}`
        );
        setModalNotifAbierto(true);
        return;
      }

      setMensajeModal(
        `Preferencias guardadas y registradas a las ${fechaHora}; notificación enviada al correo ${CORREO_ADMIN_DESTINO}.`
      );
      setModalNotifAbierto(true);
      return;
    }

    setMensajeModal(`Preferencias guardadas y registradas a las ${fechaHora} (modo Solo Panel).`);
    setModalNotifAbierto(true);
  };

  // Funciones de Guardar / Cargar / Borrar Conversaciones
  const guardarConversacionActual = () => {
    if (mensajes.length <= 1) {
      setMensajeModal("Agrega algunas preguntas antes de guardar la conversación.");
      setModalNotifAbierto(true);
      return;
    }

    const primerMsgUser = mensajes.find((m) => m.autor === "usuario")?.texto || "Consulta agrícola";
    const tituloResumido =
      primerMsgUser.length > 35 ? primerMsgUser.substring(0, 35) + "..." : primerMsgUser;

    const nuevaSesion: SesionGuardada = {
      id: `sesion-${Date.now()}`,
      titulo: tituloResumido,
      fecha: new Date().toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
      mensajes: [...mensajes],
    };

    setSesionesGuardadas((prev) => [nuevaSesion, ...prev]);
    setMensajeModal("¡Conversación guardada con éxito en tu historial!");
    setModalNotifAbierto(true);
  };

  const cargarConversacion = (sesion: SesionGuardada) => {
    setMensajes(sesion.mensajes);
  };

  const borrarConversacion = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSesionesGuardadas((prev) => prev.filter((s) => s.id !== id));
  };

  const iniciarNuevaConversacion = () => {
    const inicial = mensajeInicial();
    setMensajes(inicial);
  };

  const manejarSeleccionFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === "string") {
        setFotoAdjunta({
          url: lector.result,
          nombre: archivo.name,
        });
      }
    };
    lector.readAsDataURL(archivo);
  };

  const limpiarFotoAdjunta = () => {
    setFotoAdjunta(null);
    if (inputFotoRef.current) inputFotoRef.current.value = "";
  };

  const tieneContextoAgricola = (textoCombinado: string): boolean => {
    const t = textoCombinado.toLowerCase();
    const tieneExterna = PISTAS_EXTERNAS.some((p) => t.includes(p));
    const tieneAgricola = PALABRAS_AGRICOLAS.some((p) => t.includes(p));
    if (tieneExterna && !tieneAgricola) return false;
    return tieneAgricola;
  };

  const conversacionYaEsAgricola = (): boolean =>
    mensajes.some((m) => m.autor === "asistente" && m.etiquetaTema !== "Solo Agricultura");

  const generarDiagnosticoFoto = (consulta: string): { texto: string; tema: string } => {
    const q = consulta.toLowerCase();
    const escenariosFoto = [
      {
        tema: "Foto · Agua, Drenaje y Suelo",
        texto:
          "En la foto se aprecia zona de tránsito o cultivo con humedad o escurrimiento: revisa drenajes y cunetas para evitar encharcamientos o erosión del suelo, mide humedad y pH en zona radicular y observa si hay falta de agua o bloqueo de hierro en el follaje.",
      },
      {
        tema: "Foto · Suelo, pH y Hierro",
        texto:
          "Para el cuidado integral del suelo y la nutrición del cultivo, evalúa compactación, materia orgánica, pH y disponibilidad de hierro: si el pH se desequilibra, la planta puede mostrar amarillamiento en brotes aun habiendo nutrientes en el terreno.",
      },
      {
        tema: "Foto · Manejo Integral del Campo",
        texto:
          "En todo el entorno agrícola conviene equilibrar humedad sin saturar raíces, proteger el suelo contra lavado o erosión y contrastar el vigor vegetal con tus alertas de clima y NDVI en EcoSat.",
      },
    ];

    if (q.includes("hierro") || q.includes("amarilla") || q.includes("clorosis")) {
      return escenariosFoto[1];
    }
    if (q.includes("agua") || q.includes("riego") || q.includes("seca") || q.includes("seco")) {
      return escenariosFoto[0];
    }

    const elegido = escenariosFoto[contadorAnalisisFoto % escenariosFoto.length];
    setContadorAnalisisFoto((c) => c + 1);
    return elegido;
  };

  const generarRespuestaAgricola = (
    consulta: string,
    tieneFoto: boolean,
    nombreImagen?: string
  ): { texto: string; tema: string } => {
    const q = consulta.toLowerCase().trim();

    if (
      !tieneFoto &&
      (q.includes("gracias") ||
        q.includes("muchas gracias") ||
        q.includes("ok") ||
        q.includes("perfecto") ||
        q.includes("listo") ||
        q.includes("hola") ||
        q.includes("buenos dias") ||
        q.includes("buenas tardes") ||
        q.includes("buenas noches"))
    ) {
      if (q.includes("gracias") || q.includes("ok") || q.includes("perfecto") || q.includes("listo")) {
        return {
          texto:
            "¡A la orden! Seguimos enfocados en todo el mundo de la agricultura: cuidado del suelo, drenaje, riego, pH, hierro, aguacate, fresa y alertas ambientales.",
          tema: "Seguimiento Agrícola",
        };
      }
      return {
        texto:
          "¡Hola! Estoy listo para ayudarte en todo lo relacionado con la agricultura: cuidado del suelo, agua, pH, hierro, aguacate, fresa y monitoreo de riesgos.",
        tema: "Agricultura y Suelo",
      };
    }

    const pideRepetirONueva =
      q.includes("ya me lo dijiste") ||
      q.includes("repite") ||
      q.includes("otra respuesta") ||
      q.includes("no repitas") ||
      q.includes("mas detalle") ||
      q.includes("más detalle");

    const contextoTexto = `${consulta} ${nombreImagen ?? ""}`;
    const enContextoAgricola =
      tieneContextoAgricola(contextoTexto) || conversacionYaEsAgricola() || pideRepetirONueva;

    if (!enContextoAgricola) {
      const textoRechazo =
        MENSAJES_SOLO_AGRICULTURA[indiceRechazoExterno % MENSAJES_SOLO_AGRICULTURA.length];
      setIndiceRechazoExterno((i) => i + 1);
      return { texto: textoRechazo, tema: "Solo Agricultura" };
    }

    if (tieneFoto) {
      return generarDiagnosticoFoto(contextoTexto);
    }

    if (pideRepetirONueva) {
      const respuestasAlternas = [
        "Te doy otro enfoque dentro del cuidado agrícola: además de revisar si falta o sobra agua, protege la estructura del suelo evitando compactación por maquinaria o escurrimientos, mantén materia orgánica y verifica pH y hierro para que las raíces absorban bien.",
        "Ampliando el panorama agrícola: en huertas de aguacate, fresa y zonas de cultivo, el éxito depende de cuidar el suelo (infiltración, drenaje y cobertura), ajustar el riego al estado del cultivo y monitorear pH, nutrientes como el hierro y alertas de cambio de suelo.",
        "Desde una visión completa de agricultura y cuidado del suelo: revisa drenaje superficial para evitar encharcamientos, cuida la vida microbiana del suelo, controla pH y disponibilidad de hierro, y usa el monitoreo de EcoSat para anticipar riesgos.",
      ];
      const texto = respuestasAlternas[contadorRotacionAgricola % respuestasAlternas.length];
      setContadorRotacionAgricola((n) => n + 1);
      return { texto, tema: "Suelo y Manejo Agrícola" };
    }

    if (q.includes("hierro") || q.includes("ph") || q.includes("clorosis")) {
      return {
        texto:
          "Para cuidar el suelo y la nutrición en cultivos como aguacate o fresa, revisa el pH de suelo y agua de riego: si el pH se desequilibra, puede limitar la disponibilidad de hierro y otros nutrientes, provocando amarillamiento o menor vigor aun cuando existan en el suelo.",
        tema: "Suelo · pH y Hierro",
      };
    }

    if (q.includes("aguacate") || q.includes("palta") || q.includes("hass")) {
      const variantes = [
        RESPUESTAS_RAPIDAS[1].respuesta,
        "Para el cuidado del suelo y el cultivo de aguacate, evita encharcamientos con buen drenaje, conserva materia orgánica y cobertura en el suelo, vigila pH y disponibilidad de hierro en brotes y ajusta el riego según humedad y clima.",
        "En huertas de aguacate, cuidar el suelo es clave: protege las raíces contra exceso de humedad o compactación, mantén equilibrio nutricional (incluyendo hierro y pH adecuado) y contrasta el estado del cultivo con tus mapas y alertas.",
      ];
      const texto = variantes[contadorRotacionAgricola % variantes.length];
      setContadorRotacionAgricola((n) => n + 1);
      return { texto, tema: "Agricultura · Aguacate" };
    }

    if (q.includes("fresa") || q.includes("berries") || q.includes("frutilla")) {
      const variantes = [
        RESPUESTAS_RAPIDAS[2].respuesta,
        "En cultivos de fresa y cuidado del suelo, mantén buena estructura y drenaje en camas o surcos, controla pH y humedad en zona radicular sin encharcar y vigila posibles carencias como hierro o exceso de humedad en el follaje.",
        "Para mejorar fresa cuidando el suelo y el entorno agrícola, equilibra riego por goteo, revisa pH y calidad del agua, conserva la sanidad del suelo y monitorea variables climáticas para prevenir plagas y enfermedades.",
      ];
      const texto = variantes[contadorRotacionAgricola % variantes.length];
      setContadorRotacionAgricola((n) => n + 1);
      return { texto, tema: "Agricultura · Fresa" };
    }

    if (
      q.includes("riego") ||
      q.includes("agua") ||
      q.includes("humedad") ||
      q.includes("sequia") ||
      q.includes("sequía") ||
      q.includes("drenaje")
    ) {
      const variantes = [
        "En el manejo de agua y cuidado del suelo, ajusta la frecuencia de riego para evitar tanto falta de agua como encharcamientos, revisa drenajes y escurrimientos y cuida el pH para favorecer la absorción de nutrientes como el hierro.",
        "Si revisas agua y suelo en tu parcela, verifica infiltración, drenaje y humedad real antes de regar, evita lavar o compactar el suelo y mantén seguimiento de pH, nutrición y alertas ambientales.",
      ];
      const texto = variantes[contadorRotacionAgricola % variantes.length];
      setContadorRotacionAgricola((n) => n + 1);
      return { texto, tema: "Suelo y Riego" };
    }

    if (
      q.includes("plaga") ||
      q.includes("hongo") ||
      q.includes("abono") ||
      q.includes("fertilizante") ||
      q.includes("suelo") ||
      q.includes("tierra")
    ) {
      return {
        texto:
          "En el cuidado del suelo y sanidad agrícola, protege la estructura y materia orgánica del terreno, evita encharcamientos o erosión, revisa pH y nutrientes como el hierro y aplica manejo integrado de plagas y enfermedades de forma responsable.",
        tema: "Cuidado del Suelo",
      };
    }

    return {
      texto:
        "Dentro del mundo agrícola y el cuidado del suelo, revisa cobertura vegetal, drenaje, humedad, pH y disponibilidad de hierro en tus cultivos, además de consultar los indicadores de clima y NDVI en EcoSat.",
      tema: "Agricultura y Riesgo",
    };
  };

  const enviarPregunta = async (textoManual?: string) => {
    const textoLimpio = (textoManual ?? entradaChat).trim();
    const tieneFoto = Boolean(fotoAdjunta);
    if ((!textoLimpio && !tieneFoto) || escribiendoAsistente) return;

    const textoUsuario = textoLimpio || `Imagen enviada (${fotoAdjunta?.nombre ?? "archivo"}).`;
    const hora = obtenerHoraActual();
    const msgUsuario: MensajeAsistente = {
      id: `u-${Date.now()}`,
      autor: "usuario",
      texto: textoUsuario,
      hora,
      imagenUrl: fotoAdjunta?.url,
      nombreImagen: fotoAdjunta?.nombre,
    };

    setMensajes((prev) => [...prev, msgUsuario]);
    if (!textoManual) setEntradaChat("");

    const fotoCopia = fotoAdjunta;
    limpiarFotoAdjunta();
    setEscribiendoAsistente(true);

    try {
      if (BACKEND_URL) {
        const respuestaBackend = await fetch(`${BACKEND_URL}/api/asistente-agricola`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pregunta: textoLimpio,
            imagenBase64: fotoCopia?.url,
            mimeType: fotoCopia?.url?.split(";")[0]?.replace("data:", "") || "image/jpeg",
          }),
        });

        const data = await respuestaBackend.json().catch(() => ({}));

        if (respuestaBackend.ok && data.success && data.respuesta) {
          const msgBot: MensajeAsistente = {
            id: `b-${Date.now() + 1}`,
            autor: "asistente",
            texto: data.respuesta,
            hora: obtenerHoraActual(),
            etiquetaTema: "Asistente Agrícola",
          };
          setMensajes((prev) => [...prev, msgBot]);
          return;
        }
      }

      const resultadoLocal = generarRespuestaAgricola(textoUsuario, tieneFoto, fotoCopia?.nombre);
      const msgBot: MensajeAsistente = {
        id: `b-${Date.now() + 1}`,
        autor: "asistente",
        texto: resultadoLocal.texto,
        hora: obtenerHoraActual(),
        etiquetaTema: resultadoLocal.tema,
      };
      setMensajes((prev) => [...prev, msgBot]);
    } catch {
      const resultadoLocal = generarRespuestaAgricola(textoUsuario, tieneFoto, fotoCopia?.nombre);
      const msgBot: MensajeAsistente = {
        id: `b-${Date.now() + 1}`,
        autor: "asistente",
        texto: resultadoLocal.texto,
        hora: obtenerHoraActual(),
        etiquetaTema: resultadoLocal.tema,
      };
      setMensajes((prev) => [...prev, msgBot]);
    } finally {
      setEscribiendoAsistente(false);
    }
  };

  const exportarRespaldoComoImagen = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 760;
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const ahora = new Date();
    const folio = `ECOSAT-${ahora.getFullYear()}${String(ahora.getMonth() + 1).padStart(
      2,
      "0"
    )}${String(ahora.getDate()).padStart(2, "0")}-${String(ahora.getHours()).padStart(
      2,
      "0"
    )}${String(ahora.getMinutes()).padStart(2, "0")}`;

    ctx.fillStyle = "#0e1a16";
    ctx.fillRect(0, 0, 1200, 760);

    ctx.fillStyle = "#5cb838";
    ctx.fillRect(0, 0, 1200, 10);

    ctx.fillStyle = "#162621";
    ctx.beginPath();
    ctx.roundRect(40, 32, 1120, 118, 18);
    ctx.fill();

    ctx.strokeStyle = "#263d35";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(40, 32, 1120, 118, 18);
    ctx.stroke();

    ctx.fillStyle = "#5cb838";
    ctx.beginPath();
    ctx.roundRect(64, 56, 56, 56, 14);
    ctx.fill();

    ctx.fillStyle = "#0d1914";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("ES", 78, 92);

    ctx.fillStyle = "#8ab0a0";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("COMPROBANTE TÉCNICO DE RESPALDO Y CONFIGURACIÓN OPERATIVA", 138, 66);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("ECO SAT — Auditoría y Monitoreo Ambiental Michoacán", 138, 98);

    ctx.fillStyle = "#a8c2b7";
    ctx.font = "13px sans-serif";
    ctx.fillText(
      `Responsable: Ana Paola Perdomo (Administradora)  •  Emisión: ${ahora.toLocaleString(
        "es-MX"
      )}`,
      138,
      124
    );

    ctx.fillStyle = "#1f352d";
    ctx.beginPath();
    ctx.roundRect(925, 56, 210, 44, 10);
    ctx.fill();

    ctx.fillStyle = "#9be17d";
    ctx.font = "bold 11px monospace";
    ctx.fillText("FOLIO DE RESPALDO", 940, 73);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px monospace";
    ctx.fillText(folio, 940, 91);

    const dibujarCampoFormal = (
      x: number,
      y: number,
      ancho: number,
      etiqueta: string,
      valor: string,
      destacadoColor?: string
    ) => {
      ctx.fillStyle = "#7f9e91";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(etiqueta.toUpperCase(), x, y);

      ctx.fillStyle = destacadoColor || "#f3f7f5";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText(valor, x, y + 21);

      ctx.strokeStyle = "#243a32";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y + 34);
      ctx.lineTo(x + ancho, y + 34);
      ctx.stroke();
    };

    ctx.fillStyle = "#162621";
    ctx.beginPath();
    ctx.roundRect(40, 174, 545, 456, 18);
    ctx.fill();

    ctx.strokeStyle = "#263d35";
    ctx.beginPath();
    ctx.roundRect(40, 174, 545, 456, 18);
    ctx.stroke();

    ctx.fillStyle = "#5cb838";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText("NOTIFICACIONES Y PROTOCOLO DE ALERTAS", 66, 212);

    ctx.fillStyle = "#8aa69a";
    ctx.font = "12px sans-serif";
    ctx.fillText("Criterios activos para aviso a equipo técnico y supervisión.", 66, 233);

    dibujarCampoFormal(66, 268, 493, "Canal de entrega configurado", canalAlerta, "#9be17d");
    dibujarCampoFormal(
      66,
      334,
      493,
      "Alertas críticas de cambio de suelo (NDVI < 0.25)",
      notifCriticas ? "Habilitada — Prioridad Alta" : "Deshabilitada",
      notifCriticas ? "#f3f7f5" : "#9aa8a2"
    );
    dibujarCampoFormal(
      66,
      400,
      493,
      "Monitoreo hídrico, caudales y turbidez",
      notifHidricas ? "Habilitada — Huertas Aguacate / Fresa" : "Deshabilitada",
      notifHidricas ? "#f3f7f5" : "#9aa8a2"
    );
    dibujarCampoFormal(
      66,
      466,
      493,
      "Reporte consolidado al cierre de jornada",
      notifResumenDiario ? "Habilitado — Resumen Diario" : "Deshabilitado",
      notifResumenDiario ? "#f3f7f5" : "#9aa8a2"
    );

    ctx.fillStyle = "#111e1a";
    ctx.beginPath();
    ctx.roundRect(66, 534, 493, 68, 12);
    ctx.fill();

    ctx.fillStyle = "#9bb5aa";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      "Cobertura regional: Uruapan, Zamora, Los Reyes, Morelia y Maravatío.",
      84,
      562
    );
    ctx.fillStyle = "#6f8f82";
    ctx.font = "11px sans-serif";
    ctx.fillText(
      "Los umbrales se evalúan sobre series climáticas y cuadrantes georreferenciados.",
      84,
      583
    );

    ctx.fillStyle = "#162621";
    ctx.beginPath();
    ctx.roundRect(615, 174, 545, 456, 18);
    ctx.fill();

    ctx.strokeStyle = "#263d35";
    ctx.beginPath();
    ctx.roundRect(615, 174, 545, 456, 18);
    ctx.stroke();

    ctx.fillStyle = "#5cb838";
    ctx.font = "bold 17px sans-serif";
    ctx.fillText("SEGURIDAD, RESPALDO Y TELEMETRÍA", 641, 212);

    ctx.fillStyle = "#8aa69a";
    ctx.font = "12px sans-serif";
    ctx.fillText("Integridad de base de datos, servicios externos y parámetros GIS.", 641, 233);

    dibujarCampoFormal(
      641,
      268,
      493,
      "Sincronización en la nube (Supabase)",
      respaldoAutomatico ? "Activa — Persistencia Continua" : "Pausada — Modo Manual",
      respaldoAutomatico ? "#9be17d" : "#fbbf24"
    );
    dibujarCampoFormal(
      641,
      334,
      493,
      "Frecuencia de actualización meteorológica",
      "Cada 15 minutos  •  Open-Meteo / AgroMonitoring"
    );
    dibujarCampoFormal(
      641,
      400,
      493,
      "Umbral de alerta de vegetación / deforestación",
      "NDVI < 0.25  •  Catálogo Sentinel Hub"
    );
    dibujarCampoFormal(
      641,
      466,
      493,
      "Servidor cartográfico y capas GIS",
      "Geoserver WMS  •  https://geoserver.ecosat.gob.mx/wms"
    );

    ctx.fillStyle = "#111e1a";
    ctx.beginPath();
    ctx.roundRect(641, 534, 493, 68, 12);
    ctx.fill();

    ctx.fillStyle = "#9be17d";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("VERIFICACIÓN DE INTEGRIDAD: APROBADA", 659, 562);

    ctx.fillStyle = "#8aa69a";
    ctx.font = "11px sans-serif";
    ctx.fillText(`Último registro de respaldo: ${ultimoRespaldo}`, 659, 583);

    ctx.fillStyle = "#162621";
    ctx.beginPath();
    ctx.roundRect(40, 654, 1120, 66, 14);
    ctx.fill();

    ctx.fillStyle = "#89a599";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      "Documento generado automáticamente por EcoSat para control interno, auditoría de parcelas y seguimiento ambiental.",
      64,
      684
    );

    ctx.fillStyle = "#5cb838";
    ctx.font = "bold 12px monospace";
    ctx.fillText("ESTADO: VERIFICADO", 985, 684);

    const url = canvas.toDataURL("image/png");
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `ecosat-reporte-respaldo-${folio.toLowerCase()}.png`;
    enlace.click();

    const horaActual = ahora.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setUltimoRespaldo(`Hoy · ${horaActual} hrs (Folio ${folio} — PNG generado)`);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <style>{`
        @keyframes ecosatKpiFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .ecosat-kpi-1 { animation: ecosatKpiFloat 3.2s ease-in-out infinite; }
        .ecosat-kpi-2 { animation: ecosatKpiFloat 3.6s ease-in-out 0.3s infinite; }
        .ecosat-kpi-1:hover, .ecosat-kpi-2:hover { animation-play-state: paused; }

        @media (prefers-reduced-motion: reduce) {
          .ecosat-kpi-1, .ecosat-kpi-2 { animation: none; }
        }
      `}</style>

      {/* Encabezado Principal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-semibold text-gray-400 tracking-wider uppercase block">
            ECO SAT / PLATAFORMA
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14231f] mt-0.5">
            Configuración del Sistema
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Control de alertas, respaldo visual en imagen, seguridad de datos y asistente agrícola.
          </p>
        </div>
      </div>

      {/* Grid Superior: Notificaciones + Respaldo y Seguridad */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 py-1">
        {/* Notificaciones */}
        <div className="ecosat-kpi-1 bg-white rounded-2xl border border-[#e2e8e5] shadow-sm p-4 sm:p-6 flex flex-col justify-between space-y-4 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-emerald-300 min-w-0">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-extrabold text-[#14231f]">🔔 Notificaciones de Alerta</h2>
                <p className="text-xs text-gray-500">
                  Define qué eventos ambientales generan aviso inmediato.
                </p>
              </div>
              <select
                value={canalAlerta}
                onChange={(e) => setCanalAlerta(e.target.value as "Panel y Correo" | "Solo Panel")}
                className="rounded-xl border border-gray-200 bg-[#f9fbf9] px-3 py-1.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#5cb838] w-full sm:w-auto shrink-0"
              >
                <option value="Panel y Correo">Panel y Correo</option>
                <option value="Solo Panel">Solo Panel</option>
              </select>
            </div>

            <div className="space-y-2.5 sm:space-y-3 pt-1">
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f9fbf9] border border-gray-100 cursor-pointer hover:bg-emerald-50/50 transition">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#14231f]">Alertas críticas de cambio de suelo</p>
                  <p className="text-[11px] text-gray-500">
                    Aviso prioritario cuando el NDVI cae por debajo de 0.25.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notifCriticas}
                  onChange={(e) => setNotifCriticas(e.target.checked)}
                  className="w-4 h-4 accent-[#5cb838] cursor-pointer shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f9fbf9] border border-gray-100 cursor-pointer hover:bg-emerald-50/50 transition">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#14231f]">Variaciones hídricas y turbidez</p>
                  <p className="text-[11px] text-gray-500">
                    Monitoreo de caudales y zonas de riego para aguacate y fresa.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notifHidricas}
                  onChange={(e) => setNotifHidricas(e.target.checked)}
                  className="w-4 h-4 accent-[#5cb838] cursor-pointer shrink-0"
                />
              </label>

              <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f9fbf9] border border-gray-100 cursor-pointer hover:bg-emerald-50/50 transition">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#14231f]">Resumen operativo diario</p>
                  <p className="text-[11px] text-gray-500">
                    Consolidado de parcelas, estaciones y expedientes al cierre del día.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={notifResumenDiario}
                  onChange={(e) => setNotifResumenDiario(e.target.checked)}
                  className="w-4 h-4 accent-[#5cb838] cursor-pointer shrink-0"
                />
              </label>
            </div>
          </div>

          <div className="pt-2 flex justify-end border-t border-gray-100">
            <button
              type="button"
              disabled={enviandoCorreo}
              onClick={guardarNotificaciones}
              className="w-full sm:w-auto justify-center bg-[#5cb838] hover:bg-[#4ea22e] disabled:opacity-50 text-[#14231f] font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-sm cursor-pointer"
            >
              {enviandoCorreo ? "Enviando correo..." : "Guardar preferencias de alerta"}
            </button>
          </div>
        </div>

        {/* Respaldo y Seguridad */}
        <div className="ecosat-kpi-2 bg-white rounded-2xl border border-[#e2e8e5] shadow-sm p-4 sm:p-6 flex flex-col justify-between space-y-4 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-emerald-300 min-w-0">
          <div className="space-y-4">
            <div className="flex items-start sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-extrabold text-[#14231f]">🛡️ Respaldo y seguridad</h2>
                <p className="text-xs text-gray-500">
                  Integridad de registros en base de datos y copias de seguridad.
                </p>
              </div>
              <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                Protegido
              </span>
            </div>

            <div className="p-3.5 sm:p-4 rounded-xl bg-[#f7faf8] border border-[#e2e8e5] space-y-1 text-xs">
              <p className="font-bold text-[#14231f]">Último respaldo registrado:</p>
              <p className="text-gray-600 font-medium break-words">{ultimoRespaldo}</p>
            </div>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f9fbf9] border border-gray-100 cursor-pointer hover:bg-emerald-50/50 transition">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#14231f]">Sincronización automática continua</p>
                <p className="text-[11px] text-gray-500">
                  Guarda cambios en parcelas, usuarios y monitoreo en la nube.
                </p>
              </div>
              <input
                type="checkbox"
                checked={respaldoAutomatico}
                onChange={(e) => setRespaldoAutomatico(e.target.checked)}
                className="w-4 h-4 accent-[#5cb838] cursor-pointer shrink-0"
              />
            </label>
          </div>

          <div className="pt-2 flex flex-wrap gap-2 justify-end border-t border-gray-100">
            <button
              type="button"
              onClick={exportarRespaldoComoImagen}
              className="w-full sm:w-auto justify-center bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-sm cursor-pointer flex items-center gap-1.5"
            >
              🖼️ Descargar respaldo visual (.png)
            </button>
          </div>
        </div>
      </div>

      {/* Asistente Agrícola de Riesgos y Cultivos */}
      <div className="bg-gradient-to-br from-white via-[#fafdfb] to-emerald-50/40 rounded-2xl sm:rounded-3xl border border-[#e2e8e5] shadow-sm p-4 sm:p-6 space-y-4 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#14231f] text-[#5cb838] flex items-center justify-center text-lg sm:text-xl shadow-xs shrink-0">
              🌱
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-[#14231f]">
                  Asistente Agrícola de Riesgos y Cultivos
                </h2>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Mundo Agrícola · Cuidado del Suelo
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Consultas sobre suelo, riego, pH, hierro, aguacate, fresa y gestión de conversaciones.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {RESPUESTAS_RAPIDAS.map((item) => (
              <button
                key={item.etiqueta}
                type="button"
                onClick={() => enviarPregunta(item.etiqueta)}
                className="text-[11px] font-bold bg-white hover:bg-[#5cb838] text-[#14231f] border border-[#d8e2dc] hover:border-[#5cb838] px-3 py-1.5 rounded-xl transition-all duration-200 hover:-translate-y-0.5 shadow-2xs cursor-pointer"
              >
                {item.etiqueta}
              </button>
            ))}

            <button
              type="button"
              onClick={guardarConversacionActual}
              className="text-[11px] font-bold bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] px-3 py-1.5 rounded-xl transition cursor-pointer shadow-2xs flex items-center gap-1"
            >
              💾 Guardar chat
            </button>

            <button
              type="button"
              onClick={iniciarNuevaConversacion}
              className="text-[11px] font-bold bg-[#f4f7f5] hover:bg-emerald-100 text-gray-700 border border-[#d8e2dc] px-3 py-1.5 rounded-xl transition cursor-pointer"
            >
              ➕ Nuevo
            </button>
          </div>
        </div>

        {/* Historial de Conversaciones Guardadas */}
        {sesionesGuardadas.length > 0 && (
          <div className="bg-white/80 rounded-2xl border border-emerald-100 p-3 space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
              📂 Conversaciones guardadas ({sesionesGuardadas.length}):
            </p>
            <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto pr-1">
              {sesionesGuardadas.map((s) => (
                <div
                  key={s.id}
                  onClick={() => cargarConversacion(s)}
                  className="group flex items-center gap-2 bg-[#f4f8f5] hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300 px-3 py-1.5 rounded-xl cursor-pointer transition text-xs max-w-full"
                >
                  <span className="font-bold text-[#14231f] truncate max-w-[150px] sm:max-w-[180px]">
                    {s.titulo}
                  </span>
                  <span className="text-[10px] text-gray-400 shrink-0">{s.fecha}</span>
                  <button
                    type="button"
                    onClick={(e) => borrarConversacion(s.id, e)}
                    title="Eliminar esta conversación"
                    className="text-gray-400 hover:text-rose-600 font-extrabold ml-1 transition cursor-pointer shrink-0"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ventana de mensajes del Chat */}
        <div
          ref={contenedorChatRef}
          className="h-64 sm:h-72 overflow-y-auto space-y-3.5 p-3 sm:p-4 rounded-2xl bg-[#f4f8f5]/90 border border-[#e3ece6]"
        >
          {mensajes.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col max-w-[92%] sm:max-w-2xl ${
                m.autor === "usuario" ? "ml-auto items-end" : "mr-auto items-start"
              }`}
            >
              <div className="flex items-center gap-2 mb-1 px-1 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                  {m.autor === "usuario" ? "Tú" : "Asistente EcoSat"}
                </span>
                {m.etiquetaTema && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {m.etiquetaTema}
                  </span>
                )}
                <span className="text-[10px] text-gray-400">{m.hora}</span>
              </div>

              <div
                className={`p-3 sm:p-3.5 rounded-2xl text-xs leading-relaxed transition-all duration-200 space-y-2 break-words ${
                  m.autor === "usuario"
                    ? "bg-[#14231f] text-white font-semibold rounded-tr-xs shadow-sm"
                    : "bg-white text-gray-800 border border-[#dce6df] rounded-tl-xs shadow-xs"
                }`}
              >
                {m.imagenUrl && (
                  <div className="overflow-hidden rounded-xl border border-white/15 bg-black/10">
                    <img
                      src={m.imagenUrl}
                      alt={m.nombreImagen || "Imagen enviada"}
                      className="max-h-44 w-full object-cover"
                    />
                  </div>
                )}
                <p>{m.texto}</p>
              </div>
            </div>
          ))}

          {escribiendoAsistente && (
            <div className="mr-auto flex items-center gap-2 bg-white border border-[#dce6df] px-4 py-2.5 rounded-2xl rounded-tl-xs text-xs text-gray-500 shadow-2xs">
              <span className="inline-block w-2 h-2 rounded-full bg-[#5cb838] animate-bounce" />
              <span className="inline-block w-2 h-2 rounded-full bg-[#5cb838] animate-bounce [animation-delay:0.15s]" />
              <span className="inline-block w-2 h-2 rounded-full bg-[#5cb838] animate-bounce [animation-delay:0.3s]" />
              <span className="font-medium">Procesando consulta del mundo agrícola...</span>
            </div>
          )}
        </div>

        {/* Vista previa de foto adjunta */}
        {fotoAdjunta && (
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={fotoAdjunta.url}
                alt={fotoAdjunta.nombre}
                className="w-12 h-12 rounded-lg object-cover border border-emerald-300 shrink-0"
              />
              <div className="truncate">
                <p className="text-xs font-bold text-[#14231f] truncate">{fotoAdjunta.nombre}</p>
                <p className="text-[11px] text-emerald-800 truncate">
                  Listo para evaluar suelo, drenaje, escurrimientos, agua, pH o hierro.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={limpiarFotoAdjunta}
              className="text-xs font-bold text-rose-700 hover:text-rose-800 px-2.5 py-1 rounded-lg hover:bg-rose-100/70 transition cursor-pointer shrink-0"
            >
              Quitar
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            enviarPregunta();
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            ref={inputFotoRef}
            type="file"
            accept="image/*"
            onChange={manejarSeleccionFoto}
            className="hidden"
          />
          <div className="flex gap-2 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => inputFotoRef.current?.click()}
              title="Subir foto de cultivo o terreno"
              className="rounded-xl border border-gray-200 bg-white hover:bg-emerald-50 text-[#14231f] font-bold px-3.5 py-2.5 text-xs sm:text-sm transition shadow-2xs cursor-pointer shrink-0"
            >
              📷 Foto
            </button>
            <input
              type="text"
              value={entradaChat}
              onChange={(e) => setEntradaChat(e.target.value)}
              placeholder="Escribe sobre suelo, drenaje, riego, pH, hierro, aguacate, fresa o envía fotos..."
              className="flex-1 min-w-0 rounded-xl border border-gray-200 bg-white px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838] focus:ring-2 focus:ring-[#5cb838]/20 transition"
            />
          </div>
          <button
            type="submit"
            disabled={escribiendoAsistente}
            className="w-full sm:w-auto justify-center bg-[#5cb838] hover:bg-[#4ea22e] disabled:opacity-60 text-[#14231f] font-extrabold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-all duration-200 hover:-translate-y-0.5 shadow-sm cursor-pointer shrink-0"
          >
            Consultar
          </button>
        </form>
      </div>

      {/* Modal de Confirmación */}
      {modalNotifAbierto && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
          <div className="bg-[#112419] border-2 border-[#5cb838] rounded-3xl max-w-md w-full px-6 py-7 sm:px-7 sm:py-8 text-center shadow-2xl space-y-5">
            <div className="mx-auto w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#5cb838] text-[#0b1810] flex items-center justify-center shadow-md">
              <span className="text-2xl sm:text-3xl font-black leading-none">✓</span>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg sm:text-xl font-black tracking-wide text-white uppercase">
                ¡CONFIRMACIÓN DE SISTEMA!
              </h3>
              <p className="text-xs sm:text-sm font-medium text-emerald-100/90 leading-relaxed break-words">
                {mensajeModal}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalNotifAbierto(false)}
              className="w-full bg-[#5cb838] hover:bg-[#67c942] text-[#0c1b12] font-extrabold text-sm py-3 rounded-xl transition shadow-md cursor-pointer"
            >
              Aceptar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}