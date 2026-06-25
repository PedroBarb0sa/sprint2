import { Link } from "wouter";
import { MapPin, Users, Award, ArrowRight, Home as HomeIcon } from "lucide-react";
import AccommodationCard from "../components/AccommodationCard";

const FEATURED = [
  { id: "1", title: "Casa na Lagoa da Conceição", location: "Lagoa da Conceição, Florianópolis", price: 180, rating: 4.9, civic_points: 80, description: "Casa aconchegante com vista para a lagoa, a 5 min da praia.", images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600"] },
  { id: "2", title: "Apartamento no Centro Histórico", location: "Centro, Florianópolis", price: 120, rating: 4.7, civic_points: 50, description: "Apartamento moderno próximo aos principais pontos turísticos.", images: ["https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=600"] },
  { id: "3", title: "Chalé na Praia do Campeche", location: "Campeche, Florianópolis", price: 220, rating: 4.8, civic_points: 100, description: "Chalé charmoso a 50m da praia com jardim e churrasqueira.", images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600"] },
];

export default function Home() {
  return (
    <>
      <div className="min-h-screen bg-gray-50">
        <section className="bg-gradient-to-br from-orange-500 to-amber-400 text-white py-24 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="font-bold text-4xl md:text-6xl mb-6 leading-tight">
              Hospede-se em Florianópolis<br />
              <span className="text-white/90">com propósito</span>
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto">
              Cada estadia gera Pontos Cívicos que contribuem para a comunidade local de Florianópolis.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/accommodations" className="inline-flex items-center gap-2 bg-white text-orange-600 font-semibold px-8 py-3 rounded-xl hover:bg-orange-50 transition-colors">
                Ver Acomodações <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/civic-points" className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white font-semibold px-8 py-3 rounded-xl transition-colors">
                Conhecer Pontos Cívicos
              </Link>
            </div>
          </div>
        </section>

        <section className="py-20 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-orange-500 font-semibold text-sm uppercase tracking-wide">Nosso Diferencial</span>
              <h2 className="font-bold text-3xl text-gray-800 mt-2">O que são Pontos Cívicos?</h2>
              <p className="text-gray-500 mt-3 max-w-xl mx-auto">Um sistema de recompensas que transforma sua hospedagem em impacto positivo.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: HomeIcon, title: "Anfitriões Ganham", desc: "A cada cadastro aprovado, anfitriões acumulam pontos que podem ser trocados por benefícios locais." },
                { icon: Users, title: "Hóspedes Contribuem", desc: "Sua estadia contribui diretamente com projetos sociais e ambientais em Florianópolis." },
                { icon: Award, title: "Comunidade Cresce", desc: "Os pontos financiam iniciativas comunitárias, fortalecendo o turismo sustentável na Ilha da Magia." },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="text-center p-6 rounded-2xl bg-orange-50 hover:bg-orange-100 transition-colors">
                  <div className="w-14 h-14 bg-orange-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-semibold text-xl text-gray-800 mb-2">{title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="text-orange-500 font-semibold text-sm uppercase tracking-wide">Destaques</span>
                <h2 className="font-bold text-3xl text-gray-800 mt-1">Acomodações em Destaque</h2>
              </div>
              <Link href="/accommodations" className="hidden sm:flex items-center gap-1 text-orange-500 hover:text-orange-600 font-medium">
                Ver todas <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {FEATURED.map(acc => (
                <AccommodationCard key={acc.id} accommodation={acc} />
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 px-4 bg-gradient-to-br from-gray-800 to-gray-900 text-white">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-bold text-3xl md:text-4xl mb-4">Seja um Anfitrião</h2>
            <p className="text-gray-300 text-lg mb-8 max-w-xl mx-auto">
              Compartilhe seu espaço, gere Pontos Cívicos e faça parte de uma rede de hospedagem comunitária.
            </p>
            <Link href="/accommodations" className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-xl transition-colors">
              Cadastrar minha Acomodação <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        <footer className="bg-white border-t border-gray-100 py-10 px-4">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-bold text-orange-500">
              <MapPin className="w-5 h-5" /> SunHost Floripa
            </div>
            <p className="text-gray-400 text-sm">© 2026 SunHost Floripa.</p>
            <div className="flex gap-6 text-sm text-gray-500">
              <Link href="/" className="hover:text-orange-500 transition-colors">Início</Link>
              <Link href="/accommodations" className="hover:text-orange-500 transition-colors">Acomodações</Link>
              <Link href="/civic-points" className="hover:text-orange-500 transition-colors">Pontos Cívicos</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
