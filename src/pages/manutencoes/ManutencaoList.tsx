import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import type { Coluna } from "../../components/Table";
import type { Manutencao } from "../../models/Manutencao";
import type { Modelo } from "../../models/Modelo";
import type { Veiculo } from "../../models/Veiculo";
import { manutencaoService } from "../../service/manutencaoService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface Mensagem {
  tipo: "success" | "danger";
  texto: string;
}

function formatarData(data: string): string {
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function ManutencaoList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const textoInicial = (location.state as { mensagem?: string } | null)?.mensagem;

  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [veiculoFiltro, setVeiculoFiltro] = useState(params.get("veiculoId") ?? "");
  const [mensagem, setMensagem] = useState<Mensagem | null>(
    textoInicial ? { tipo: "success", texto: textoInicial } : null
  );
  const [manutencaoParaExcluir, setManutencaoParaExcluir] = useState<Manutencao | null>(null);

  async function carregar() {
    try {
      const [listaManutencoes, listaVeiculos, listaModelos] = await Promise.all([
        manutencaoService.listar(),
        veiculoService.listar(),
        modeloService.listar(),
      ]);
      setManutencoes(listaManutencoes);
      setVeiculos(listaVeiculos);
      setModelos(listaModelos);
    } catch {
      setMensagem({ tipo: "danger", texto: "Não foi possível carregar as manutenções." });
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function nomeDoVeiculo(veiculoId: string): string {
    const veiculo = veiculos.find((item) => item.id === veiculoId);
    if (!veiculo) {
      return "-";
    }
    const modelo = modelos.find((item) => item.id === veiculo.modeloId);
    return `${veiculo.placa} - ${modelo?.nome ?? ""}`;
  }

  const manutencoesFiltradas = manutencoes
    .filter((manutencao) => veiculoFiltro === "" || manutencao.veiculoId === veiculoFiltro)
    .sort((a, b) => b.data.localeCompare(a.data));

  const totalGasto = manutencoesFiltradas.reduce((soma, manutencao) => soma + manutencao.valor, 0);

  const colunas: Coluna<Manutencao>[] = [
    { titulo: "Data", render: (manutencao) => formatarData(manutencao.data) },
    { titulo: "Veículo", render: (manutencao) => nomeDoVeiculo(manutencao.veiculoId) },
    { titulo: "Descrição", render: (manutencao) => manutencao.descricao },
    { titulo: "Valor", render: (manutencao) => formatarMoeda(manutencao.valor) },
  ];

  async function confirmarExclusao() {
    const id = manutencaoParaExcluir?.id;
    if (!id) {
      return;
    }
    try {
      await manutencaoService.excluir(id);
      setMensagem({ tipo: "success", texto: "Manutenção excluída com sucesso!" });
      await carregar();
    } catch {
      setMensagem({ tipo: "danger", texto: "Erro ao excluir a manutenção." });
    }
    setManutencaoParaExcluir(null);
  }

  const opcoesVeiculo = veiculos.map((veiculo) => ({
    value: veiculo.id ?? "",
    label: nomeDoVeiculo(veiculo.id ?? ""),
  }));

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Manutenções</h2>
        <Button
          label="Nova manutenção"
          variant="success"
          onClick={() =>
            navigate(veiculoFiltro ? `/manutencoes/novo?veiculoId=${veiculoFiltro}` : "/manutencoes/novo")
          }
        />
      </div>

      {mensagem && <Alert type={mensagem.tipo} message={mensagem.texto} />}

      <div className="row">
        <div className="col-md-5">
          <Select
            label="Histórico do veículo"
            name="veiculoFiltro"
            value={veiculoFiltro}
            options={opcoesVeiculo}
            placeholder="Todos os veículos"
            onChange={(e) => setVeiculoFiltro(e.target.value)}
          />
        </div>
      </div>

      <p className="fw-bold">
        {manutencoesFiltradas.length} manutenção(ões) · Total gasto: {formatarMoeda(totalGasto)}
      </p>

      <Table
        columns={colunas}
        data={manutencoesFiltradas}
        onEditar={(manutencao) => navigate(`/manutencoes/editar/${manutencao.id}`)}
        onExcluir={(manutencao) => setManutencaoParaExcluir(manutencao)}
        mensagemVazia="Nenhuma manutenção registrada."
      />

      <Modal
        show={manutencaoParaExcluir !== null}
        title="Confirmar exclusão"
        onClose={() => setManutencaoParaExcluir(null)}
        onConfirm={confirmarExclusao}
        textoConfirmar="Excluir"
      >
        Deseja realmente excluir esta manutenção?
      </Modal>
    </div>
  );
}