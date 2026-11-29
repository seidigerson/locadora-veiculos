import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import type { Coluna } from "../../components/Table";
import { apenasNumeros, cnhVencida } from "../../models/Cliente";
import type { Cliente } from "../../models/Cliente";
import { clienteService } from "../../service/clienteService";
import { locacaoService } from "../../service/locacaoService";

interface Mensagem {
  tipo: "success" | "danger";
  texto: string;
}

function formatarData(data: string): string {
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

const colunas: Coluna<Cliente>[] = [
  { titulo: "Nome", render: (cliente) => cliente.nome },
  { titulo: "CPF", render: (cliente) => cliente.cpf },
  { titulo: "CNH", render: (cliente) => cliente.cnh },
  {
    titulo: "Validade da CNH",
    render: (cliente) => (
      <>
        {formatarData(cliente.validadeCnh)}{" "}
        <span className={`badge text-bg-${cnhVencida(cliente.validadeCnh) ? "danger" : "success"}`}>
          {cnhVencida(cliente.validadeCnh) ? "Vencida" : "Válida"}
        </span>
      </>
    ),
  },
  { titulo: "Telefone", render: (cliente) => cliente.telefone },
  { titulo: "E-mail", render: (cliente) => cliente.email },
];

export default function ClienteList() {
  const navigate = useNavigate();
  const location = useLocation();
  const textoInicial = (location.state as { mensagem?: string } | null)?.mensagem;

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [busca, setBusca] = useState("");
  const [mensagem, setMensagem] = useState<Mensagem | null>(
    textoInicial ? { tipo: "success", texto: textoInicial } : null
  );
  const [clienteParaExcluir, setClienteParaExcluir] = useState<Cliente | null>(null);

  async function carregar() {
    try {
      setClientes(await clienteService.listar());
    } catch {
      setMensagem({ tipo: "danger", texto: "Não foi possível carregar os clientes." });
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const termo = busca.trim().toLowerCase();
  const termoNumeros = apenasNumeros(busca);
  const clientesFiltrados = clientes.filter(
    (cliente) =>
      termo === "" ||
      cliente.nome.toLowerCase().includes(termo) ||
      (termoNumeros !== "" && apenasNumeros(cliente.cpf).includes(termoNumeros))
  );

  async function confirmarExclusao() {
    const id = clienteParaExcluir?.id;
    if (!clienteParaExcluir || !id) {
      return;
    }
    try {
      const locacoes = await locacaoService.listar();
      const temLocacoes = locacoes.some((locacao) => locacao.clienteId === id);
      if (temLocacoes) {
        setMensagem({
          tipo: "danger",
          texto: `Não é possível excluir o cliente ${clienteParaExcluir.nome}, pois existem locações vinculadas a ele.`,
        });
      } else {
        await clienteService.excluir(id);
        setMensagem({ tipo: "success", texto: "Cliente excluído com sucesso!" });
        await carregar();
      }
    } catch {
      setMensagem({ tipo: "danger", texto: "Erro ao excluir o cliente." });
    }
    setClienteParaExcluir(null);
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Clientes</h2>
        <Button label="Novo cliente" variant="success" onClick={() => navigate("/clientes/novo")} />
      </div>

      {mensagem && <Alert type={mensagem.tipo} message={mensagem.texto} />}

      <div className="row">
        <div className="col-md-5">
          <Input
            label="Buscar por nome ou CPF"
            name="busca"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Digite para filtrar"
          />
        </div>
      </div>

      <Table
        columns={colunas}
        data={clientesFiltrados}
        onEditar={(cliente) => navigate(`/clientes/editar/${cliente.id}`)}
        onExcluir={(cliente) => setClienteParaExcluir(cliente)}
      />

      <Modal
        show={clienteParaExcluir !== null}
        title="Confirmar exclusão"
        onClose={() => setClienteParaExcluir(null)}
        onConfirm={confirmarExclusao}
        textoConfirmar="Excluir"
      >
        Deseja realmente excluir o cliente {clienteParaExcluir?.nome}?
      </Modal>
    </div>
  );
}