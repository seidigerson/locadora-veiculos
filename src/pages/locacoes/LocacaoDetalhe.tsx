import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import type { Coluna } from "../../components/Table";
import type { Categoria } from "../../models/Categoria";
import type { Cliente } from "../../models/Cliente";
import type { Contrato } from "../../models/Contrato";
import {
  corStatusLocacao,
  formatarData,
  formatarDataHora,
  formatarMoeda,
  textoStatusLocacao,
} from "../../models/Locacao";
import type { Locacao } from "../../models/Locacao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { gerarNumeroNotaFiscal, notaFiscalInicial } from "../../models/NotaFiscal";
import type { NotaFiscal } from "../../models/NotaFiscal";
import {
  corStatusPagamento,
  textoFormaPagamento,
  textoStatusPagamento,
} from "../../models/Pagamento";
import type { Pagamento } from "../../models/Pagamento";
import type { Veiculo } from "../../models/Veiculo";
import type { Vistoria } from "../../models/Vistoria";
import { categoriaService } from "../../service/categoriaService";
import { clienteService } from "../../service/clienteService";
import { contratoService } from "../../service/contratoService";
import { locacaoService } from "../../service/locacaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { notaFiscalService } from "../../service/notaFiscalService";
import { pagamentoService } from "../../service/pagamentoService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

interface Mensagem {
  tipo: "success" | "danger";
  texto: string;
}

interface LinhaProps {
  rotulo: string;
  valor: ReactNode;
}

function Linha({ rotulo, valor }: LinhaProps) {
  return (
    <>
      <dt className="col-5">{rotulo}</dt>
      <dd className="col-7">{valor}</dd>
    </>
  );
}

const colunasVistoria: Coluna<Vistoria>[] = [
  { titulo: "Tipo", render: (vistoria) => (vistoria.tipo === "RETIRADA" ? "Retirada" : "Devolução") },
  { titulo: "Data", render: (vistoria) => formatarDataHora(vistoria.data) },
  { titulo: "Km", render: (vistoria) => vistoria.km.toLocaleString("pt-BR") },
  { titulo: "Combustível", render: (vistoria) => vistoria.nivelCombustivel },
  { titulo: "Observações", render: (vistoria) => vistoria.observacoes || "-" },
];

const colunasPagamento: Coluna<Pagamento>[] = [
  { titulo: "Data", render: (pagamento) => formatarDataHora(pagamento.data) },
  { titulo: "Valor", render: (pagamento) => formatarMoeda(pagamento.valor) },
  { titulo: "Forma", render: (pagamento) => textoFormaPagamento[pagamento.forma] },
  {
    titulo: "Status",
    render: (pagamento) => (
      <span className={`badge text-bg-${corStatusPagamento[pagamento.status]}`}>
        {textoStatusPagamento[pagamento.status]}
      </span>
    ),
  },
];

