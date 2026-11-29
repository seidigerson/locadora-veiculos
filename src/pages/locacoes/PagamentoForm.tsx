import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { agoraParaInput, formatarMoeda } from "../../models/Locacao";
import type { Locacao } from "../../models/Locacao";
import {
  ehFormaPagamento,
  ehStatusPagamento,
  formasPagamento,
  listaStatusPagamento,
  pagamentoInicial,
  textoFormaPagamento,
  textoStatusPagamento,
} from "../../models/Pagamento";
import type { Pagamento } from "../../models/Pagamento";
import { locacaoService } from "../../service/locacaoService";
import { pagamentoService } from "../../service/pagamentoService";

interface ErrosPagamento {
  data?: string;
  valor?: string;
}

export default function PagamentoForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [pagamentosDaLocacao, setPagamentosDaLocacao] = useState<Pagamento[]>([]);
  const [pagamento, setPagamento] = useState<Pagamento>({
    ...pagamentoInicial,
    data: agoraParaInput(),
    locacaoId: id ?? "",
  });
  const [erros, setErros] = useState<ErrosPagamento>({});
  const [erroGeral, setErroGeral] = useState("");

  useEffect(() => {
    async function carregar(idLocacao: string) {
      try {
        const [locacaoCarregada, todosPagamentos] = await Promise.all([
          locacaoService.buscarPorId(idLocacao),
          pagamentoService.listar(),
        ]);
        setLocacao(locacaoCarregada);
        setPagamentosDaLocacao(todosPagamentos.filter((item) => item.locacaoId === idLocacao));
        if (locacaoCarregada.status === "CANCELADA") {
          setErroGeral("Esta locação foi cancelada e não aceita novos pagamentos.");
        }
      } catch {
        setErroGeral("Não foi possível carregar a locação.");
      }
    }
    if (id) {
      carregar(id);
    }
  }, [id]);

  const totalPago = pagamentosDaLocacao
    .filter((item) => item.status === "PAGO")
    .reduce((soma, item) => soma + item.valor, 0);
  const saldo = (locacao?.valorTotal ?? 0) - totalPago;

  function mudarForma(valor: string) {
    if (ehFormaPagamento(valor)) {
      setPagamento({ ...pagamento, forma: valor });
    }
  }

  function mudarStatus(valor: string) {
    if (ehStatusPagamento(valor)) {
      setPagamento({ ...pagamento, status: valor });
    }
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id || !locacao) {
      return;
    }

    const novosErros: ErrosPagamento = {};
    if (pagamento.data === "") {
      novosErros.data = "Informe a data do pagamento.";
    }
    if (pagamento.valor <= 0) {
      novosErros.valor = "Informe um valor maior que zero.";
    }

    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      return;
    }

    try {
      await pagamentoService.criar({ ...pagamento, locacaoId: id });
      navigate(`/locacoes/${id}`, { state: { mensagem: "Pagamento registrado com sucesso!" } });
    } catch {
      setErroGeral("Não foi possível registrar o pagamento.");
    }
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-md-8 col-lg-6">
          <Card titulo={`Novo pagamento da locação ${id ?? ""}`}>
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            {locacao && locacao.status !== "CANCELADA" && (
              <form onSubmit={salvar}>
                <p className="mb-1">Valor da locação: {formatarMoeda(locacao.valorTotal)}</p>
                <p className="mb-1">Já pago: {formatarMoeda(totalPago)}</p>
                <p className="fw-bold">Saldo: {formatarMoeda(saldo)}</p>

                <Input
                  label="Data do pagamento"
                  name="data"
                  type="datetime-local"
                  value={pagamento.data}
                  onChange={(e) => setPagamento({ ...pagamento, data: e.target.value })}
                  error={erros.data}
                />
                <Input
                  label="Valor (R$)"
                  name="valor"
                  type="number"
                  min={0}
                  value={pagamento.valor}
                  onChange={(e) => setPagamento({ ...pagamento, valor: Number(e.target.value) })}
                  error={erros.valor}
                />
                <Select
                  label="Forma de pagamento"
                  name="forma"
                  value={pagamento.forma}
                  options={formasPagamento.map((forma) => ({
                    value: forma,
                    label: textoFormaPagamento[forma],
                  }))}
                  onChange={(e) => mudarForma(e.target.value)}
                />
                <Select
                  label="Status"
                  name="status"
                  value={pagamento.status}
                  options={listaStatusPagamento.map((status) => ({
                    value: status,
                    label: textoStatusPagamento[status],
                  }))}
                  onChange={(e) => mudarStatus(e.target.value)}
                />
                <div className="d-flex gap-2">
                  <Button label="Registrar pagamento" type="submit" variant="success" />
                  <Button
                    label="Cancelar"
                    variant="secondary"
                    onClick={() => navigate(`/locacoes/${id}`)}
                  />
                </div>
              </form>
            )}
            {locacao && locacao.status === "CANCELADA" && (
              <Button label="Voltar" variant="secondary" onClick={() => navigate(`/locacoes/${id}`)} />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}