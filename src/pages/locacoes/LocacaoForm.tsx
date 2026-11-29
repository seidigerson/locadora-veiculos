import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import type { Categoria } from "../../models/Categoria";
import { cnhVencida } from "../../models/Cliente";
import type { Cliente } from "../../models/Cliente";
import { contratoInicial, gerarNumeroContrato, termosContrato } from "../../models/Contrato";
import {
  agoraParaInput,
  calcularDiarias,
  calcularValorLocacao,
  locacaoInicial,
} from "../../models/Locacao";
import type { Locacao } from "../../models/Locacao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { descobrirStatusVeiculo } from "../../models/Veiculo";
import type { Veiculo } from "../../models/Veiculo";
import { ehNivelCombustivel, niveisCombustivel, vistoriaInicial } from "../../models/Vistoria";
import type { NivelCombustivel } from "../../models/Vistoria";
import { categoriaService } from "../../service/categoriaService";
import { clienteService } from "../../service/clienteService";
import { contratoService } from "../../service/contratoService";
import { locacaoService } from "../../service/locacaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

interface ErrosLocacao {
  clienteId?: string;
  veiculoId?: string;
  dataRetirada?: string;
  dataDevolucaoPrevista?: string;
}

function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function LocacaoForm() {
  const navigate = useNavigate();

  const [locacao, setLocacao] = useState<Locacao>({
    ...locacaoInicial,
    dataRetirada: agoraParaInput(),
    dataDevolucaoPrevista: agoraParaInput(1),
  });
  const [nivelCombustivel, setNivelCombustivel] = useState<NivelCombustivel>("CHEIO");
  const [observacoes, setObservacoes] = useState("");
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [erros, setErros] = useState<ErrosLocacao>({});
  const [erroGeral, setErroGeral] = useState("");

  useEffect(() => {
    async function carregar() {
      try {
        const [listaClientes, listaVeiculos, listaModelos, listaMarcas, listaCategorias, listaLocacoes] =
          await Promise.all([
            clienteService.listar(),
            veiculoService.listar(),
            modeloService.listar(),
            marcaService.listar(),
            categoriaService.listar(),
            locacaoService.listar(),
          ]);
        setClientes(listaClientes);
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);
        setMarcas(listaMarcas);
        setCategorias(listaCategorias);
        setLocacoes(listaLocacoes);
      } catch {
        setErroGeral("Não foi possível carregar os dados do formulário.");
      }
    }
    carregar();
  }, []);

  const veiculosDisponiveis = veiculos.filter(
    (veiculo) => descobrirStatusVeiculo(veiculo, locacoes) === "DISPONIVEL"
  );

  function descricaoVeiculo(veiculo: Veiculo): string {
    const modelo = modelos.find((item) => item.id === veiculo.modeloId);
    const marca = marcas.find((item) => item.id === modelo?.marcaId);
    return `${veiculo.placa} - ${marca?.nome ?? ""} ${modelo?.nome ?? ""} (${veiculo.cor})`;
  }

  const opcoesCliente = clientes.map((cliente) => ({
    value: cliente.id ?? "",
    label: `${cliente.nome}${cnhVencida(cliente.validadeCnh) ? " (CNH vencida)" : ""}`,
  }));

  const opcoesVeiculo = veiculosDisponiveis.map((veiculo) => ({
    value: veiculo.id ?? "",
    label: descricaoVeiculo(veiculo),
  }));

  const opcoesCombustivel = niveisCombustivel.map((nivel) => ({ value: nivel, label: nivel }));

  const veiculoSelecionado = veiculos.find((veiculo) => veiculo.id === locacao.veiculoId);
  const modeloSelecionado = modelos.find((modelo) => modelo.id === veiculoSelecionado?.modeloId);
  const categoriaSelecionada = categorias.find(
    (categoria) => categoria.id === modeloSelecionado?.categoriaId
  );
  const valorDiaria = categoriaSelecionada?.valorLocacao ?? 0;
  const diarias = calcularDiarias(locacao.dataRetirada, locacao.dataDevolucaoPrevista);
  const valorPrevisto = calcularValorLocacao(
    locacao.dataRetirada,
    locacao.dataDevolucaoPrevista,
    valorDiaria
  );

  function mudarCombustivel(valor: string) {
    if (ehNivelCombustivel(valor)) {
      setNivelCombustivel(valor);
    }
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const novosErros: ErrosLocacao = {};
    const cliente = clientes.find((item) => item.id === locacao.clienteId);

    if (locacao.clienteId === "" || !cliente) {
      novosErros.clienteId = "Selecione o cliente.";
    } else if (cnhVencida(cliente.validadeCnh)) {
      novosErros.clienteId = "A CNH deste cliente está vencida. Não é possível registrar a locação.";
    }

    if (locacao.veiculoId === "" || !veiculoSelecionado) {
      novosErros.veiculoId = "Selecione o veículo.";
    }

    if (locacao.dataRetirada === "") {
      novosErros.dataRetirada = "Informe a data de retirada.";
    }

    if (locacao.dataDevolucaoPrevista === "") {
      novosErros.dataDevolucaoPrevista = "Informe a data de devolução prevista.";
    } else if (
      locacao.dataRetirada !== "" &&
      new Date(locacao.dataDevolucaoPrevista).getTime() <= new Date(locacao.dataRetirada).getTime()
    ) {
      novosErros.dataDevolucaoPrevista = "A devolução prevista deve ser depois da retirada.";
    }

    try {
      const locacoesAtuais = await locacaoService.listar();
      const ocupado = locacoesAtuais.some(
        (item) => item.veiculoId === locacao.veiculoId && item.status === "ABERTA"
      );
      if (ocupado) {
        novosErros.veiculoId = "Este veículo já possui uma locação em aberto.";
      }

      setErros(novosErros);
      if (Object.keys(novosErros).length > 0 || !veiculoSelecionado) {
        return;
      }

      const locacaoCriada = await locacaoService.criar({
        ...locacao,
        kmRetirada: veiculoSelecionado.kmRodado,
        valorTotal: valorPrevisto,
        status: "ABERTA",
      });
      const locacaoId = locacaoCriada.id;
      if (!locacaoId) {
        throw new Error("A locação foi criada sem id.");
      }

      const contratos = await contratoService.listar();
      const numeroContrato = gerarNumeroContrato(contratos);
      await contratoService.criar({
        ...contratoInicial,
        numero: numeroContrato,
        dataEmissao: new Date().toLocaleDateString("sv-SE"),
        termos: termosContrato,
        locacaoId,
      });

      await vistoriaService.criar({
        ...vistoriaInicial,
        tipo: "RETIRADA",
        data: locacao.dataRetirada,
        km: veiculoSelecionado.kmRodado,
        nivelCombustivel,
        observacoes: observacoes.trim(),
        locacaoId,
      });

      navigate("/locacoes", {
        state: { mensagem: `Locação registrada com sucesso! Contrato ${numeroContrato} gerado.` },
      });
    } catch {
      setErroGeral("Não foi possível registrar a locação.");
    }
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-lg-8">
          <Card titulo="Nova locação">
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            {veiculosDisponiveis.length === 0 && clientes.length > 0 && (
              <Alert type="warning" message="Não há veículos disponíveis para locação no momento." />
            )}
            <form onSubmit={salvar}>
              <div className="row">
                <div className="col-md-6">
                  <Select
                    label="Cliente"
                    name="clienteId"
                    value={locacao.clienteId}
                    options={opcoesCliente}
                    onChange={(e) => setLocacao({ ...locacao, clienteId: e.target.value })}
                    error={erros.clienteId}
                  />
                </div>
                <div className="col-md-6">
                  <Select
                    label="Veículo disponível"
                    name="veiculoId"
                    value={locacao.veiculoId}
                    options={opcoesVeiculo}
                    onChange={(e) => setLocacao({ ...locacao, veiculoId: e.target.value })}
                    error={erros.veiculoId}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Data de retirada"
                    name="dataRetirada"
                    type="datetime-local"
                    value={locacao.dataRetirada}
                    onChange={(e) => setLocacao({ ...locacao, dataRetirada: e.target.value })}
                    error={erros.dataRetirada}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Devolução prevista"
                    name="dataDevolucaoPrevista"
                    type="datetime-local"
                    value={locacao.dataDevolucaoPrevista}
                    onChange={(e) =>
                      setLocacao({ ...locacao, dataDevolucaoPrevista: e.target.value })
                    }
                    error={erros.dataDevolucaoPrevista}
                  />
                </div>
              </div>

              <Card titulo="Resumo do valor">
                <p className="mb-1">Valor da diária: {formatarMoeda(valorDiaria)}</p>
                <p className="mb-1">Número de diárias: {diarias}</p>
                <p className="mb-0 fw-bold fs-5">Valor previsto: {formatarMoeda(valorPrevisto)}</p>
              </Card>

              <Card titulo="Vistoria de retirada">
                <div className="row">
                  <div className="col-md-6">
                    <Input
                      label="Km de retirada"
                      name="kmRetirada"
                      type="number"
                      value={veiculoSelecionado?.kmRodado ?? 0}
                      onChange={() => undefined}
                      disabled
                    />
                  </div>
                  <div className="col-md-6">
                    <Select
                      label="Nível de combustível"
                      name="nivelCombustivel"
                      value={nivelCombustivel}
                      options={opcoesCombustivel}
                      onChange={(e) => mudarCombustivel(e.target.value)}
                    />
                  </div>
                </div>
                <TextArea
                  label="Observações"
                  name="observacoes"
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  rows={3}
                  placeholder="Ex.: arranhão leve na porta traseira direita"
                />
              </Card>

              <div className="d-flex gap-2">
                <Button label="Registrar locação" type="submit" variant="success" />
                <Button label="Cancelar" variant="secondary" onClick={() => navigate("/locacoes")} />
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}