export default function LocacaoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const textoInicial = (location.state as { mensagem?: string } | null)?.mensagem;

  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [marca, setMarca] = useState<Marca | null>(null);
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [contrato, setContrato] = useState<Contrato | null>(null);
  const [vistorias, setVistorias] = useState<Vistoria[]>([]);
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [notaFiscal, setNotaFiscal] = useState<NotaFiscal | null>(null);
  const [mensagem, setMensagem] = useState<Mensagem | null>(
    textoInicial ? { tipo: "success", texto: textoInicial } : null
  );
  const [confirmarCancelamento, setConfirmarCancelamento] = useState(false);

  async function carregar(idLocacao: string) {
    try {
      const locacaoCarregada: Locacao = await locacaoService.buscarPorId(idLocacao);
      const clienteCarregado: Cliente = await clienteService.buscarPorId(locacaoCarregada.clienteId);
      const veiculoCarregado: Veiculo = await veiculoService.buscarPorId(locacaoCarregada.veiculoId);
      const contratos: Contrato[] = await contratoService.listar();
      const listaVistorias: Vistoria[] = await vistoriaService.listar();
      const listaPagamentos: Pagamento[] = await pagamentoService.listar();
      const notas: NotaFiscal[] = await notaFiscalService.listar();
      const modelos: Modelo[] = await modeloService.listar();
      const marcas: Marca[] = await marcaService.listar();
      const categorias: Categoria[] = await categoriaService.listar();

      const modeloDoVeiculo = modelos.find((item) => item.id === veiculoCarregado.modeloId) ?? null;

      setLocacao(locacaoCarregada);
      setCliente(clienteCarregado);
      setVeiculo(veiculoCarregado);
      setModelo(modeloDoVeiculo);
      setMarca(marcas.find((item) => item.id === modeloDoVeiculo?.marcaId) ?? null);
      setCategoria(categorias.find((item) => item.id === modeloDoVeiculo?.categoriaId) ?? null);
      setContrato(contratos.find((item) => item.locacaoId === idLocacao) ?? null);
      setVistorias(
        listaVistorias
          .filter((item) => item.locacaoId === idLocacao)
          .sort((a, b) => a.data.localeCompare(b.data))
      );
      setPagamentos(
        listaPagamentos
          .filter((item) => item.locacaoId === idLocacao)
          .sort((a, b) => a.data.localeCompare(b.data))
      );
      setNotaFiscal(notas.find((item) => item.locacaoId === idLocacao) ?? null);
    } catch {
      setMensagem({ tipo: "danger", texto: "Não foi possível carregar a locação." });
    }
  }

  useEffect(() => {
    if (id) {
      carregar(id);
    }
  }, [id]);

  async function emitirNotaFiscal() {
    const idLocacao = locacao?.id;
    if (!locacao || !idLocacao) {
      return;
    }
    if (locacao.status !== "FINALIZADA") {
      setMensagem({
        tipo: "danger",
        texto: "A nota fiscal só pode ser emitida para locações finalizadas.",
      });
      return;
    }
    try {
      const notas: NotaFiscal[] = await notaFiscalService.listar();
      if (notas.some((nota) => nota.locacaoId === idLocacao)) {
        setMensagem({ tipo: "danger", texto: "Esta locação já possui nota fiscal." });
        await carregar(idLocacao);
        return;
      }
      const nota = await notaFiscalService.criar({
        ...notaFiscalInicial,
        numero: gerarNumeroNotaFiscal(notas),
        serie: "1",
        dataEmissao: new Date().toLocaleDateString("sv-SE"),
        valor: locacao.valorTotal,
        locacaoId: idLocacao,
      });
      setMensagem({ tipo: "success", texto: `Nota fiscal ${nota.numero} emitida com sucesso!` });
      await carregar(idLocacao);
    } catch {
      setMensagem({ tipo: "danger", texto: "Não foi possível emitir a nota fiscal." });
    }
  }

  async function cancelarLocacao() {
    setConfirmarCancelamento(false);
    const idLocacao = locacao?.id;
    if (!locacao || !idLocacao) {
      return;
    }
    try {
      await locacaoService.atualizar(idLocacao, { ...locacao, status: "CANCELADA" });
      setMensagem({ tipo: "success", texto: "Locação cancelada. O veículo foi liberado." });
      await carregar(idLocacao);
    } catch {
      setMensagem({ tipo: "danger", texto: "Não foi possível cancelar a locação." });
    }
  }

  if (!locacao || !cliente || !veiculo) {
    return (
      <div className="container py-4">
        {mensagem ? (
          <Alert type={mensagem.tipo} message={mensagem.texto} />
        ) : (
          <p className="text-muted">Carregando...</p>
        )}
        <Button label="Voltar" variant="secondary" onClick={() => navigate("/locacoes")} />
      </div>
    );
  }

  const totalPago = pagamentos
    .filter((pagamento) => pagamento.status === "PAGO")
    .reduce((soma, pagamento) => soma + pagamento.valor, 0);
  const saldo = locacao.valorTotal - totalPago;

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="mb-0">
          Locação {locacao.id}{" "}
          <span className={`badge text-bg-${corStatusLocacao[locacao.status]}`}>
            {textoStatusLocacao[locacao.status]}
          </span>
        </h2>
        <div className="d-flex gap-2">
          <Button label="Voltar" variant="secondary" onClick={() => navigate("/locacoes")} />
          {locacao.status === "ABERTA" && (
            <>
              <Button
                label="Registrar devolução"
                variant="success"
                onClick={() => navigate(`/locacoes/${locacao.id}/devolucao`)}
              />
              <Button
                label="Cancelar locação"
                variant="danger"
                onClick={() => setConfirmarCancelamento(true)}
              />
            </>
          )}
        </div>
      </div>

      {mensagem && <Alert type={mensagem.tipo} message={mensagem.texto} />}

      <div className="row">
        <div className="col-lg-6">
          <Card titulo="Locação">
            <dl className="row mb-0">
              <Linha rotulo="Retirada" valor={formatarDataHora(locacao.dataRetirada)} />
              <Linha
                rotulo="Devolução prevista"
                valor={formatarDataHora(locacao.dataDevolucaoPrevista)}
              />
              <Linha
                rotulo="Devolução real"
                valor={locacao.dataDevolucaoReal ? formatarDataHora(locacao.dataDevolucaoReal) : "-"}
              />
              <Linha rotulo="Km de retirada" valor={locacao.kmRetirada.toLocaleString("pt-BR")} />
              <Linha
                rotulo="Km de devolução"
                valor={
                  locacao.kmDevolucao !== undefined
                    ? locacao.kmDevolucao.toLocaleString("pt-BR")
                    : "-"
                }
              />
              <Linha rotulo="Valor total" valor={formatarMoeda(locacao.valorTotal)} />
            </dl>
          </Card>
        </div>

        <div className="col-lg-6">
          <Card titulo="Cliente">
            <dl className="row mb-0">
              <Linha rotulo="Nome" valor={cliente.nome} />
              <Linha rotulo="CPF" valor={cliente.cpf} />
              <Linha rotulo="CNH" valor={cliente.cnh} />
              <Linha rotulo="Telefone" valor={cliente.telefone} />
            </dl>
          </Card>
        </div>
      </div>

      <Card titulo="Veículo">
        <div className="row align-items-center">
          {veiculo.foto && (
            <div className="col-md-4 mb-3 mb-md-0">
              <img
                src={veiculo.foto}
                alt={veiculo.placa}
                className="img-fluid rounded"
                style={{ maxHeight: 180 }}
              />
            </div>
          )}
          <div className="col-md-8">
            <dl className="row mb-0">
              <Linha rotulo="Modelo" valor={`${marca?.nome ?? ""} ${modelo?.nome ?? ""}`} />
              <Linha rotulo="Placa" valor={veiculo.placa} />
              <Linha rotulo="Cor" valor={veiculo.cor} />
              <Linha
                rotulo="Categoria"
                valor={
                  categoria
                    ? `${categoria.nome} (${formatarMoeda(categoria.valorLocacao)} por dia)`
                    : "-"
                }
              />
            </dl>
          </div>
        </div>
      </Card>

      <Card titulo="Contrato">
        {contrato ? (
          <>
            <dl className="row mb-2">
              <Linha rotulo="Número" valor={contrato.numero} />
              <Linha rotulo="Data de emissão" valor={formatarData(contrato.dataEmissao)} />
            </dl>
            <p className="text-muted small mb-0">{contrato.termos}</p>
          </>
        ) : (
          <p className="mb-0 text-muted">Nenhum contrato encontrado.</p>
        )}
      </Card>

      <Card titulo="Vistorias">
        <Table
          columns={colunasVistoria}
          data={vistorias}
          mensagemVazia="Nenhuma vistoria registrada."
        />
      </Card>

      <Card titulo="Pagamentos">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <span className="me-3">Total pago: {formatarMoeda(totalPago)}</span>
            <span className="fw-bold">Saldo: {formatarMoeda(saldo)}</span>
          </div>
          {locacao.status !== "CANCELADA" && (
            <Button
              label="Registrar pagamento"
              variant="success"
              pequeno
              onClick={() => navigate(`/locacoes/${locacao.id}/pagamento`)}
            />
          )}
        </div>
        <Table
          columns={colunasPagamento}
          data={pagamentos}
          mensagemVazia="Nenhum pagamento registrado."
        />
      </Card>

      <Card titulo="Nota fiscal">
        {notaFiscal ? (
          <dl className="row mb-0">
            <Linha rotulo="Número" valor={notaFiscal.numero} />
            <Linha rotulo="Série" valor={notaFiscal.serie} />
            <Linha rotulo="Data de emissão" valor={formatarData(notaFiscal.dataEmissao)} />
            <Linha rotulo="Valor" valor={formatarMoeda(notaFiscal.valor)} />
          </dl>
        ) : locacao.status === "FINALIZADA" ? (
          <Button label="Emitir nota fiscal" variant="primary" onClick={emitirNotaFiscal} />
        ) : (
          <p className="mb-0 text-muted">
            A nota fiscal só pode ser emitida depois que a locação for finalizada.
          </p>
        )}
      </Card>

      <Modal
        show={confirmarCancelamento}
        title="Cancelar locação"
        onClose={() => setConfirmarCancelamento(false)}
        onConfirm={cancelarLocacao}
        textoConfirmar="Sim, cancelar locação"
      >
        Deseja realmente cancelar esta locação? O veículo voltará a ficar disponível.
      </Modal>
    </div>
  );
}