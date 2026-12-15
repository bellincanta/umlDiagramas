import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function AppHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <nav aria-label="Navegação principal">
        <Link to="/">Menu de diagramas</Link>
      </nav>
      <p>
        Conectado como <strong>{user?.name}</strong>
      </p>
      <button type="button" className="button" onClick={logout}>
        Sair
      </button>
    </header>
  );
}
