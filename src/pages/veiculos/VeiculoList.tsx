import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import type { Coluna } from "../../components/Table";
import type { Locacao } from "../../models/Locacao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import {
  corStatusVeiculo,
  descobrirStatusVeiculo,
  textoStatusVeiculo,
} from "../../models/Veiculo";
import type { Veiculo } from "../../models/Veiculo";
import { locacaoService } from "../../service/locacaoService";
import { manutencaoService } from "../../service/manutencaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface Mensagem {
  tipo: "success" | "danger";
  texto: string;
}

const opcoesStatus = [
  { value: "DISPONIVEL", label: "Disponível" },
  { value: "LOCADO", label: "Locado" },
  { value: "MANUTENCAO", label: "Em manutenção" },
];

export default function VeiculoList() {
  const navigate = useNavigate();
  const location = useLocation();
  const textoInicial = (location.state as { mensagem?: string } | null)?.mensagem;

  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [statusFiltro, setStatusFiltro] = useState("");
  const [mensagem, setMensagem] = useState<Mensagem | null>(
    textoInicial ? { tipo: "success", texto: textoInicial } : null
  );
  const [veiculoParaExcluir, setVeiculoParaExcluir] = useState<Veiculo | null>(null);

  async function carregar() {
    try {
      const [listaVeiculos, listaModelos, listaMarcas, listaLocacoes] = await Promise.all([
        veiculoService.listar(),
        modeloService.listar(),
        marcaService.listar(),
        locacaoService.listar(),
      ]);
      setVeiculos(listaVeiculos);
      setModelos(listaModelos);
      setMarcas(listaMarcas);
      setLocacoes(listaLocacoes);
    } catch {
      setMensagem({ tipo: "danger", texto: "Não foi possível carregar os veículos." });
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function nomeDoModelo(modeloId: string): string {
    const modelo = modelos.find((item) => item.id === modeloId);
    if (!modelo) {
      return "-";
    }
    const marca = marcas.find((item) => item.id === modelo.marcaId);
    return `${marca?.nome ?? ""} ${modelo.nome}`;
  }

  const veiculosFiltrados = veiculos.filter(
    (veiculo) =>
      statusFiltro === "" || descobrirStatusVeiculo(veiculo, locacoes) === statusFiltro
  );

  const colunas: Coluna<Veiculo>[] = [
    {
      titulo: "Foto",
      render: (veiculo) =>
        veiculo.foto ? (
          <img
            src={veiculo.foto}
            alt={veiculo.placa}
            className="rounded"
            style={{ width: 80, height: 50, objectFit: "cover" }}
          />
        ) : (
          "-"
        ),
    },
    { titulo: "Placa", render: (veiculo) => veiculo.placa },
    { titulo: "Modelo", render: (veiculo) => nomeDoModelo(veiculo.modeloId) },
    { titulo: "Cor", render: (veiculo) => veiculo.cor },
    { titulo: "Km", render: (veiculo) => veiculo.kmRodado.toLocaleString("pt-BR") },
    {
      titulo: "Status",
      render: (veiculo) => {
        const status = descobrirStatusVeiculo(veiculo, locacoes);
        return (
          <span className={`badge text-bg-${corStatusVeiculo[status]}`}>
            {textoStatusVeiculo[status]}
          </span>
        );
      },
    },
    {
      titulo: "Manutenções",
      render: (veiculo) => (
        <Button
          label="Histórico"
          variant="secondary"
          pequeno
          onClick={() => navigate(`/manutencoes?veiculoId=${veiculo.id}`)}
        />
      ),
    },
  ];

  async function confirmarExclusao() {
    const id = veiculoParaExcluir?.id;
    if (!veiculoParaExcluir || !id) {
      return;
    }
    try {
      const [listaLocacoes, listaManutencoes] = await Promise.all([
        locacaoService.listar(),
        manutencaoService.listar(),
      ]);
      const emUso =
        listaLocacoes.some((locacao) => locacao.veiculoId === id) ||
        listaManutencoes.some((manutencao) => manutencao.veiculoId === id);
      if (emUso) {
        setMensagem({
          tipo: "danger",
          texto: `Não é possível excluir o veículo ${veiculoParaExcluir.placa}, pois ele possui locações ou manutenções registradas.`,
        });
      } else {
        await veiculoService.excluir(id);
        setMensagem({ tipo: "success", texto: "Veículo excluído com sucesso!" });
        await carregar();
      }
    } catch {
      setMensagem({ tipo: "danger", texto: "Erro ao excluir o veículo." });
    }
    setVeiculoParaExcluir(null);
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Veículos</h2>
        <Button label="Novo veículo" variant="success" onClick={() => navigate("/veiculos/novo")} />
      </div>

      {mensagem && <Alert type={mensagem.tipo} message={mensagem.texto} />}

      <div className="row">
        <div className="col-md-4">
          <Select
            label="Filtrar por status"
            name="statusFiltro"
            value={statusFiltro}
            options={opcoesStatus}
            placeholder="Todos"
            onChange={(e) => setStatusFiltro(e.target.value)}
          />
        </div>
      </div>

      <Table
        columns={colunas}
        data={veiculosFiltrados}
        onEditar={(veiculo) => navigate(`/veiculos/editar/${veiculo.id}`)}
        onExcluir={(veiculo) => setVeiculoParaExcluir(veiculo)}
      />

      <Modal
        show={veiculoParaExcluir !== null}
        title="Confirmar exclusão"
        onClose={() => setVeiculoParaExcluir(null)}
        onConfirm={confirmarExclusao}
        textoConfirmar="Excluir"
      >
        Deseja realmente excluir o veículo {veiculoParaExcluir?.placa}?
      </Modal>
    </div>
  );
}