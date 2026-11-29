import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import type { Coluna } from "../../components/Table";
import type { Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";
import { modeloService } from "../../service/modeloService";

interface Mensagem {
  tipo: "success" | "danger";
  texto: string;
}

const colunas: Coluna<Categoria>[] = [
  { titulo: "ID", render: (categoria) => categoria.id },
  { titulo: "Nome", render: (categoria) => categoria.nome },
  {
    titulo: "Valor da diária",
    render: (categoria) =>
      categoria.valorLocacao.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
  },
];

export default function CategoriaList() {
  const navigate = useNavigate();
  const location = useLocation();
  const textoInicial = (location.state as { mensagem?: string } | null)?.mensagem;

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [mensagem, setMensagem] = useState<Mensagem | null>(
    textoInicial ? { tipo: "success", texto: textoInicial } : null
  );
  const [categoriaParaExcluir, setCategoriaParaExcluir] = useState<Categoria | null>(null);

  async function carregar() {
    try {
      setCategorias(await categoriaService.listar());
    } catch {
      setMensagem({ tipo: "danger", texto: "Não foi possível carregar as categorias." });
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function confirmarExclusao() {
    const id = categoriaParaExcluir?.id;
    if (!categoriaParaExcluir || !id) {
      return;
    }
    try {
      const modelos = await modeloService.listar();
      const temModelos = modelos.some((modelo) => modelo.categoriaId === id);
      if (temModelos) {
        setMensagem({
          tipo: "danger",
          texto: `Não é possível excluir a categoria ${categoriaParaExcluir.nome}, pois existem modelos vinculados a ela.`,
        });
      } else {
        await categoriaService.excluir(id);
        setMensagem({ tipo: "success", texto: "Categoria excluída com sucesso!" });
        await carregar();
      }
    } catch {
      setMensagem({ tipo: "danger", texto: "Erro ao excluir a categoria." });
    }
    setCategoriaParaExcluir(null);
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Categorias</h2>
        <Button
          label="Nova categoria"
          variant="success"
          onClick={() => navigate("/categorias/novo")}
        />
      </div>

      {mensagem && <Alert type={mensagem.tipo} message={mensagem.texto} />}

      <Table
        columns={colunas}
        data={categorias}
        onEditar={(categoria) => navigate(`/categorias/editar/${categoria.id}`)}
        onExcluir={(categoria) => setCategoriaParaExcluir(categoria)}
      />

      <Modal
        show={categoriaParaExcluir !== null}
        title="Confirmar exclusão"
        onClose={() => setCategoriaParaExcluir(null)}
        onConfirm={confirmarExclusao}
        textoConfirmar="Excluir"
      >
        Deseja realmente excluir a categoria {categoriaParaExcluir?.nome}?
      </Modal>
    </div>
  );
}