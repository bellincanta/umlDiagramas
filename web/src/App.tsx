import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { AppHeader } from "./components/AppHeader";
import { DiagramEditorPage } from "./pages/DiagramEditorPage";
import { DiagramListPage } from "./pages/DiagramListPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ProtectedRoute } from "./routes/ProtectedRoute";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <a href="#main-content" className="skip-link">
          Pular para o conteúdo principal
        </a>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route
              element={
                <>
                  <AppHeader />
                  <Outlet />
                </>
              }
            >
              <Route path="/" element={<HomePage />} />
              <Route path="/use-case-diagrams" element={<DiagramListPage type="USE_CASE" />} />
              <Route path="/class-diagrams" element={<DiagramListPage type="CLASS" />} />
              <Route path="/diagrams/:diagramId" element={<DiagramEditorPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
