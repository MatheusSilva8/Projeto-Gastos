import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, ArrowLeftRight } from "lucide-react";

/**
 * Navegação lateral fixa entre as três telas do sistema:
 * Pessoas, Transações e Totais (dashboard).
 */
export default function Navbar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="dot">
          <LayoutDashboard size={16} strokeWidth={2.5} />
        </span>
        <span className="labels">
          <span className="mark">Livro-Caixa</span>
          <span className="tagline">Gastos residenciais</span>
        </span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/totais" className={({ isActive }) => (isActive ? "active" : "")}>
          <LayoutDashboard size={17} />
          Geral
        </NavLink>
        <NavLink to="/pessoas" className={({ isActive }) => (isActive ? "active" : "")}>
          <Users size={17} />
          Pessoas
        </NavLink>
        <NavLink to="/transacoes" className={({ isActive }) => (isActive ? "active" : "")}>
          <ArrowLeftRight size={17} />
          Transações
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <span className="avatar">VC</span>
        <span className="who">
          <span className="name">Você</span>
          <span className="sub">Controle residencial</span>
        </span>
      </div>
    </aside>
  );
}
