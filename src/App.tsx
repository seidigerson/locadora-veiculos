import { Route, Routes } from "react-router-dom";
import { Alert } from "./components/Alert";
import { Navbar } from "./components/Navbar";
import CategoriaForm from "./pages/categorias/CategoriaForm";
import CategoriaList from "./pages/categorias/CategoriaList";
import Home from "./pages/Home";
import MarcaForm from "./pages/marcas/MarcaForm";
import MarcaList from "./pages/marcas/MarcaList";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/marcas" element={<MarcaList />} />
        <Route path="/marcas/novo" element={<MarcaForm />} />
        <Route path="/marcas/editar/:id" element={<MarcaForm />} />
        <Route path="/categorias" element={<CategoriaList />} />
        <Route path="/categorias/novo" element={<CategoriaForm />} />
        <Route path="/categorias/editar/:id" element={<CategoriaForm />} />
        <Route
          path="*"
          element={
            <div className="container py-4">
              <Alert type="warning" message="Página não encontrada ou ainda em construção." />
            </div>
          }
        />
      </Routes>
    </>
  );
}