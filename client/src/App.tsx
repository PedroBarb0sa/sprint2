import { Route, Switch } from "wouter";
import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import Home from "./pages/Home";
import Accommodations from "./pages/Accommodations";
import CivicPoints from "./pages/CivicPoints";
import AdminPanel from "./pages/AdminPanel";
import NotFound from "./pages/NotFound";
import Favorites from "./pages/Favorites";

export default function App() {
  return (
    <AuthProvider>
      <Header />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/accommodations" component={Accommodations} />
        <Route path="/civic-points" component={CivicPoints} />
        <Route path="/admin" component={AdminPanel} />
        <Route path="/favorites" component={Favorites} />
        <Route component={NotFound} />
      </Switch>
    </AuthProvider>
  );
}
