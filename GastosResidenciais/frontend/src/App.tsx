import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import PessoasPage from "./pages/PessoasPage";
import TransacoesPage from "./pages/TransacoesPage";
import TotaisPage from "./pages/TotaisPage";

/**
 * Componente raiz da aplicação: define o layout (sidebar + conteúdo)
 * e as três rotas do sistema.
 */
export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="content">
        <Routes>
          <Route path="/" element={<Navigate to="/totais" replace />} />
          <Route path="/pessoas" element={<PessoasPage />} />
          <Route path="/transacoes" element={<TransacoesPage />} />
          <Route path="/totais" element={<TotaisPage />} />
        </Routes>
      </main>
    </div>
  );
}
