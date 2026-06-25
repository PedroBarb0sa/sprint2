import { useState, useEffect } from "react";
import { Award, TrendingUp, Gift, History, Loader } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API = "/api";

export default function CivicPoints() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => { if (user) fetchPoints(); }, [user]);

  async function fetchPoints() {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/civic-points`);
      setData(res.data.data);
    } catch {}
    setLoading(false);
  }

  async function redeem(points: number, desc: string) {
    if (!data || data.balance < points) { setMsg("Pontos insuficientes!"); return; }
    setRedeeming(true);
    try {
      await axios.post(`${API}/civic-points/redeem`, { points, description: desc });
      setMsg(`✓ ${desc} resgatado com sucesso!`);
      fetchPoints();
    } catch (e: any) { setMsg(e?.response?.data?.error || "Erro ao resgatar"); }
    setRedeeming(false);
    setTimeout(() => setMsg(""), 3000);
  }

  if (!user) return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center">
        <div className="text-center p-8">
          <Award className="w-16 h-16 text-orange-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Faça login para ver seus pontos</h2>
          <p className="text-gray-500">Você precisa estar logado para acessar os pontos cívicos.</p>
        </div>
      </div>
    </>
  );

  const resgates = [
    { label: "Desconto 10%", points: 100, icon: "🏷️" },
    { label: "Noite Grátis", points: 500, icon: "🌙" },
    { label: "Upgrade Quarto", points: 300, icon: "⭐" },
  ];

  return (
    <>
      <main className="min-h-screen bg-gradient-to-br from-orange-50 to-white">
        <div className="container mx-auto px-4 py-8 max-w-3xl">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pontos Cívicos</h1>
          <p className="text-gray-500 mb-8">Acumule e resgate pontos contribuindo com a comunidade</p>

          {msg && <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">{msg}</div>}

          {loading ? (
            <div className="flex justify-center py-12"><Loader className="w-8 h-8 text-orange-500 animate-spin" /></div>
          ) : data ? (<>
            {/* Saldo */}
            <div className="bg-gradient-to-r from-orange-500 to-amber-400 rounded-2xl p-6 text-white mb-6 shadow-lg">
              <div className="flex items-center gap-2 mb-1 opacity-90"><Award className="w-5 h-5" /><span className="text-sm font-medium">Saldo atual</span></div>
              <div className="text-5xl font-bold mb-1">{data.balance ?? 0}</div>
              <div className="text-orange-100 text-sm">pontos cívicos</div>
              <div className="mt-4 flex gap-4 text-sm">
                <div><span className="opacity-75">Ganhos: </span><strong>{data.totalEarned ?? 0}</strong></div>
                <div><span className="opacity-75">Resgatados: </span><strong>{data.totalRedeemed ?? 0}</strong></div>
              </div>
            </div>

            {/* Resgates */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
              <h2 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-2"><Gift className="w-5 h-5 text-orange-500" />Resgatar Benefícios</h2>
              <div className="grid grid-cols-3 gap-3">
                {resgates.map(r => (
                  <button key={r.label} onClick={() => redeem(r.points, r.label)} disabled={redeeming || (data.balance ?? 0) < r.points}
                    className="p-4 border-2 border-orange-100 rounded-xl hover:border-orange-400 hover:bg-orange-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-center">
                    <div className="text-2xl mb-1">{r.icon}</div>
                    <div className="text-sm font-semibold text-gray-700">{r.label}</div>
                    <div className="text-orange-500 font-bold text-sm mt-1">{r.points} pts</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Histórico */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-bold text-gray-800 text-lg mb-4 flex items-center gap-2"><History className="w-5 h-5 text-orange-500" />Histórico</h2>
              {(!data.transactions || data.transactions.length === 0) ? (
                <p className="text-gray-400 text-center py-4">Nenhuma transação ainda.</p>
              ) : (
                <div className="space-y-3">
                  {data.transactions.map((t: any) => (
                    <div key={t.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${t.type === "earned" ? "bg-green-100" : "bg-red-100"}`}>
                          <TrendingUp className={`w-4 h-4 ${t.type === "earned" ? "text-green-600" : "text-red-500 rotate-180"}`} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">{t.description}</p>
                          <p className="text-xs text-gray-400">{new Date(t.createdAt).toLocaleDateString("pt-BR")}</p>
                        </div>
                      </div>
                      <span className={`font-bold ${t.type === "earned" ? "text-green-600" : "text-red-500"}`}>
                        {t.type === "earned" ? "+" : "-"}{t.points}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>) : <p className="text-center text-gray-500 py-8">Erro ao carregar pontos.</p>}
        </div>
      </main>
    </>
  );
}
