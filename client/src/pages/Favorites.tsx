import { useState, useEffect } from "react";
import { Heart, Loader } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import AccommodationCard from "../components/AccommodationCard";
import AccommodationDetailModal from "../components/modals/AccommodationDetailModal";

const API = "/api";

export default function Favorites() {
  const { user } = useAuth();
  const [favs, setFavs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => { if (user) fetchFavs(); }, [user]);

  async function fetchFavs() {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/favorites`);
      setFavs(res.data.data || []);
    } catch {} finally { setLoading(false); }
  }

  async function removeFav(id: string) {
    try {
      await axios.delete(`${API}/favorites/${id}`);
      setFavs(p => p.filter(f => f.id !== id));
    } catch {}
  }

  if (!user) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-600">Faça login para ver seus favoritos</h2>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <Heart className="w-8 h-8 text-red-500 fill-red-500" /> Meus Favoritos
        </h1>
        <p className="text-gray-500 mb-8">Acomodações que você curtiu</p>

        {loading && <div className="flex justify-center py-12"><Loader className="w-8 h-8 text-orange-500 animate-spin" /></div>}

        {!loading && favs.length === 0 && (
          <div className="text-center py-16">
            <Heart className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500">Você ainda não tem favoritos.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favs.map(acc => (
            <AccommodationCard key={acc.id} accommodation={acc}
              isFavorite={true}
              onToggleFavorite={() => removeFav(acc.id)}
              onClick={() => setSelected(acc)} />
          ))}
        </div>
      </div>
      {selected && (
        <AccommodationDetailModal accommodation={selected} onClose={() => setSelected(null)}
          isFavorite={true} onToggleFavorite={() => removeFav(selected.id)} />
      )}
    </main>
  );
}
