import { useAuth } from "../auth/AuthContext";

export function AppHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <p>
        Conectado como <strong>{user?.name}</strong>
      </p>
      <button type="button" className="button" onClick={logout}>
        Sair
      </button>
    </header>
  );
}
