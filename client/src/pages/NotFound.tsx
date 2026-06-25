import { Link } from "wouter";
import { Sun, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 text-center">
      <Sun className="w-16 h-16 text-orange-400 mb-4" />
      <h1 className="font-display font-bold text-6xl text-gray-800 mb-2">404</h1>
      <p className="text-gray-500 text-lg mb-8">Página não encontrada</p>
      <Link href="/" className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Voltar ao Início
      </Link>
    </div>
  );
}
