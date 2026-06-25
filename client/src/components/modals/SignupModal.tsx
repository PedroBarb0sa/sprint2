import { useState } from "react";
import { X, Loader } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface Props {
  open: boolean;
  onClose: () => void;
  onSwitchToLogin?: () => void;
}

export default function SignupModal({ open, onClose, onSwitchToLogin }: Props) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.name || form.name.trim().length < 3) errs.name = "Nome deve ter no mínimo 3 caracteres";
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "E-mail inválido";
    if (!form.password || form.password.length < 8) errs.password = "Senha deve ter no mínimo 8 caracteres";
    if (form.password !== form.confirm) errs.confirm = "Senhas não coincidem";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.toLowerCase(), form.password);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setForm({ name: "", email: "", password: "", confirm: "" });
        onClose();
      }, 1200);
    } catch (err: any) {
      const msg = err?.response?.data?.error || "Erro ao criar conta. Tente novamente.";
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  }

  function field(key: keyof typeof form, label: string, type = "text", placeholder = "") {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <input type={type} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder}
          className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 transition ${errors[key] ? "border-red-400" : "border-gray-300"}`} />
        {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-8 animate-in fade-in zoom-in-95 duration-200">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors">
          <X className="w-5 h-5" />
        </button>
        <h2 className="font-bold text-2xl text-gray-800 mb-1">Criar conta</h2>
        <p className="text-gray-500 text-sm mb-6">Junte-se à comunidade SunHost Floripa</p>

        {success ? (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 text-center font-medium">
            ✓ Cadastro realizado com sucesso!
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {errors.general && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{errors.general}</div>
            )}
            {field("name", "Nome completo", "text", "Seu nome")}
            {field("email", "E-mail", "text", "seu@email.com")}
            {field("password", "Senha", "password", "Mínimo 8 caracteres")}
            {field("confirm", "Confirmar senha", "password", "Repita a senha")}
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold rounded-lg transition-colors mt-2 flex items-center justify-center gap-2">
              {loading && <Loader className="w-4 h-4 animate-spin" />}
              {loading ? "Criando conta..." : "Criar conta"}
            </button>
            {onSwitchToLogin && (
              <p className="text-center text-sm text-gray-600">
                Já tem conta?{" "}
                <button type="button" onClick={onSwitchToLogin} className="text-orange-600 hover:underline font-medium">
                  Entrar
                </button>
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
