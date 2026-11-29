import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import type { Coluna } from "../../components/Table";
import type { Categoria } from "../../models/Categoria";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { categoriaService } from "../../service/categoriaService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface Mensagem {
  tipo: "success" | "danger";
  texto: string;
}

export default function ModeloList() {
  const navigate = useNavigate();
  const location = useLocation();
  const textoInicial = (location.state as { mensagem?: string } | null)?.mensagem;

  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [mensagem, setMensagem] = useState<Mensagem | null>(
    textoInicial ? { tipo: "success", texto: textoInicial } : null
  );
  const [modeloParaExcluir, setModeloParaExcluir] = useState<Modelo | null>(null);

  async function carregar() {
    try {
      const [listaModelos, listaMarcas, listaCategorias] = await Promise.all([
        modeloService.listar(),
        marcaService.listar(),
        categoriaService.listar(),
      ]);
      setModelos(listaModelos);
      setMarcas(listaMarcas);
      setCategorias(listaCategorias);
    } catch {
      setMensagem({ tipo: "danger", texto: "Não foi possível carregar os modelos." });
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const colunas: Coluna<Modelo>[] = [
    { titulo: "ID", render: (modelo) => modelo.id },
    { titulo: "Nome", render: (modelo) => modelo.nome },
    { titulo: "Ano", render: (modelo) => modelo.ano },
    {
      titulo: "Marca",
      render: (modelo) => marcas.find((marca) => marca.id === modelo.marcaId)?.nome ?? "-",
    },
    {
      titulo: "Categoria",
      render: (modelo) =>
        categorias.find((categoria) => categoria.id === modelo.categoriaId)?.nome ?? "-",
    },
  ];

  async function confirmarExclusao() {
    const id = modeloParaExcluir?.id;
    if (!modeloParaExcluir || !id) {
      return;
    }
    try {
      const veiculos = await veiculoService.listar();
      const temVeiculos = veiculos.some((veiculo) => veiculo.modeloId === id);
      if (temVeiculos) {
        setMensagem({
          tipo: "danger",
          texto: `Não é possível excluir o modelo ${modeloParaExcluir.nome}, pois existem veículos vinculados a ele.`,
        });
      } else {
        await modeloService.excluir(id);
        setMensagem({ tipo: "success", texto: "Modelo excluído com sucesso!" });
        await carregar();
      }
    } catch {
      setMensagem({ tipo: "danger", texto: "Erro ao excluir o modelo." });
    }
    setModeloParaExcluir(null);
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Modelos</h2>
        <Button label="Novo modelo" variant="success" onClick={() => navigate("/modelos/novo")} />
      </div>

      {mensagem && <Alert type={mensagem.tipo} message={mensagem.texto} />}

      <Table
        columns={colunas}
        data={modelos}
        onEditar={(modelo) => navigate(`/modelos/editar/${modelo.id}`)}
        onExcluir={(modelo) => setModeloParaExcluir(modelo)}
      />

      <Modal
        show={modeloParaExcluir !== null}
        title="Confirmar exclusão"
        onClose={() => setModeloParaExcluir(null)}
        onConfirm={confirmarExclusao}
        textoConfirmar="Excluir"
      >
        Deseja realmente excluir o modelo {modeloParaExcluir?.nome}?
      </Modal>
    </div>
  );
}