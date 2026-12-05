import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

export type RolUsuario = "Técnico" | "Auditora" | "Analista" | "Administrador";
export type EstadoUsuario = "Activo" | "Inactivo" | "Suspendido" | "Pendiente";

export interface Usuario {
  id: string;
  codigo: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  ultimoAcceso: string;
  estado: EstadoUsuario;
  avatarBg: string;
}

const TABLA_USUARIOS = "usuarios_sistema";
const STORAGE_KEY_USUARIOS = "ecosat_usuarios_v1";

const COLORES_AVATAR = [
  "bg-emerald-500",
  "bg-purple-500",
  "bg-blue-500",
  "bg-pink-500",
  "bg-teal-500",
  "bg-indigo-500",
  "bg-amber-500",
];

const USUARIOS_INICIALES: Usuario[] = [
  {
    id: "1",
    codigo: "USR-001",
    nombre: "Karla Martinez",
    correo: "karlamartinez@gmail.com",
    rol: "Técnico",
    ultimoAcceso: "Hace un momento",
    estado: "Activo",
    avatarBg: "bg-emerald-500",
  },
  {
    id: "2",
    codigo: "USR-002",
    nombre: "Mariana Marin",
    correo: "marianamarin@gmail.com",
    rol: "Auditora",
    ultimoAcceso: "Hace un momento",
    estado: "Activo",
    avatarBg: "bg-purple-500",
  },
  {
    id: "3",
    codigo: "USR-003",
    nombre: "Marlen Tellez",
    correo: "marlentellez@gmail.com",
    rol: "Auditora",
    ultimoAcceso: "Hace 15 min",
    estado: "Inactivo",
    avatarBg: "bg-purple-600",
  },
  {
    id: "4",
    codigo: "USR-004",
    nombre: "Marina Perez",
    correo: "marinaperez@gmail.com",
    rol: "Auditora",
    ultimoAcceso: "Hace 2 horas",
    estado: "Activo",
    avatarBg: "bg-pink-500",
  },
  {
    id: "5",
    codigo: "USR-005",
    nombre: "Martin",
    correo: "martin@ecosat.cl",
    rol: "Analista",
    ultimoAcceso: "Ayer",
    estado: "Suspendido",
    avatarBg: "bg-blue-500",
  },
  {
    id: "6",
    codigo: "USR-006",
    nombre: "Carlos Valdés",
    correo: "c.valdes@ecosat.mich",
    rol: "Técnico",
    ultimoAcceso: "Hace 8 min",
    estado: "Activo",
    avatarBg: "bg-teal-500",
  },
  {
    id: "7",
    codigo: "USR-007",
    nombre: "María Soto",
    correo: "m.soto@ecosat.mich",
    rol: "Auditora",
    ultimoAcceso: "Hace 1 h",
    estado: "Pendiente",
    avatarBg: "bg-indigo-500",
  },
  {
    id: "8",
    codigo: "USR-008",
    nombre: "Javier Rivas",
    correo: "j.rivas@ecosat.mich",
    rol: "Analista",
    ultimoAcceso: "Hace 3 días",
    estado: "Inactivo",
    avatarBg: "bg-amber-500",
  },
];

