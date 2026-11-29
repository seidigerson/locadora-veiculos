import { useEffect, useState } from "react";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import type { Categoria } from "../models/Categoria";
import type { Locacao } from "../models/Locacao";
import type { Marca } from "../models/Marca";
import type { Modelo } from "../models/Modelo";
import { descobrirStatusVeiculo } from "../models/Veiculo";
import type { StatusVeiculo, Veiculo } from "../models/Veiculo";
import { categoriaService } from "../service/categoriaService";
import { locacaoService } from "../service/locacaoService";
import { marcaService } from "../service/marcaService";
import { modeloService } from "../service/modeloService";
import { veiculoService } from "../service/veiculoService";

const textoStatus: Record<StatusVeiculo, string> = {
  DISPONIVEL: "Disponível",
  LOCADO: "Locado",
  MANUTENCAO: "Em manutenção",
};

const corStatus: Record<StatusVeiculo, string> = {
  DISPONIVEL: "success",
  LOCADO: "danger",
  MANUTENCAO: "warning",
};

export default function Home() {
  const [listaMarcas, setListaMarcas] = useState<Marca[]>([]);
  const [listaCategorias, setListaCategorias] = useState<Categoria[]>([]);
  const [listaModelos, setListaModelos] = useState<Modelo[]>([]);
  const [listaVeiculos, setListaVeiculos] = useState<Veiculo[]>([]);
  const [listaLocacoes, setListaLocacoes] = useState<Locacao[]>([]);
  const [modeloSelecionadoId, setModeloSelecionadoId] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregar() {
      try {
        const [marcas, categorias, modelos, veiculos, locacoes] = await Promise.all([
          marcaService.listar(),
          categoriaService.listar(),
          modeloService.listar(),
          veiculoService.listar(),
          locacaoService.listar(),
        ]);
        setListaMarcas(marcas);
        setListaCategorias(categorias);
        setListaModelos(modelos);
        setListaVeiculos(veiculos);
        setListaLocacoes(locacoes);
        if (modelos.length > 0) {
          setModeloSelecionadoId(modelos[0].id ?? "");
        }
      } catch {
        setErro("Não foi possível carregar os dados. Verifique se o servidor está rodando (npm run server).");
      }
    }
    carregar();
  }, []);

  const modeloSelecionado = listaModelos.find((modelo) => modelo.id === modeloSelecionadoId);
  const marcaDoModelo = listaMarcas.find((marca) => marca.id === modeloSelecionado?.marcaId);
  const categoriaDoModelo = listaCategorias.find(
    (categoria) => categoria.id === modeloSelecionado?.categoriaId
  );
  const veiculosDoModelo = listaVeiculos.filter(
    (veiculo) => veiculo.modeloId === modeloSelecionadoId
  );

  return (
    <div className="container py-4">
      <div className="text-center mb-4">
        <h1 className="fw-bold">Resenha Cars</h1>
        <p className="text-muted">Escolha um modelo para ver os carros da frota</p>
      </div>

      {erro && <Alert type="danger" message={erro} />}

      <div className="row">
        <div className="col-md-3 mb-4">
          <Card titulo="Modelos">
            {listaMarcas.map((marca) => {
              const modelosDaMarca = listaModelos.filter((modelo) => modelo.marcaId === marca.id);
              if (modelosDaMarca.length === 0) {
                return null;
              }
              return (
                <div key={marca.id}>
                  <h6 className="text-muted mt-3">{marca.nome}</h6>
                  <div className="d-grid gap-2">
                    {modelosDaMarca.map((modelo) => (
                      <Button
                        key={modelo.id}
                        label={modelo.nome}
                        variant={modelo.id === modeloSelecionadoId ? "primary" : "secondary"}
                        onClick={() => setModeloSelecionadoId(modelo.id ?? "")}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </Card>
        </div>

        <div className="col-md-9">
          {modeloSelecionado && (
            <div className="mb-3">
              <h3 className="mb-0">
                {marcaDoModelo?.nome} {modeloSelecionado.nome}
              </h3>
              <p className="text-muted">
                {categoriaDoModelo?.nome} ·{" "}
                {categoriaDoModelo?.valorLocacao.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}{" "}
                por dia
              </p>
            </div>
          )}

          <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3">
            {veiculosDoModelo.map((veiculo) => {
              const status = descobrirStatusVeiculo(veiculo, listaLocacoes);
              return (
                <div className="col" key={veiculo.id}>
                  <div className="card h-100 shadow-sm">
                    {veiculo.foto ? (
                      <img
                        src={veiculo.foto}
                        alt={`${modeloSelecionado?.nome} ${veiculo.cor}`}
                        className="card-img-top"
                        style={{ height: 160, objectFit: "cover" }}
                      />
                    ) : (
                      <div
                        className="bg-secondary-subtle d-flex align-items-center justify-content-center"
                        style={{ height: 160 }}
                      >
                        Sem foto
                      </div>
                    )}
                    <div className="card-body">
                      <h6 className="card-title">{veiculo.cor}</h6>
                      <p className="card-text small mb-2">
                        Placa {veiculo.placa}
                        <br />
                        {veiculo.kmRodado.toLocaleString("pt-BR")} km
                      </p>
                      <span className={`badge text-bg-${corStatus[status]}`}>
                        {textoStatus[status]}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}