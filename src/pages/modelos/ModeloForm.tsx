import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import type { Categoria } from "../../models/Categoria";
import type { Marca } from "../../models/Marca";
import { modeloInicial } from "../../models/Modelo";
import type { Modelo } from "../../models/Modelo";
import { categoriaService } from "../../service/categoriaService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";

interface ErrosModelo {
  nome?: string;
  ano?: string;
  marcaId?: string;
  categoriaId?: string;
}

export default function ModeloForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [modelo, setModelo] = useState<Modelo>(modeloInicial);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [erros, setErros] = useState<ErrosModelo>({});
  const [erroGeral, setErroGeral] = useState("");

  useEffect(() => {
    async function carregar() {
      try {
        const [listaMarcas, listaCategorias] = await Promise.all([
          marcaService.listar(),
          categoriaService.listar(),
        ]);
        setMarcas(listaMarcas);
        setCategorias(listaCategorias);
        if (id) {
          setModelo(await modeloService.buscarPorId(id));
        }
      } catch {
        setErroGeral("Não foi possível carregar os dados do formulário.");
      }
    }
    carregar();
  }, [id]);

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nome = modelo.nome.trim();
    const anoAtual = new Date().getFullYear();
    const novosErros: ErrosModelo = {};

    if (nome === "") {
      novosErros.nome = "Informe o nome do modelo.";
    }
    if (modelo.ano < 1990 || modelo.ano > anoAtual + 1) {
      novosErros.ano = `Informe um ano entre 1990 e ${anoAtual + 1}.`;
    }
    if (modelo.marcaId === "") {
      novosErros.marcaId = "Selecione a marca.";
    }
    if (modelo.categoriaId === "") {
      novosErros.categoriaId = "Selecione a categoria.";
    }

    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      return;
    }

    try {
      const modeloParaSalvar: Modelo = { ...modelo, nome };
      if (id) {
        await modeloService.atualizar(id, modeloParaSalvar);
      } else {
        await modeloService.criar(modeloParaSalvar);
      }
      navigate("/modelos", { state: { mensagem: "Modelo salvo com sucesso!" } });
    } catch {
      setErroGeral("Não foi possível salvar o modelo.");
    }
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-md-6">
          <Card titulo={id ? "Editar modelo" : "Novo modelo"}>
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            <form onSubmit={salvar}>
              <Input
                label="Nome"
                name="nome"
                value={modelo.nome}
                onChange={(e) => setModelo({ ...modelo, nome: e.target.value })}
                placeholder="Ex.: Gol"
                error={erros.nome}
              />
              <Input
                label="Ano"
                name="ano"
                type="number"
                value={modelo.ano}
                onChange={(e) => setModelo({ ...modelo, ano: Number(e.target.value) })}
                error={erros.ano}
              />
              <Select
                label="Marca"
                name="marcaId"
                value={modelo.marcaId}
                options={marcas.map((marca) => ({ value: marca.id ?? "", label: marca.nome }))}
                onChange={(e) => setModelo({ ...modelo, marcaId: e.target.value })}
                error={erros.marcaId}
              />
              <Select
                label="Categoria"
                name="categoriaId"
                value={modelo.categoriaId}
                options={categorias.map((categoria) => ({
                  value: categoria.id ?? "",
                  label: categoria.nome,
                }))}
                onChange={(e) => setModelo({ ...modelo, categoriaId: e.target.value })}
                error={erros.categoriaId}
              />
              <div className="d-flex gap-2">
                <Button label="Salvar" type="submit" variant="success" />
                <Button label="Cancelar" variant="secondary" onClick={() => navigate("/modelos")} />
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}