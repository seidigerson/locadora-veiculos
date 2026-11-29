import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Checkbox } from "../../components/Checkbox";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { veiculoInicial } from "../../models/Veiculo";
import type { Veiculo } from "../../models/Veiculo";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

interface ErrosVeiculo {
  chassi?: string;
  placa?: string;
  anoFabricacao?: string;
  cor?: string;
  kmRodado?: string;
  modeloId?: string;
}

export default function VeiculoForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [veiculo, setVeiculo] = useState<Veiculo>(veiculoInicial);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [erros, setErros] = useState<ErrosVeiculo>({});
  const [erroGeral, setErroGeral] = useState("");

  useEffect(() => {
    async function carregar() {
      try {
        const [listaModelos, listaMarcas] = await Promise.all([
          modeloService.listar(),
          marcaService.listar(),
        ]);
        setModelos(listaModelos);
        setMarcas(listaMarcas);
        if (id) {
          setVeiculo(await veiculoService.buscarPorId(id));
        }
      } catch {
        setErroGeral("Não foi possível carregar os dados do formulário.");
      }
    }
    carregar();
  }, [id]);

  const opcoesModelo = modelos.map((modelo) => {
    const marca = marcas.find((item) => item.id === modelo.marcaId);
    return { value: modelo.id ?? "", label: `${marca?.nome ?? ""} ${modelo.nome}` };
  });

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const chassi = veiculo.chassi.trim().toUpperCase();
    const placa = veiculo.placa.trim().toUpperCase().replace("-", "");
    const cor = veiculo.cor.trim();
    const anoAtual = new Date().getFullYear();
    const novosErros: ErrosVeiculo = {};

    if (chassi.length !== 17) {
      novosErros.chassi = "O chassi deve ter 17 caracteres.";
    }
    if (placa.length !== 7) {
      novosErros.placa = "A placa deve ter 7 caracteres (ex.: ABC1D23).";
    }
    if (cor === "") {
      novosErros.cor = "Informe a cor.";
    }
    if (veiculo.anoFabricacao < 1990 || veiculo.anoFabricacao > anoAtual + 1) {
      novosErros.anoFabricacao = `Informe um ano entre 1990 e ${anoAtual + 1}.`;
    }
    if (veiculo.kmRodado < 0) {
      novosErros.kmRodado = "O km não pode ser negativo.";
    }
    if (veiculo.modeloId === "") {
      novosErros.modeloId = "Selecione o modelo.";
    }

    try {
      const todos = await veiculoService.listar();
      const outros = todos.filter((item) => item.id !== id);
      if (outros.some((item) => item.chassi.toUpperCase() === chassi)) {
        novosErros.chassi = "Já existe um veículo com esse chassi.";
      }
      if (outros.some((item) => item.placa.toUpperCase() === placa)) {
        novosErros.placa = "Já existe um veículo com essa placa.";
      }

      setErros(novosErros);
      if (Object.keys(novosErros).length > 0) {
        return;
      }

      const veiculoParaSalvar: Veiculo = {
        ...veiculo,
        chassi,
        placa,
        cor,
        foto: veiculo.foto?.trim() ?? "",
      };
      if (id) {
        await veiculoService.atualizar(id, veiculoParaSalvar);
      } else {
        await veiculoService.criar(veiculoParaSalvar);
      }
      navigate("/veiculos", { state: { mensagem: "Veículo salvo com sucesso!" } });
    } catch {
      setErroGeral("Não foi possível salvar o veículo.");
    }
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-lg-8">
          <Card titulo={id ? "Editar veículo" : "Novo veículo"}>
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            <form onSubmit={salvar}>
              <div className="row">
                <div className="col-md-6">
                  <Select
                    label="Modelo"
                    name="modeloId"
                    value={veiculo.modeloId}
                    options={opcoesModelo}
                    onChange={(e) => setVeiculo({ ...veiculo, modeloId: e.target.value })}
                    error={erros.modeloId}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Cor"
                    name="cor"
                    value={veiculo.cor}
                    onChange={(e) => setVeiculo({ ...veiculo, cor: e.target.value })}
                    placeholder="Ex.: Prata"
                    error={erros.cor}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Placa"
                    name="placa"
                    value={veiculo.placa}
                    onChange={(e) => setVeiculo({ ...veiculo, placa: e.target.value })}
                    placeholder="ABC1D23"
                    error={erros.placa}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Chassi"
                    name="chassi"
                    value={veiculo.chassi}
                    onChange={(e) => setVeiculo({ ...veiculo, chassi: e.target.value })}
                    placeholder="17 caracteres"
                    error={erros.chassi}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Ano de fabricação"
                    name="anoFabricacao"
                    type="number"
                    value={veiculo.anoFabricacao}
                    onChange={(e) =>
                      setVeiculo({ ...veiculo, anoFabricacao: Number(e.target.value) })
                    }
                    error={erros.anoFabricacao}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Km rodado"
                    name="kmRodado"
                    type="number"
                    min={0}
                    value={veiculo.kmRodado}
                    onChange={(e) => setVeiculo({ ...veiculo, kmRodado: Number(e.target.value) })}
                    error={erros.kmRodado}
                  />
                </div>
              </div>

              <Input
                label="Foto (caminho da imagem)"
                name="foto"
                value={veiculo.foto ?? ""}
                onChange={(e) => setVeiculo({ ...veiculo, foto: e.target.value })}
                placeholder="/carros/gol/gol1.jpg"
              />
              {veiculo.foto && (
                <img
                  src={veiculo.foto}
                  alt="Pré-visualização do veículo"
                  className="img-fluid rounded mb-3"
                  style={{ maxHeight: 200 }}
                />
              )}

              <Checkbox
                label="Veículo em manutenção"
                name="emManutencao"
                checked={veiculo.emManutencao ?? false}
                onChange={(e) => setVeiculo({ ...veiculo, emManutencao: e.target.checked })}
              />

              <div className="d-flex gap-2">
                <Button label="Salvar" type="submit" variant="success" />
                <Button label="Cancelar" variant="secondary" onClick={() => navigate("/veiculos")} />
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}