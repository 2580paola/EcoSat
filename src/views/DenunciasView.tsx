export function DenunciasView() {
  // Definición de los 4 apartados principales con sus enlaces oficiales
  const apartadosOficiales = [
    {
      titulo: "Emergencias Generales (911)",
      descripcion:
        "Línea única de atención a emergencias para reportar incendios, accidentes o delitos ambientales en curso.",
      icono: "🚨",
      badge: "Disponible 24/7",
      badgeStyle: "bg-rose-50 text-rose-700 border-rose-200",
      topBar: "from-rose-500 via-pink-500 to-rose-400",
      iconBg: "from-rose-100 to-rose-50 border-rose-200/80",
      cardGlow: "hover:border-rose-300 to-rose-50/40",
      btnStyle:
        "bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-700 hover:to-rose-600 text-white",
      url: "https://www.gob.mx/911",
      animationClass: "ecosat-denuncia-card-1",
    },
    {
      titulo: "Incendios Forestales (CONAFOR)",
      descripcion:
        "Reporte y monitoreo oficial de conflagraciones, quemas agropecuarias descontroladas y protección de bosques.",
      icono: "🔥",
      badge: "Protección Forestal",
      badgeStyle: "bg-amber-50 text-amber-800 border-amber-200",
      topBar: "from-amber-500 via-orange-500 to-yellow-400",
      iconBg: "from-amber-100 to-amber-50 border-amber-200/80",
      cardGlow: "hover:border-amber-300 to-amber-50/40",
      btnStyle:
        "bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white",
      url: "https://www.gob.mx/conafor",
      animationClass: "ecosat-denuncia-card-2",
    },
    {
      titulo: "Denuncias Ambientales (PROFEPA)",
      descripcion:
        "Portal federal para reportar tala ilegal clandestina, afectación a la vida silvestre y cambio de uso de suelo.",
      icono: "🪓",
      badge: "Inspección y Vigilancia",
      badgeStyle: "bg-emerald-50 text-emerald-800 border-emerald-200",
      topBar: "from-[#1f4e34] via-[#4ea22e] to-[#5cb838]",
      iconBg: "from-emerald-100 to-emerald-50 border-emerald-200/80",
      cardGlow: "hover:border-emerald-300 to-emerald-50/40",
      btnStyle:
        "bg-gradient-to-r from-[#2f855a] to-[#5cb838] hover:from-[#276749] hover:to-[#4ea22e] text-white",
      url: "https://www.profepa.gob.mx/",
      animationClass: "ecosat-denuncia-card-3",
    },
    {
      titulo: "Protección Civil Michoacán",
      descripcion:
        "Centro estatal de alertamiento temprano, contingencias climáticas, sequías e inundaciones en la región.",
      icono: "🛡️",
      badge: "Atención Estatal",
      badgeStyle: "bg-sky-50 text-sky-800 border-sky-200",
      topBar: "from-sky-600 via-blue-500 to-cyan-400",
      iconBg: "from-sky-100 to-sky-50 border-sky-200/80",
      cardGlow: "hover:border-sky-300 to-sky-50/40",
      btnStyle:
        "bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 text-white",
      url: "https://michoacan.gob.mx/",
      animationClass: "ecosat-denuncia-card-4",
    },
  ];

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes ecosatDenunciaFloatExagerado {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          25% {
            transform: translateY(-10px) rotate(0.7deg);
          }
          50% {
            transform: translateY(-14px) rotate(0deg);
          }
          75% {
            transform: translateY(-8px) rotate(-0.7deg);
          }
        }

        .ecosat-denuncia-card-1 {
          animation: ecosatDenunciaFloatExagerado 3.4s ease-in-out infinite;
        }
        .ecosat-denuncia-card-2 {
          animation: ecosatDenunciaFloatExagerado 3.8s ease-in-out 0.45s infinite;
        }
        .ecosat-denuncia-card-3 {
          animation: ecosatDenunciaFloatExagerado 3.6s ease-in-out 0.9s infinite;
        }
        .ecosat-denuncia-card-4 {
          animation: ecosatDenunciaFloatExagerado 4.1s ease-in-out 1.35s infinite;
        }

        .ecosat-denuncia-card-1:hover,
        .ecosat-denuncia-card-2:hover,
        .ecosat-denuncia-card-3:hover,
        .ecosat-denuncia-card-4:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Encabezado */}
      <div>
        <span className="text-xs font-semibold text-gray-400 tracking-wider">
          ECO SAT / ENLACES INSTITUCIONALES
        </span>
        <h1 className="text-3xl font-bold text-[#14231f] mt-0.5">
          Apartados de emergencia y reporte oficial
        </h1>
        <p className="text-sm text-gray-500">
          Acceso directo a plataformas gubernamentales y líneas de atención prioritaria.
        </p>
      </div>

      {/* Cuadrícula de 4 Tarjetas Interactivas con Animación Exagerada */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
        {apartadosOficiales.map((item) => (
          <div
            key={item.titulo}
            className={`${item.animationClass} relative overflow-hidden bg-gradient-to-br from-white via-white ${item.cardGlow} rounded-3xl border border-[#e2e8e5] p-6 shadow-md transition-all duration-300 ease-out hover:-translate-y-4 hover:scale-[1.03] hover:rotate-[0.8deg] hover:shadow-2xl active:scale-[0.98] flex flex-col justify-between group cursor-pointer`}
          >
            {/* Barra superior acentuada */}
            <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${item.topBar}`} />

            <div>
              <div className="flex items-center justify-between mb-4 pt-1">
                <span
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.iconBg} border flex items-center justify-center text-3xl shadow-sm transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md`}
                >
                  {item.icono}
                </span>
                <span
                  className={`text-xs font-extrabold px-3.5 py-1.5 rounded-full border shadow-2xs ${item.badgeStyle}`}
                >
                  {item.badge}
                </span>
              </div>

              <h3 className="text-xl font-extrabold tracking-tight text-[#14231f] group-hover:text-[#5cb838] transition-colors transition-transform duration-300 group-hover:translate-x-1">
                {item.titulo}
              </h3>
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                {item.descripcion}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-400 font-medium">
                Sitio externo verificado
              </span>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-bold px-4 py-2.5 rounded-xl text-xs transition-all duration-300 shadow-sm flex items-center gap-1.5 group-hover:scale-105 group-hover:shadow-md ${item.btnStyle}`}
              >
                <span>Ir al portal oficial</span>
                <span className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Nota informativa inferior */}
      <div className="bg-[#f4f7f5] border border-[#d8e2dc] p-4 rounded-2xl text-xs text-gray-500 flex items-center gap-3">
        <span className="text-xl">ℹ️</span>
        <p>Los enlaces abren de forma segura las páginas institucionales</p>
      </div>
    </div>
  );
}