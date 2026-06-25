import { useState, useEffect } from "react";
import { Plus, Search, SlidersHorizontal, Loader, Grid, List } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import AccommodationCard from "../components/AccommodationCard";
import AccommodationListItem from "../components/AccommodationListItem";
import AddAccommodationModal from "../components/modals/AddAccommodationModal";
import AccommodationDetailModal from "../components/modals/AccommodationDetailModal";
import { Button } from "../components/ui/Button";

const API = "/api";

interface Accommodation {
  id: string; title: string; location: string; price: number;
  civic_points: number; description: string; rating?: number;
  images?: string[]; approved?: boolean; owner_id?: string;
  createdAt?: string; updatedAt?: string;
}

export default function Accommodations() {
  const { user, isAdmin } = useAuth();
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [priceFilter, setPriceFilter] = useState("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [addOpen, setAddOpen] = useState(false);
  const [selected, setSelected] = useState<Accommodation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => { fetchAccommodations(); }, []);
  useEffect(() => { if (user) fetchFavorites(); }, [user]);

  async function fetchAccommodations() {
    try {
      setLoading(true); setError(null);
      const res = await axios.get(`${API}/accommodations`);
      setAccommodations(res.data.data || []);
    } catch { setError("Erro ao carregar acomodações. Verifique se a API está rodando."); }
    finally { setLoading(false); }
  }

  async function fetchFavorites() {
    try {
      const res = await axios.get(`${API}/favorites`);
      const ids = new Set<string>((res.data.data || []).map((f: any) => f.id));
      setFavorites(ids);
    } catch {}
  }

  async function toggleFavorite(id: string) {
    if (!user) return;
    if (favorites.has(id)) {
      await axios.delete(`${API}/favorites/${id}`);
      setFavorites(prev => { const s = new Set(prev); s.delete(id); return s; });
    } else {
      await axios.post(`${API}/favorites`, { accommodation_id: id });
      setFavorites(prev => new Set(prev).add(id));
    }
  }

  async function handleAdd(data: any) {
    try {
      const res = await axios.post(`${API}/accommodations`, data);
      setAccommodations(prev => [res.data.data, ...prev]);
      setAddOpen(false);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Erro ao adicionar");
    }
  }

  async function handleRemove(id: string) {
    if (!confirm("Tem certeza que deseja remover esta acomodação?")) return;
    try {
      await axios.delete(`${API}/accommodations/${id}`);
      setAccommodations(prev => prev.filter(a => a.id !== id));
    } catch { setError("Erro ao remover acomodação"); }
  }

  const filtered = accommodations.filter(acc => {
    const matchSearch = acc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPrice =
      priceFilter === "all" ||
      (priceFilter === "0-150" && acc.price <= 150) ||
      (priceFilter === "150-250" && acc.price > 150 && acc.price <= 250) ||
      (priceFilter === "250+" && acc.price > 250);
    return matchSearch && matchPrice;
  });

  const canRemove = (acc: Accommodation) => isAdmin || user?.id === acc.owner_id;

  return (
    <>
      <main className="min-h-screen bg-gradient-to-br from-orange-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Acomodações Disponíveis</h1>
            <p className="text-gray-600">Encontre o lugar perfeito para sua próxima estadia</p>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex justify-between">
              <p className="text-red-700">{error}</p>
              <button onClick={fetchAccommodations} className="text-red-600 underline text-sm">Tentar novamente</button>
            </div>
          )}

          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input type="text" placeholder="Buscar por nome ou localização..."
                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" />
            </div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-gray-600" />
              <select value={priceFilter} onChange={e => setPriceFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500">
                <option value="all">Todos os Preços</option>
                <option value="0-150">R$ 0 - R$ 150</option>
                <option value="150-250">R$ 150 - R$ 250</option>
                <option value="250+">R$ 250+</option>
              </select>
            </div>
            {user && (
              <Button onClick={() => setAddOpen(true)} className="bg-orange-600 hover:bg-orange-700 text-white flex items-center gap-2">
                <Plus className="w-5 h-5" /> Adicionar
              </Button>
            )}
          </div>

          <div className="mb-6 flex gap-2 items-center">
            <button onClick={() => setView("grid")}
              className={`p-2 rounded-lg ${view === "grid" ? "bg-orange-600 text-white" : "bg-gray-200 text-gray-700"}`}>
              <Grid className="w-5 h-5" />
            </button>
            <button onClick={() => setView("list")}
              className={`p-2 rounded-lg ${view === "list" ? "bg-orange-600 text-white" : "bg-gray-200 text-gray-700"}`}>
              <List className="w-5 h-5" />
            </button>
            <span className="text-gray-500 text-sm ml-2">Mostrando {filtered.length} de {accommodations.length} acomodações</span>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-8 h-8 text-orange-600 animate-spin" />
              <span className="ml-2 text-gray-600">Carregando...</span>
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">Nenhuma acomodação encontrada</p>
              <button onClick={() => { setSearchTerm(""); setPriceFilter("all"); }}
                className="text-orange-600 hover:text-orange-700 underline">Limpar filtros</button>
            </div>
          )}

          {!loading && view === "grid" && filtered.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(acc => (
                <AccommodationCard key={acc.id} accommodation={acc}
                  isFavorite={favorites.has(acc.id)}
                  onToggleFavorite={() => toggleFavorite(acc.id)}
                  onRemove={canRemove(acc) ? () => handleRemove(acc.id) : undefined}
                  onClick={() => setSelected(acc)} />
              ))}
            </div>
          )}

          {!loading && view === "list" && filtered.length > 0 && (
            <div className="space-y-4">
              {filtered.map(acc => (
                <AccommodationListItem key={acc.id} accommodation={acc}
                  isFavorite={favorites.has(acc.id)}
                  onToggleFavorite={() => toggleFavorite(acc.id)}
                  onRemove={canRemove(acc) ? () => handleRemove(acc.id) : undefined}
                  onClick={() => setSelected(acc)} />
              ))}
            </div>
          )}
        </div>
      </main>

      <AddAccommodationModal open={addOpen} onOpenChange={setAddOpen} onAdd={handleAdd} />
      {selected && (
        <AccommodationDetailModal accommodation={selected} onClose={() => setSelected(null)}
          isFavorite={favorites.has(selected.id)} onToggleFavorite={() => toggleFavorite(selected.id)} />
      )}
    </>
  );
}
