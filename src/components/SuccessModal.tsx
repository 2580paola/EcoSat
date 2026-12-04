interface SuccessModalProps {
  message: string | null;
  onClose: () => void;
}

export function SuccessModal({ message, onClose }: SuccessModalProps) {
  if (!message) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md p-4 transition-all">
      <div className="w-full max-w-md bg-[#14231f] text-white p-8 rounded-3xl shadow-2xl border-2 border-[#5cb838] flex flex-col items-center text-center space-y-4">
        <div className="size-16 rounded-full bg-[#5cb838] text-[#14231f] flex items-center justify-center text-3xl font-black shadow-lg">
          ✓
        </div>
        <div>
          <h3 className="text-xl font-black text-[#5cb838] tracking-wide uppercase">
            ¡Registro Exitoso!
          </h3>
          <p className="text-sm font-semibold text-gray-200 mt-2 leading-relaxed">
            {message}
          </p>
        </div>
        <button
          onClick={onClose}
          className="mt-2 w-full py-3 rounded-xl bg-[#5cb838] text-[#14231f] font-black text-xs hover:bg-[#4ea22f] transition shadow-md"
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}