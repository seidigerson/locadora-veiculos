import { Route, Routes } from "react-router-dom";
import { Alert } from "./components/Alert";
import { Navbar } from "./components/Navbar";
import CategoriaForm from "./pages/categorias/CategoriaForm";
import CategoriaList from "./pages/categorias/CategoriaList";
import ClienteForm from "./pages/clientes/ClienteForm";
import ClienteList from "./pages/clientes/ClienteList";
import Home from "./pages/Home";
import DevolucaoForm from "./pages/locacoes/DevolucaoForm";
import LocacaoDetalhe from "./pages/locacoes/LocacaoDetalhe";
import LocacaoForm from "./pages/locacoes/LocacaoForm";
import LocacaoList from "./pages/locacoes/LocacaoList";
import PagamentoForm from "./pages/locacoes/PagamentoForm";
import ManutencaoForm from "./pages/manutencoes/ManutencaoForm";
import ManutencaoList from "./pages/manutencoes/ManutencaoList";
import MarcaForm from "./pages/marcas/MarcaForm";
import MarcaList from "./pages/marcas/MarcaList";
import ModeloForm from "./pages/modelos/ModeloForm";
import ModeloList from "./pages/modelos/ModeloList";
import VeiculoForm from "./pages/veiculos/VeiculoForm";
import VeiculoList from "./pages/veiculos/VeiculoList";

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
        <Route path="/modelos" element={<ModeloList />} />
        <Route path="/modelos/novo" element={<ModeloForm />} />
        <Route path="/modelos/editar/:id" element={<ModeloForm />} />
        <Route path="/veiculos" element={<VeiculoList />} />
        <Route path="/veiculos/novo" element={<VeiculoForm />} />
        <Route path="/veiculos/editar/:id" element={<VeiculoForm />} />
        <Route path="/manutencoes" element={<ManutencaoList />} />
        <Route path="/manutencoes/novo" element={<ManutencaoForm />} />
        <Route path="/manutencoes/editar/:id" element={<ManutencaoForm />} />
        <Route path="/clientes" element={<ClienteList />} />
        <Route path="/clientes/novo" element={<ClienteForm />} />
        <Route path="/clientes/editar/:id" element={<ClienteForm />} />
        <Route path="/locacoes" element={<LocacaoList />} />
        <Route path="/locacoes/novo" element={<LocacaoForm />} />
        <Route path="/locacoes/:id" element={<LocacaoDetalhe />} />
        <Route path="/locacoes/:id/devolucao" element={<DevolucaoForm />} />
        <Route path="/locacoes/:id/pagamento" element={<PagamentoForm />} />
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