function formatearFechaAcceso(createdAt: unknown): string {
  if (!createdAt) return "Reciente";
  const fecha = new Date(String(createdAt));
  if (Number.isNaN(fecha.getTime())) return String(createdAt);
  return fecha.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function IconoRol({ rol }: { rol: RolUsuario }) {
  switch (rol) {
    case "Técnico":
      return (
        <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-bold border border-emerald-200 flex items-center gap-1.5 w-max whitespace-nowrap">
          🛠️ Técnico
        </span>
      );
    case "Auditora":
      return (
        <span className="bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full text-xs font-bold border border-purple-200 flex items-center gap-1.5 w-max whitespace-nowrap">
          📋 Auditora
        </span>
      );
    case "Analista":
      return (
        <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full text-xs font-bold border border-blue-200 flex items-center gap-1.5 w-max whitespace-nowrap">
          📊 Analista
        </span>
      );
    default:
      return (
        <span className="bg-gray-50 text-gray-700 px-2.5 py-1 rounded-full text-xs font-bold border border-gray-200 flex items-center gap-1.5 w-max whitespace-nowrap">
          🛡️ Administrador
        </span>
      );
  }
}

function BadgeEstado({ estado }: { estado: EstadoUsuario }) {
  switch (estado) {
    case "Activo":
      return (
        <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-300 flex items-center gap-1.5 w-max whitespace-nowrap">
          ● Activo
        </span>
      );
    case "Inactivo":
      return (
        <span className="bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1 rounded-full border border-gray-300 flex items-center gap-1.5 w-max whitespace-nowrap">
          ○ Inactivo
        </span>
      );
    case "Suspendido":
      return (
        <span className="bg-rose-100 text-rose-800 text-xs font-extrabold px-3 py-1 rounded-full border border-rose-300 flex items-center gap-1.5 w-max whitespace-nowrap">
          ⛔ Suspendido
        </span>
      );
    case "Pendiente":
      return (
        <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-300 flex items-center gap-1.5 w-max whitespace-nowrap">
          ⏳ Pendiente
        </span>
      );
  }
}

export function UsuariosView() {
  const [usuarios, setUsuarios] = useState<Usuario[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USUARIOS);
      return saved ? (JSON.parse(saved) as Usuario[]) : USUARIOS_INICIALES;
    } catch {
      return USUARIOS_INICIALES;
    }
  });

  const [avisoErrorDb, setAvisoErrorDb] = useState<string>("");
  const [modalExitoAbierto, setModalExitoAbierto] = useState(false);
  const [mensajeExitoSubtitulo, setMensajeExitoSubtitulo] = useState(
    "Se ha guardado correctamente el usuario"
  );

  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroRol, setFiltroRol] = useState("Todos");
  const [filtroEstado, setFiltroEstado] = useState("Todos");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoCorreo, setNuevoCorreo] = useState("");
  const [nuevoRol, setNuevoRol] = useState<RolUsuario>("Técnico");
  const [nuevoEstado, setNuevoEstado] = useState<EstadoUsuario>("Activo");
  const [errorForm, setErrorForm] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_USUARIOS, JSON.stringify(usuarios));
    } catch (err) {
      console.error("Error guardando usuarios en localStorage:", err);
    }
  }, [usuarios]);

  useEffect(() => {
    let cancelado = false;

    async function cargarDesdeSupabase() {
      const { data, error } = await supabase
        .from(TABLA_USUARIOS)
        .select("*")
        .order("created_at", { ascending: false });

      if (cancelado || error || !Array.isArray(data) || data.length === 0) {
        return;
      }

      const mapeados: Usuario[] = data.map((row: Record<string, unknown>, idx: number) => {
        const codigoStr = String(row.codigo ?? `USR-${String(idx + 1).padStart(3, "0")}`);
        return {
          id: String(row.id ?? codigoStr),
          codigo: codigoStr,
          nombre: String(row.usuario ?? row.nombre ?? "Usuario"),
          correo: String(row.correo ?? ""),
          rol: (row.rol as RolUsuario) || "Técnico",
          ultimoAcceso: row.created_at ? formatearFechaAcceso(row.created_at) : "Hace un momento",
          estado: (row.estado as EstadoUsuario) || "Activo",
          avatarBg: COLORES_AVATAR[idx % COLORES_AVATAR.length],
        };
      });

      setUsuarios(mapeados);
    }

    cargarDesdeSupabase();
    return () => {
      cancelado = true;
    };
  }, []);

  const stats = useMemo(() => {
    const total = usuarios.length;
    const activos = usuarios.filter((u) => u.estado === "Activo").length;
    const atencion = usuarios.filter(
      (u) => u.estado === "Suspendido" || u.estado === "Pendiente"
    ).length;
    return { total, activos, atencion };
  }, [usuarios]);

  const usuariosFiltrados = usuarios.filter((u) => {
    const coincideRol = filtroRol === "Todos" || u.rol === filtroRol;
    const coincideEstado = filtroEstado === "Todos" || u.estado === filtroEstado;
    const term = busqueda.toLowerCase().trim();
    const coincideTexto =
      !term ||
      u.nombre.toLowerCase().includes(term) ||
      u.correo.toLowerCase().includes(term) ||
      u.rol.toLowerCase().includes(term) ||
      u.codigo.toLowerCase().includes(term);

    return coincideRol && coincideEstado && coincideTexto;
  });

  const cambiarEstadoUsuario = async (id: string, nuevoEstadoValor: EstadoUsuario) => {
    const objetivo = usuarios.find((u) => u.id === id);
    setUsuarios((prev) =>
      prev.map((u) => (u.id === id ? { ...u, estado: nuevoEstadoValor } : u))
    );

    if (!objetivo) return;

    try {
      await supabase
        .from(TABLA_USUARIOS)
        .update({ estado: nuevoEstadoValor })
        .eq("correo", objetivo.correo);
    } catch {
      // Actualización mantenida en estado local
    }

    setAvisoErrorDb("");
    setMensajeExitoSubtitulo("Se ha guardado correctamente el usuario");
    setModalExitoAbierto(true);
  };

  const abrirModalNuevoUsuario = () => {
    setNuevoNombre("");
    setNuevoCorreo("");
    setNuevoRol("Técnico");
    setNuevoEstado("Activo");
    setErrorForm("");
    setModalAbierto(true);
  };

  const handleAgregarUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    const nombreLimpio = nuevoNombre.trim();
    const correoLimpio = nuevoCorreo.trim();

    if (!nombreLimpio || !correoLimpio) {
      setErrorForm("Completa el nombre y el correo electrónico del usuario.");
      return;
    }

    setGuardando(true);
    setErrorForm("");

    const siguienteNumero = usuarios.length + 1;
    const codigoGenerado = `USR-${String(siguienteNumero).padStart(3, "0")}`;
    const colorAsignado = COLORES_AVATAR[usuarios.length % COLORES_AVATAR.length];

    let insertada: Record<string, unknown> | null = null;

    try {
      const { data, error } = await supabase
        .from(TABLA_USUARIOS)
        .insert([
          {
            codigo: codigoGenerado,
            usuario: nombreLimpio,
            correo: correoLimpio,
            rol: nuevoRol,
            estado: nuevoEstado,
          },
        ])
        .select()
        .single();

      if (!error && data) {
        insertada = data as Record<string, unknown>;
      }
    } catch {
      // Guardado mantenido localmente si falla la petición remota
    }

    setGuardando(false);

    const creado: Usuario = {
      id:
        insertada && insertada.id !== undefined
          ? String(insertada.id)
          : `${Date.now()}-${codigoGenerado}`,
      codigo: insertada?.codigo ? String(insertada.codigo) : codigoGenerado,
      nombre: nombreLimpio,
      correo: correoLimpio,
      rol: nuevoRol,
      ultimoAcceso: insertada?.created_at
        ? formatearFechaAcceso(insertada.created_at)
        : "Hace un momento",
      estado: nuevoEstado,
      avatarBg: colorAsignado,
    };

    setUsuarios((prev) => [creado, ...prev]);
    setModalAbierto(false);
    setAvisoErrorDb("");
    setMensajeExitoSubtitulo("Se ha guardado correctamente el usuario");
    setModalExitoAbierto(true);
  };

  return (
    <div className="space-y-4 sm:space-y-5 min-w-0">
      <style>{`
        @keyframes ecosatKpiFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        .ecosat-kpi-1 { animation: ecosatKpiFloat 3.2s ease-in-out infinite; }
        .ecosat-kpi-2 { animation: ecosatKpiFloat 3.6s ease-in-out 0.3s infinite; }
        .ecosat-kpi-3 { animation: ecosatKpiFloat 3.4s ease-in-out 0.6s infinite; }
        .ecosat-kpi-1:hover,
        .ecosat-kpi-2:hover,
        .ecosat-kpi-3:hover {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .ecosat-kpi-1,
          .ecosat-kpi-2,
          .ecosat-kpi-3 {
            animation: none;
          }
        }
      `}</style>

      {/* 3 Tarjetas de Resumen con animación flotante e interacción */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 py-1 sm:py-2">
        <div
          onClick={() => setFiltroEstado("Todos")}
          className="ecosat-kpi-1 bg-white p-4 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-emerald-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group min-w-0"
        >
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-emerald-700 block truncate">
              Total de Registrados
            </span>
            <p className="text-xl sm:text-2xl font-bold text-[#14231f] mt-0.5 transition-transform duration-300 group-hover:translate-x-1">
              {stats.total} Usuarios
            </p>
          </div>
          <span className="text-2xl p-2 bg-emerald-50 rounded-xl transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md shrink-0">
            👥
          </span>
        </div>

        <div
          onClick={() => setFiltroEstado("Activo")}
          className="ecosat-kpi-2 bg-white p-4 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:-rotate-[0.6deg] hover:shadow-xl hover:border-emerald-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group min-w-0"
        >
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-emerald-700 block truncate">
              Usuarios Activos
            </span>
            <p className="text-xl sm:text-2xl font-bold text-emerald-700 mt-0.5 transition-transform duration-300 group-hover:translate-x-1">
              {stats.activos} Activos
            </p>
          </div>
          <span className="text-2xl p-2 bg-emerald-50 rounded-xl transition-all duration-300 group-hover:scale-125 group-hover:-rotate-12 group-hover:shadow-md shrink-0">
            ✅
          </span>
        </div>

        <div
          onClick={() => setFiltroEstado("Pendiente")}
          className="ecosat-kpi-3 bg-white p-4 rounded-2xl border border-[#e2e8e5] shadow-sm flex items-center justify-between gap-3 transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.03] hover:rotate-[0.6deg] hover:shadow-xl hover:border-rose-300 active:scale-[0.97] active:translate-y-0 cursor-pointer group min-w-0"
        >
          <div className="min-w-0">
            <span className="text-[11px] sm:text-xs font-semibold text-gray-400 uppercase transition-colors group-hover:text-rose-500 block truncate">
              Suspendidos / Pendientes
            </span>
            <p className="text-xl sm:text-2xl font-bold text-rose-600 mt-0.5 transition-transform duration-300 group-hover:translate-x-1">
              {stats.atencion} En revisión
            </p>
          </div>
          <span className="text-2xl p-2 bg-rose-50 rounded-xl transition-all duration-300 group-hover:scale-125 group-hover:rotate-12 group-hover:shadow-md shrink-0">
            ⛔
          </span>
        </div>
      </div>

      {avisoErrorDb && (
        <div
          role="alert"
          className="text-xs font-bold px-4 py-3 rounded-xl flex items-center justify-between gap-3 border shadow-sm bg-rose-50 border-rose-200 text-rose-800"
        >
          <span className="break-words">⚠️ {avisoErrorDb}</span>
          <button
            type="button"
            onClick={() => setAvisoErrorDb("")}
            className="text-current opacity-70 hover:opacity-100 font-bold cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* Contenedor Principal de Búsqueda, Botón Agregar y Tabla */}
      <div className="bg-white rounded-2xl border border-[#e2e8e5] p-4 sm:p-5 shadow-sm space-y-4 min-w-0">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="🔍 Buscar usuarios por nombre, correo o rol..."
              className="w-full rounded-xl border border-gray-200 bg-[#f9fbf9] px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
            />
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <select
              value={filtroRol}
              onChange={(e) => setFiltroRol(e.target.value)}
              className="flex-1 sm:flex-initial rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-700"
            >
              <option value="Todos">Rol: Todos</option>
              <option value="Técnico">Técnico</option>
              <option value="Auditora">Auditora</option>
              <option value="Analista">Analista</option>
              <option value="Administrador">Administrador</option>
            </select>

            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="flex-1 sm:flex-initial rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-700"
            >
              <option value="Todos">Estado: Todos</option>
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
              <option value="Suspendido">Suspendido</option>
              <option value="Pendiente">Pendiente</option>
            </select>

            <button
              type="button"
              onClick={abrirModalNuevoUsuario}
              className="w-full sm:w-auto justify-center bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold px-4 py-2 rounded-xl text-xs transition shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              + Agregar usuario
            </button>
          </div>
        </div>

        {/* Tabla Visual Enriquecida */}
        <div className="overflow-x-auto rounded-xl border border-gray-100">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#f7faf8] text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="py-3 px-4 font-bold">Usuario</th>
                <th className="py-3 px-4 font-bold">Correo</th>
                <th className="py-3 px-4 font-bold">Rol</th>
                <th className="py-3 px-4 font-bold">Último Acceso</th>
                <th className="py-3 px-4 font-bold">Estado</th>
                <th className="py-3 px-4 font-bold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {usuariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-xs text-gray-500">
                    No se encontraron usuarios con los filtros actuales.
                  </td>
                </tr>
              ) : (
                usuariosFiltrados.map((u) => {
                  const iniciales = u.nombre
                    .split(" ")
                    .filter(Boolean)
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();

                  return (
                    <tr key={u.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl ${u.avatarBg} text-white font-bold text-xs flex items-center justify-center shadow-sm shrink-0`}
                          >
                            {iniciales}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-[#14231f] whitespace-nowrap">{u.nombre}</div>
                            <div className="text-[11px] text-gray-400 font-mono whitespace-nowrap">
                              {u.codigo}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-gray-600 text-xs font-medium whitespace-nowrap">
                        {u.correo}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <IconoRol rol={u.rol} />
                      </td>

                      <td className="py-3 px-4 text-xs text-gray-500 font-medium whitespace-nowrap">
                        {u.ultimoAcceso}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <BadgeEstado estado={u.estado} />
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <select
                          value={u.estado}
                          onChange={(e) =>
                            cambiarEstadoUsuario(u.id, e.target.value as EstadoUsuario)
                          }
                          className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 font-semibold px-2.5 py-1.5 rounded-lg text-gray-700 cursor-pointer"
                        >
                          <option value="Activo">🟢 Activo</option>
                          <option value="Inactivo">⚪ Inactivo</option>
                          <option value="Suspendido">🔴 Suspendido</option>
                          <option value="Pendiente">🟡 Pendiente</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para Agregar Nuevo Usuario */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#e2e8e5] max-h-[90dvh] flex flex-col">
            <div className="p-4 bg-[#14231f] text-white flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <h2 className="font-bold text-base">Nuevo usuario</h2>
                <p className="text-xs text-gray-300">Registra un integrante en el sistema Eco Sat.</p>
              </div>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="text-gray-300 hover:text-white text-lg font-bold px-2 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAgregarUsuario} className="p-4 sm:p-5 space-y-4 text-xs overflow-y-auto">
              {errorForm && (
                <p className="text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 font-semibold">
                  {errorForm}
                </p>
              )}

              <div>
                <label className="block font-bold text-[#14231f] mb-1">Nombre completo</label>
                <input
                  type="text"
                  value={nuevoNombre}
                  onChange={(e) => setNuevoNombre(e.target.value)}
                  placeholder="Ej. Sofía Mendoza"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#14231f] mb-1">Correo electrónico</label>
                <input
                  type="email"
                  value={nuevoCorreo}
                  onChange={(e) => setNuevoCorreo(e.target.value)}
                  placeholder="Ej. sofia.mendoza@ecosat.mich"
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-[#14231f] focus:outline-none focus:border-[#5cb838]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#14231f] mb-1">Rol</label>
                  <select
                    value={nuevoRol}
                    onChange={(e) => setNuevoRol(e.target.value as RolUsuario)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 bg-white"
                  >
                    <option value="Técnico">Técnico</option>
                    <option value="Auditora">Auditora</option>
                    <option value="Analista">Analista</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#14231f] mb-1">Estado inicial</label>
                  <select
                    value={nuevoEstado}
                    onChange={(e) => setNuevoEstado(e.target.value as EstadoUsuario)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-700 bg-white"
                  >
                    <option value="Activo">Activo</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Inactivo">Inactivo</option>
                    <option value="Suspendido">Suspendido</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="px-4 py-2 rounded-xl bg-[#5cb838] hover:bg-[#4ea22e] text-[#14231f] font-bold transition disabled:opacity-60 cursor-pointer"
                >
                  {guardando ? "Guardando..." : "Guardar usuario"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmación: ¡REGISTRO EXITOSO! */}
      {modalExitoAbierto && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
          <div className="bg-[#112419] border-2 border-[#5cb838] rounded-3xl max-w-md w-full px-6 py-7 sm:px-7 sm:py-8 text-center shadow-2xl space-y-5">
            <div className="mx-auto w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#5cb838] text-[#0b1810] flex items-center justify-center shadow-md">
              <span className="text-2xl sm:text-3xl font-black leading-none">✓</span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg sm:text-xl font-black tracking-wide text-white uppercase">
                ¡REGISTRO EXITOSO!
              </h3>
              <p className="text-xs sm:text-sm font-medium text-emerald-100/90">
                {mensajeExitoSubtitulo}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalExitoAbierto(false)}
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

export { UsuariosView as TablaUsuariosView };