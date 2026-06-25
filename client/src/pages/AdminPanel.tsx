import { useState, useEffect } from "react";
import { Users, Home, CheckCircle, XCircle, Loader, Star, Award, BarChart3 } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useLocation } from "wouter";

const API = "/api";

export default function AdminPanel() {
  const { user, isAdmin } = useAuth();
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<"overview"|"pending"|"users">("overview");
  const [stats, setStats] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !isAdmin) { setLocation("/"); return; }
    fetchAll();
  }, [user]);

  async function fetchAll() {
    setLoading(true);
    try {
      const [statsRes, pendingRes, usersRes] = await Promise.all([
        axios.get(`${API}/admin/stats`),
        axios.get(`${API}/accommodations/pending`),
        axios.get(`${API}/admin/users`),
      ]);
      setStats(statsRes.data.data);
      setPending(pendingRes.data.data || []);
      setUsers(usersRes.data.data || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  async function approve(id: string, approved: boolean) {
    try {
      await axios.patch(`${API}/accommodations/${id}/approve`, { approved });
      setPending(p => p.filter(a => a.id !== id));
    } catch {}
  }

  if (!isAdmin) return null;

  const tabs = [
    { key: "overview", label: "Visão Geral", icon: BarChart3 },
    { key: "pending", label: `Pendentes (${pending.length})`, icon: Home },
    { key: "users", label: "Usuários", icon: Users },
  ];

  return (
    <>
      <main className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Painel Administrativo</h1>

          <div className="flex gap-2 mb-6 border-b border-gray-200">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key as any)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? "border-orange-500 text-orange-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
                <t.icon className="w-4 h-4" />{t.label}
              </button>
            ))}
          </div>

          {loading && <div className="flex justify-center py-12"><Loader className="w-8 h-8 text-orange-500 animate-spin" /></div>}

          {!loading && tab === "overview" && stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Usuários", value: stats.totalUsers, icon: Users, color: "blue" },
                { label: "Acomodações", value: stats.totalAccommodations, icon: Home, color: "green" },
                { label: "Aprovadas", value: stats.approvedAccommodations, icon: CheckCircle, color: "emerald" },
                { label: "Avaliações", value: stats.totalReviews, icon: Star, color: "yellow" },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm">
                  <s.icon className={`w-8 h-8 mb-3 text-${s.color}-500`} />
                  <div className="text-3xl font-bold text-gray-800">{s.value ?? 0}</div>
                  <div className="text-sm text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>
          )}

          {!loading && tab === "pending" && (
            <div>
              {pending.length === 0 && <p className="text-gray-500 text-center py-8">Nenhuma acomodação pendente.</p>}
              <div className="space-y-4">
                {pending.map(acc => (
                  <div key={acc.id} className="bg-white rounded-xl shadow-sm p-5 flex gap-4">
                    {acc.images?.[0] && <img src={acc.images[0]} className="w-24 h-20 object-cover rounded-lg flex-shrink-0" />}
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800">{acc.title}</h3>
                      <p className="text-sm text-gray-500 mb-1">{acc.location} · R$ {Number(acc.price).toFixed(0)}/noite</p>
                      <p className="text-xs text-gray-400">Por: {acc.owner_name} · {acc.images?.length || 0} foto(s)</p>
                      {acc.images?.length < 5 && <p className="text-xs text-orange-500 mt-1">⚠ Menos de 5 fotos</p>}
                    </div>
                    <div className="flex flex-col gap-2">
                      <button onClick={() => approve(acc.id, true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg transition-colors">
                        <CheckCircle className="w-4 h-4" /> Aprovar
                      </button>
                      <button onClick={() => approve(acc.id, false)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors">
                        <XCircle className="w-4 h-4" /> Reprovar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && tab === "users" && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {["Nome", "Email", "Perfil", "Cadastro"].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-gray-600 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-800">{u.name}</td>
                      <td className="px-4 py-3 text-gray-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role === "admin" ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-600"}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString("pt-BR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
