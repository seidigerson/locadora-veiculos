import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import type { Coluna } from "../../components/Table";
import type { Cliente } from "../../models/Cliente";
import {
  corStatusLocacao,
  formatarDataHora,
  textoStatusLocacao,
} from "../../models/Locacao";
import type { Locacao } from "../../models/Locacao";
import type { Modelo } from "../../models/Modelo";
import type { Veiculo } from "../../models/Veiculo";
import { clienteService } from "../../service/clienteService";
import { locacaoService } from "../../service/locacaoService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface Mensagem {
  tipo: "success" | "danger";
  texto: string;
}

const opcoesStatus = [
  { value: "ABERTA", label: "Aberta" },
  { value: "FINALIZADA", label: "Finalizada" },
  { value: "CANCELADA", label: "Cancelada" },
];

export default function LocacaoList() {
  const navigate = useNavigate();
  const location = useLocation();
  const textoInicial = (location.state as { mensagem?: string } | null)?.mensagem;

  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [statusFiltro, setStatusFiltro] = useState("");
  const [clienteFiltro, setClienteFiltro] = useState("");
  const [mensagem, setMensagem] = useState<Mensagem | null>(
    textoInicial ? { tipo: "success", texto: textoInicial } : null
  );

  useEffect(() => {
    async function carregar() {
      try {
        const [listaLocacoes, listaClientes, listaVeiculos, listaModelos] = await Promise.all([
          locacaoService.listar(),
          clienteService.listar(),
          veiculoService.listar(),
          modeloService.listar(),
        ]);
        setLocacoes(listaLocacoes);
        setClientes(listaClientes);
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);
      } catch {
        setMensagem({ tipo: "danger", texto: "Não foi possível carregar as locações." });
      }
    }
    carregar();
  }, []);

  function nomeDoCliente(clienteId: string): string {
    return clientes.find((cliente) => cliente.id === clienteId)?.nome ?? "-";
  }

  function nomeDoVeiculo(veiculoId: string): string {
    const veiculo = veiculos.find((item) => item.id === veiculoId);
    if (!veiculo) {
      return "-";
    }
    const modelo = modelos.find((item) => item.id === veiculo.modeloId);
    return `${veiculo.placa} - ${modelo?.nome ?? ""}`;
  }

  const locacoesFiltradas = locacoes
    .filter(
      (locacao) =>
        (statusFiltro === "" || locacao.status === statusFiltro) &&
        (clienteFiltro === "" || locacao.clienteId === clienteFiltro)
    )
    .sort((a, b) => b.dataRetirada.localeCompare(a.dataRetirada));

  const colunas: Coluna<Locacao>[] = [
    { titulo: "Nº", render: (locacao) => locacao.id },
    { titulo: "Cliente", render: (locacao) => nomeDoCliente(locacao.clienteId) },
    { titulo: "Veículo", render: (locacao) => nomeDoVeiculo(locacao.veiculoId) },
    { titulo: "Retirada", render: (locacao) => formatarDataHora(locacao.dataRetirada) },
    {
      titulo: "Devolução prevista",
      render: (locacao) => formatarDataHora(locacao.dataDevolucaoPrevista),
    },
    {
      titulo: "Valor",
      render: (locacao) =>
        locacao.valorTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
    },
    {
      titulo: "Status",
      render: (locacao) => (
        <span className={`badge text-bg-${corStatusLocacao[locacao.status]}`}>
          {textoStatusLocacao[locacao.status]}
        </span>
      ),
    },
    {
      titulo: "Detalhes",
      render: (locacao) => (
        <Button
          label="Ver"
          variant="primary"
          pequeno
          onClick={() => navigate(`/locacoes/${locacao.id}`)}
        />
      ),
    },
  ];

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Locações</h2>
        <Button label="Nova locação" variant="success" onClick={() => navigate("/locacoes/novo")} />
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
        <div className="col-md-4">
          <Select
            label="Filtrar por cliente"
            name="clienteFiltro"
            value={clienteFiltro}
            options={clientes.map((cliente) => ({ value: cliente.id ?? "", label: cliente.nome }))}
            placeholder="Todos os clientes"
            onChange={(e) => setClienteFiltro(e.target.value)}
          />
        </div>
      </div>

      <Table
        columns={colunas}
        data={locacoesFiltradas}
        mensagemVazia="Nenhuma locação encontrada."
      />
    </div>
  );
}