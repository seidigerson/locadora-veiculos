import { Route, Routes } from "react-router-dom";
import { Alert } from "./components/Alert";
import { Navbar } from "./components/Navbar";
import Home from "./pages/Home";
import CategoriaForm from "./pages/categorias/CategoriaForm";
import CategoriaList from "./pages/categorias/CategoriaList";



export default function App() {
  return (
    <>
      <Route path="/categorias" element={<CategoriaList />} />
      <Route path="/categorias/novo" element={<CategoriaForm />} />
      <Route path="/categorias/editar/:id" element={<CategoriaForm />} />
    
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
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