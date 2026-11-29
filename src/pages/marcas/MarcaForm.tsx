import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { marcaInicial } from "../../models/Marca";
import type { Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";

export default function MarcaForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [marca, setMarca] = useState<Marca>(marcaInicial);
  const [erroNome, setErroNome] = useState("");
  const [erroGeral, setErroGeral] = useState("");

  async function carregar(idMarca: string) {
    try {
      setMarca(await marcaService.buscarPorId(idMarca));
    } catch {
      setErroGeral("Não foi possível carregar a marca.");
    }
  }

  useEffect(() => {
    if (id) {
      carregar(id);
    }
  }, [id]);

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nome = marca.nome.trim();

    if (nome === "") {
      setErroNome("Informe o nome da marca.");
      return;
    }

    try {
      const marcas = await marcaService.listar();
      const repetida = marcas.some(
        (item) => item.nome.toLowerCase() === nome.toLowerCase() && item.id !== id
      );
      if (repetida) {
        setErroNome("Já existe uma marca com esse nome.");
        return;
      }

      const marcaParaSalvar: Marca = { ...marca, nome };
      if (id) {
        await marcaService.atualizar(id, marcaParaSalvar);
      } else {
        await marcaService.criar(marcaParaSalvar);
      }
      navigate("/marcas", { state: { mensagem: "Marca salva com sucesso!" } });
    } catch {
      setErroGeral("Não foi possível salvar a marca.");
    }
  }

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-md-6">
          <Card titulo={id ? "Editar marca" : "Nova marca"}>
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            <form onSubmit={salvar}>
              <Input
                label="Nome"
                name="nome"
                value={marca.nome}
                onChange={(e) => setMarca({ ...marca, nome: e.target.value })}
                placeholder="Ex.: Volkswagen"
                error={erroNome}
              />
              <div className="d-flex gap-2">
                <Button label="Salvar" type="submit" variant="success" />
                <Button label="Cancelar" variant="secondary" onClick={() => navigate("/marcas")} />
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}