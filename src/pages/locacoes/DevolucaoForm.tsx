import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import type { Categoria } from "../../models/Categoria";
import {
  agoraParaInput,
  calcularDiarias,
  formatarDataHora,
  formatarMoeda,
} from "../../models/Locacao";
import type { Locacao } from "../../models/Locacao";
import type { Modelo } from "../../models/Modelo";
import type { Veiculo } from "../../models/Veiculo";
import { ehNivelCombustivel, niveisCombustivel, vistoriaInicial } from "../../models/Vistoria";
import type { NivelCombustivel } from "../../models/Vistoria";
import { categoriaService } from "../../service/categoriaService";
import { locacaoService } from "../../service/locacaoService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

interface ErrosDevolucao {
  dataDevolucaoReal?: string;
  kmDevolucao?: string;
}

export default function DevolucaoForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [dataDevolucaoReal, setDataDevolucaoReal] = useState(agoraParaInput());
  const [kmDevolucao, setKmDevolucao] = useState(0);
  const [nivelCombustivel, setNivelCombustivel] = useState<NivelCombustivel>("CHEIO");
  const [observacoes, setObservacoes] = useState("");
  const [erros, setErros] = useState<ErrosDevolucao>({});
  const [erroGeral, setErroGeral] = useState("");

  useEffect(() => {
    async function carregar(idLocacao: string) {
      try {
        const locacaoCarregada = await locacaoService.buscarPorId(idLocacao);
        const [veiculoCarregado, listaModelos, listaCategorias] = await Promise.all([
          veiculoService.buscarPorId(locacaoCarregada.veiculoId),
          modeloService.listar(),
          categoriaService.listar(),
        ]);
        setLocacao(locacaoCarregada);
        setVeiculo(veiculoCarregado);
        setModelos(listaModelos);
        setCategorias(listaCategorias);
        setKmDevolucao(locacaoCarregada.kmRetirada);
        if (locacaoCarregada.status !== "ABERTA") {
          setErroGeral("Esta locação não está aberta, por isso não aceita devolução.");
        }
      } catch {
        setErroGeral("Não foi possível carregar a locação.");
      }
    }
    if (id) {
      carregar(id);
    }
  }, [id]);

  const modelo = modelos.find((item) => item.id === veiculo?.modeloId);
  const categoria = categorias.find((item) => item.id === modelo?.categoriaId);
  const valorDiaria = categoria?.valorLocacao ?? 0;
  const diariasReais = locacao ? calcularDiarias(locacao.dataRetirada, dataDevolucaoReal) : 0;
  const valorFinal = diariasReais * valorDiaria;

  function mudarCombustivel(valor: string) {
    if (ehNivelCombustivel(valor)) {
      setNivelCombustivel(valor);
    }
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id || !locacao || !veiculo) {
      return;
    }

    const novosErros: ErrosDevolucao = {};
    if (dataDevolucaoReal === "") {
      novosErros.dataDevolucaoReal = "Informe a data de devolução.";
    } else if (new Date(dataDevolucaoReal).getTime() <= new Date(locacao.dataRetirada).getTime()) {
      novosErros.dataDevolucaoReal = "A devolução deve ser depois da retirada.";
    }
    if (kmDevolucao < locacao.kmRetirada) {
      novosErros.kmDevolucao = `O km de devolução não pode ser menor que o de retirada (${locacao.kmRetirada}).`;
    }

    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      return;
    }

    try {
      await vistoriaService.criar({
        ...vistoriaInicial,
        tipo: "DEVOLUCAO",
        data: dataDevolucaoReal,
        km: kmDevolucao,
        nivelCombustivel,
        observacoes: observacoes.trim(),
        locacaoId: id,
      });

      await locacaoService.atualizar(id, {
        ...locacao,
        dataDevolucaoReal,
        kmDevolucao,
        valorTotal: valorFinal,
        status: "FINALIZADA",
      });

      if (veiculo.id) {
        await veiculoService.atualizar(veiculo.id, { ...veiculo, kmRodado: kmDevolucao });
      }

      navigate(`/locacoes/${id}`, {
        state: { mensagem: "Devolução registrada e locação finalizada!" },
      });
    } catch {
      setErroGeral("Não foi possível registrar a devolução.");
    }
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-lg-8">
          <Card titulo={`Devolução da locação ${id ?? ""}`}>
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            {locacao && locacao.status === "ABERTA" && (
              <form onSubmit={salvar}>
                <div className="row">
                  <div className="col-md-6">
                    <Input
                      label="Data de devolução real"
                      name="dataDevolucaoReal"
                      type="datetime-local"
                      value={dataDevolucaoReal}
                      onChange={(e) => setDataDevolucaoReal(e.target.value)}
                      error={erros.dataDevolucaoReal}
                    />
                  </div>
                  <div className="col-md-6">
                    <Input
                      label={`Km de devolução (retirada: ${locacao.kmRetirada})`}
                      name="kmDevolucao"
                      type="number"
                      min={locacao.kmRetirada}
                      value={kmDevolucao}
                      onChange={(e) => setKmDevolucao(Number(e.target.value))}
                      error={erros.kmDevolucao}
                    />
                  </div>
                  <div className="col-md-6">
                    <Select
                      label="Nível de combustível"
                      name="nivelCombustivel"
                      value={nivelCombustivel}
                      options={niveisCombustivel.map((nivel) => ({ value: nivel, label: nivel }))}
                      onChange={(e) => mudarCombustivel(e.target.value)}
                    />
                  </div>
                </div>
                <TextArea
                  label="Observações da vistoria de devolução"
                  name="observacoes"
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  rows={3}
                  placeholder="Ex.: veículo devolvido sem avarias"
                />

                <Card titulo="Resumo do valor">
                  <p className="mb-1">Retirada: {formatarDataHora(locacao.dataRetirada)}</p>
                  <p className="mb-1">
                    Devolução prevista: {formatarDataHora(locacao.dataDevolucaoPrevista)}
                  </p>
                  <p className="mb-1">Valor previsto: {formatarMoeda(locacao.valorTotal)}</p>
                  <p className="mb-1">
                    Diárias usadas: {diariasReais} × {formatarMoeda(valorDiaria)}
                  </p>
                  <p className="mb-0 fw-bold fs-5">Valor final: {formatarMoeda(valorFinal)}</p>
                </Card>

                <div className="d-flex gap-2">
                  <Button label="Finalizar locação" type="submit" variant="success" />
                  <Button
                    label="Voltar"
                    variant="secondary"
                    onClick={() => navigate(`/locacoes/${id}`)}
                  />
                </div>
              </form>
            )}
            {locacao && locacao.status !== "ABERTA" && (
              <Button label="Voltar" variant="secondary" onClick={() => navigate(`/locacoes/${id}`)} />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}