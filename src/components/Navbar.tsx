import { useState } from "react";
import { NavLink } from "react-router-dom";

const links = [
  { para: "/", texto: "Home" },
  { para: "/marcas", texto: "Marcas" },
  { para: "/categorias", texto: "Categorias" },
  { para: "/modelos", texto: "Modelos" },
  { para: "/veiculos", texto: "Veículos" },
  { para: "/manutencoes", texto: "Manutenções" },
  { para: "/clientes", texto: "Clientes" },
  { para: "/locacoes", texto: "Locações" },
];

export function Navbar() {
  const [aberto, setAberto] = useState(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <NavLink className="navbar-brand fw-bold" to="/" onClick={() => setAberto(false)}>
          Resenha Cars
        </NavLink>
        <button
          className="navbar-toggler"
          type="button"
          aria-label="Abrir menu"
          onClick={() => setAberto(!aberto)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className={`collapse navbar-collapse ${aberto ? "show" : ""}`}>
          <ul className="navbar-nav ms-auto">
            {links.map((link) => (
              <li className="nav-item" key={link.para}>
                <NavLink
                  to={link.para}
                  end={link.para === "/"}
                  className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                  onClick={() => setAberto(false)}
                >
                  {link.texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}