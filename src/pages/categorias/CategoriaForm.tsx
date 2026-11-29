import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { categoriaInicial } from "../../models/Categoria";
import type { Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";

export default function CategoriaForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categoria, setCategoria] = useState<Categoria>(categoriaInicial);
  const [erroNome, setErroNome] = useState("");
  const [erroValor, setErroValor] = useState("");
  const [erroGeral, setErroGeral] = useState("");

  async function carregar(idCategoria: string) {
    try {
      setCategoria(await categoriaService.buscarPorId(idCategoria));
    } catch {
      setErroGeral("Não foi possível carregar a categoria.");
    }
  }

  useEffect(() => {
    if (id) {
      carregar(id);
    }
  }, [id]);

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nome = categoria.nome.trim();
    let valido = true;

    if (nome === "") {
      setErroNome("Informe o nome da categoria.");
      valido = false;
    } else {
      setErroNome("");
    }

    if (categoria.valorLocacao <= 0) {
      setErroValor("Informe um valor de diária maior que zero.");
      valido = false;
    } else {
      setErroValor("");
    }

    if (!valido) {
      return;
    }

    try {
      const categorias = await categoriaService.listar();
      const repetida = categorias.some(
        (item) => item.nome.toLowerCase() === nome.toLowerCase() && item.id !== id
      );
      if (repetida) {
        setErroNome("Já existe uma categoria com esse nome.");
        return;
      }

      const categoriaParaSalvar: Categoria = { ...categoria, nome };
      if (id) {
        await categoriaService.atualizar(id, categoriaParaSalvar);
      } else {
        await categoriaService.criar(categoriaParaSalvar);
      }
      navigate("/categorias", { state: { mensagem: "Categoria salva com sucesso!" } });
    } catch {
      setErroGeral("Não foi possível salvar a categoria.");
    }
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-md-6">
          <Card titulo={id ? "Editar categoria" : "Nova categoria"}>
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            <form onSubmit={salvar}>
              <Input
                label="Nome"
                name="nome"
                value={categoria.nome}
                onChange={(e) => setCategoria({ ...categoria, nome: e.target.value })}
                placeholder="Ex.: Econômico"
                error={erroNome}
              />
              <Input
                label="Valor da diária (R$)"
                name="valorLocacao"
                type="number"
                min={0}
                value={categoria.valorLocacao}
                onChange={(e) =>
                  setCategoria({ ...categoria, valorLocacao: Number(e.target.value) })
                }
                error={erroValor}
              />
              <div className="d-flex gap-2">
                <Button label="Salvar" type="submit" variant="success" />
                <Button
                  label="Cancelar"
                  variant="secondary"
                  onClick={() => navigate("/categorias")}
                />
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}