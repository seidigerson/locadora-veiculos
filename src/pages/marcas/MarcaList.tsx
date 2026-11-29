import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import type { Coluna } from "../../components/Table";
import type { Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";

interface Mensagem {
  tipo: "success" | "danger";
  texto: string;
}

const colunas: Coluna<Marca>[] = [
  { titulo: "ID", render: (marca) => marca.id },
  { titulo: "Nome", render: (marca) => marca.nome },
];

export default function MarcaList() {
  const navigate = useNavigate();
  const location = useLocation();
  const textoInicial = (location.state as { mensagem?: string } | null)?.mensagem;

  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [mensagem, setMensagem] = useState<Mensagem | null>(
    textoInicial ? { tipo: "success", texto: textoInicial } : null
  );
  const [marcaParaExcluir, setMarcaParaExcluir] = useState<Marca | null>(null);

  async function carregar() {
    try {
      setMarcas(await marcaService.listar());
    } catch {
      setMensagem({ tipo: "danger", texto: "Não foi possível carregar as marcas." });
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function confirmarExclusao() {
    const id = marcaParaExcluir?.id;
    if (!marcaParaExcluir || !id) {
      return;
    }
    try {
      const modelos = await modeloService.listar();
      const temModelos = modelos.some((modelo) => modelo.marcaId === id);
      if (temModelos) {
        setMensagem({
          tipo: "danger",
          texto: `Não é possível excluir a marca ${marcaParaExcluir.nome}, pois existem modelos vinculados a ela.`,
        });
      } else {
        await marcaService.excluir(id);
        setMensagem({ tipo: "success", texto: "Marca excluída com sucesso!" });
        await carregar();
      }
    } catch {
      setMensagem({ tipo: "danger", texto: "Erro ao excluir a marca." });
    }
    setMarcaParaExcluir(null);
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Marcas</h2>
        <Button label="Nova marca" variant="success" onClick={() => navigate("/marcas/novo")} />
      </div>

      {mensagem && <Alert type={mensagem.tipo} message={mensagem.texto} />}

      <Table
        columns={colunas}
        data={marcas}
        onEditar={(marca) => navigate(`/marcas/editar/${marca.id}`)}
        onExcluir={(marca) => setMarcaParaExcluir(marca)}
      />

      <Modal
        show={marcaParaExcluir !== null}
        title="Confirmar exclusão"
        onClose={() => setMarcaParaExcluir(null)}
        onConfirm={confirmarExclusao}
        textoConfirmar="Excluir"
      >
        Deseja realmente excluir a marca {marcaParaExcluir?.nome}?
      </Modal>
    </div>
  );
}