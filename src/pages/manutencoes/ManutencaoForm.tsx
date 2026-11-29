import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Checkbox } from "../../components/Checkbox";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { manutencaoInicial } from "../../models/Manutencao";
import type { Manutencao } from "../../models/Manutencao";
import type { Modelo } from "../../models/Modelo";
import type { Veiculo } from "../../models/Veiculo";
import { manutencaoService } from "../../service/manutencaoService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface ErrosManutencao {
  data?: string;
  descricao?: string;
  valor?: string;
  veiculoId?: string;
}

export default function ManutencaoForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [manutencao, setManutencao] = useState<Manutencao>({
    ...manutencaoInicial,
    data: new Date().toLocaleDateString("sv-SE"),
    veiculoId: params.get("veiculoId") ?? "",
  });
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [colocarEmManutencao, setColocarEmManutencao] = useState(false);
  const [erros, setErros] = useState<ErrosManutencao>({});
  const [erroGeral, setErroGeral] = useState("");

  useEffect(() => {
    async function carregar() {
      try {
        const [listaVeiculos, listaModelos] = await Promise.all([
          veiculoService.listar(),
          modeloService.listar(),
        ]);
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);
        if (id) {
          setManutencao(await manutencaoService.buscarPorId(id));
        }
      } catch {
        setErroGeral("Não foi possível carregar os dados do formulário.");
      }
    }
    carregar();
  }, [id]);

  const opcoesVeiculo = veiculos.map((veiculo) => {
    const modelo = modelos.find((item) => item.id === veiculo.modeloId);
    return { value: veiculo.id ?? "", label: `${veiculo.placa} - ${modelo?.nome ?? ""}` };
  });

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const descricao = manutencao.descricao.trim();
    const novosErros: ErrosManutencao = {};

    if (manutencao.data === "") {
      novosErros.data = "Informe a data.";
    }
    if (descricao === "") {
      novosErros.descricao = "Informe a descrição do serviço.";
    }
    if (manutencao.valor <= 0) {
      novosErros.valor = "Informe um valor maior que zero.";
    }
    if (manutencao.veiculoId === "") {
      novosErros.veiculoId = "Selecione o veículo.";
    }

    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      return;
    }

    try {
      const manutencaoParaSalvar: Manutencao = { ...manutencao, descricao };
      if (id) {
        await manutencaoService.atualizar(id, manutencaoParaSalvar);
      } else {
        await manutencaoService.criar(manutencaoParaSalvar);
      }

      if (colocarEmManutencao) {
        const veiculo = veiculos.find((item) => item.id === manutencao.veiculoId);
        if (veiculo?.id) {
          await veiculoService.atualizar(veiculo.id, { ...veiculo, emManutencao: true });
        }
      }

      navigate(`/manutencoes?veiculoId=${manutencao.veiculoId}`, {
        state: { mensagem: "Manutenção salva com sucesso!" },
      });
    } catch {
      setErroGeral("Não foi possível salvar a manutenção.");
    }
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-md-6">
          <Card titulo={id ? "Editar manutenção" : "Nova manutenção"}>
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            <form onSubmit={salvar}>
              <Select
                label="Veículo"
                name="veiculoId"
                value={manutencao.veiculoId}
                options={opcoesVeiculo}
                onChange={(e) => setManutencao({ ...manutencao, veiculoId: e.target.value })}
                error={erros.veiculoId}
              />
              <Input
                label="Data"
                name="data"
                type="date"
                value={manutencao.data}
                onChange={(e) => setManutencao({ ...manutencao, data: e.target.value })}
                error={erros.data}
              />
              <Input
                label="Descrição"
                name="descricao"
                value={manutencao.descricao}
                onChange={(e) => setManutencao({ ...manutencao, descricao: e.target.value })}
                placeholder="Ex.: Troca de óleo e filtros"
                error={erros.descricao}
              />
              <Input
                label="Valor (R$)"
                name="valor"
                type="number"
                min={0}
                value={manutencao.valor}
                onChange={(e) => setManutencao({ ...manutencao, valor: Number(e.target.value) })}
                error={erros.valor}
              />
              {!id && (
                <Checkbox
                  label="Marcar o veículo como em manutenção"
                  name="colocarEmManutencao"
                  checked={colocarEmManutencao}
                  onChange={(e) => setColocarEmManutencao(e.target.checked)}
                />
              )}
              <div className="d-flex gap-2">
                <Button label="Salvar" type="submit" variant="success" />
                <Button
                  label="Cancelar"
                  variant="secondary"
                  onClick={() => navigate("/manutencoes")}
                />
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}