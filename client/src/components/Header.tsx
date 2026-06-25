import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Sun, Menu, X, User, LogOut, ShieldCheck, Award, Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import LoginModal from "./modals/LoginModal";
import SignupModal from "./modals/SignupModal";

export default function Header() {
  const { user, logout, isAdmin } = useAuth();
  const [location] = useLocation();
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  function openLogin() { setSignupOpen(false); setLoginOpen(true); }
  function openSignup() { setLoginOpen(false); setSignupOpen(true); }

  const navLinks = [
    { path: "/", label: "Início" },
    { path: "/accommodations", label: "Acomodações" },
    { path: "/civic-points", label: "Pontos Cívicos" },
    ...(user ? [{ path: "/favorites", label: "Favoritos" }] : []),
    ...(isAdmin ? [{ path: "/admin", label: "Admin" }] : []),
  ];

  return (
    <>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-orange-600">
            <Sun className="w-6 h-6" />
            <span>SunHost Floripa</span>
          </Link>

          {/* Nav Desktop */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(({ path, label }) => (
              <Link key={path} href={path}
                className={`text-sm font-medium transition-colors ${location === path ? "text-orange-600" : "text-gray-600 hover:text-gray-900"}`}>
                {label}
              </Link>
            ))}
          </nav>

          {/* Auth */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition text-sm font-medium text-gray-700">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-orange-200 flex items-center justify-center">
                      <span className="text-orange-700 text-xs font-bold">{user.name[0].toUpperCase()}</span>
                    </div>
                  )}
                  <span className="max-w-[120px] truncate">{user.name}</span>
                  {isAdmin && <ShieldCheck className="w-4 h-4 text-orange-500" />}
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Link href="/civic-points" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <Award className="w-4 h-4 text-orange-500" /> Meus Pontos
                    </Link>
                    <Link href="/favorites" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      <Heart className="w-4 h-4 text-red-500" /> Meus Favoritos
                    </Link>
                    {isAdmin && (
                      <Link href="/admin" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <ShieldCheck className="w-4 h-4 text-orange-500" /> Painel Admin
                      </Link>
                    )}
                    <button onClick={() => { logout(); setUserMenuOpen(false); }}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full">
                      <LogOut className="w-4 h-4" /> Sair
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button onClick={openLogin} className="text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100 transition">
                  Entrar
                </button>
                <button onClick={openSignup} className="text-sm font-semibold bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition">
                  Cadastrar
                </button>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200 px-4 py-3 flex flex-col gap-3">
            {navLinks.map(({ path, label }) => (
              <Link key={path} href={path} onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-gray-700 py-1">{label}</Link>
            ))}
            {user ? (
              <button onClick={() => { logout(); setMenuOpen(false); }}
                className="flex items-center gap-2 text-sm font-medium text-red-600 py-1">
                <LogOut className="w-4 h-4" /> Sair ({user.name})
              </button>
            ) : (
              <div className="flex gap-3 pt-2">
                <button onClick={() => { openLogin(); setMenuOpen(false); }} className="text-sm font-medium text-gray-700 border border-gray-300 px-4 py-2 rounded-lg flex-1">Entrar</button>
                <button onClick={() => { openSignup(); setMenuOpen(false); }} className="text-sm font-semibold bg-orange-500 text-white px-4 py-2 rounded-lg flex-1">Cadastrar</button>
              </div>
            )}
          </div>
        )}
      </header>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} onSwitchToSignup={openSignup} />
      <SignupModal open={signupOpen} onClose={() => setSignupOpen(false)} onSwitchToLogin={openLogin} />
    </>
  );
}
