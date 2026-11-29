import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { apenasNumeros, clienteInicial, cnhVencida, formatarCpf } from "../../models/Cliente";
import type { Cliente } from "../../models/Cliente";
import { clienteService } from "../../service/clienteService";

interface ErrosCliente {
  nome?: string;
  cpf?: string;
  cnh?: string;
  validadeCnh?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
}

export default function ClienteForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [cliente, setCliente] = useState<Cliente>(clienteInicial);
  const [erros, setErros] = useState<ErrosCliente>({});
  const [erroGeral, setErroGeral] = useState("");

  useEffect(() => {
    async function carregar(idCliente: string) {
      try {
        setCliente(await clienteService.buscarPorId(idCliente));
      } catch {
        setErroGeral("Não foi possível carregar o cliente.");
      }
    }
    if (id) {
      carregar(id);
    }
  }, [id]);

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nome = cliente.nome.trim();
    const cpf = apenasNumeros(cliente.cpf);
    const cnh = apenasNumeros(cliente.cnh);
    const telefone = cliente.telefone.trim();
    const email = cliente.email.trim();
    const endereco = cliente.endereco.trim();
    const novosErros: ErrosCliente = {};

    if (nome === "") {
      novosErros.nome = "Informe o nome.";
    }
    if (cpf.length !== 11) {
      novosErros.cpf = "O CPF deve ter 11 números.";
    }
    if (cnh.length !== 11) {
      novosErros.cnh = "A CNH deve ter 11 números.";
    }
    if (cliente.validadeCnh === "") {
      novosErros.validadeCnh = "Informe a validade da CNH.";
    }
    if (apenasNumeros(telefone).length < 10) {
      novosErros.telefone = "Informe o telefone com DDD.";
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      novosErros.email = "Informe um e-mail válido.";
    }
    if (endereco === "") {
      novosErros.endereco = "Informe o endereço.";
    }

    try {
      const todos = await clienteService.listar();
      const outros = todos.filter((item) => item.id !== id);
      if (outros.some((item) => apenasNumeros(item.cpf) === cpf)) {
        novosErros.cpf = "Já existe um cliente com esse CPF.";
      }
      if (outros.some((item) => apenasNumeros(item.cnh) === cnh)) {
        novosErros.cnh = "Já existe um cliente com essa CNH.";
      }

      setErros(novosErros);
      if (Object.keys(novosErros).length > 0) {
        return;
      }

      const clienteParaSalvar: Cliente = {
        ...cliente,
        nome,
        cpf: formatarCpf(cpf),
        cnh,
        telefone,
        email,
        endereco,
      };
      if (id) {
        await clienteService.atualizar(id, clienteParaSalvar);
      } else {
        await clienteService.criar(clienteParaSalvar);
      }
      navigate("/clientes", { state: { mensagem: "Cliente salvo com sucesso!" } });
    } catch {
      setErroGeral("Não foi possível salvar o cliente.");
    }
  }

  const cnhEstaVencida = cliente.validadeCnh !== "" && cnhVencida(cliente.validadeCnh);

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-lg-8">
          <Card titulo={id ? "Editar cliente" : "Novo cliente"}>
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            <form onSubmit={salvar}>
              <div className="row">
                <div className="col-md-8">
                  <Input
                    label="Nome"
                    name="nome"
                    value={cliente.nome}
                    onChange={(e) => setCliente({ ...cliente, nome: e.target.value })}
                    placeholder="Nome completo"
                    error={erros.nome}
                  />
                </div>
                <div className="col-md-4">
                  <Input
                    label="CPF"
                    name="cpf"
                    value={cliente.cpf}
                    onChange={(e) => setCliente({ ...cliente, cpf: e.target.value })}
                    placeholder="000.000.000-00"
                    error={erros.cpf}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="CNH"
                    name="cnh"
                    value={cliente.cnh}
                    onChange={(e) => setCliente({ ...cliente, cnh: e.target.value })}
                    placeholder="11 números"
                    error={erros.cnh}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Validade da CNH"
                    name="validadeCnh"
                    type="date"
                    value={cliente.validadeCnh}
                    onChange={(e) => setCliente({ ...cliente, validadeCnh: e.target.value })}
                    error={erros.validadeCnh}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="Telefone"
                    name="telefone"
                    type="tel"
                    value={cliente.telefone}
                    onChange={(e) => setCliente({ ...cliente, telefone: e.target.value })}
                    placeholder="(62) 99999-9999"
                    error={erros.telefone}
                  />
                </div>
                <div className="col-md-6">
                  <Input
                    label="E-mail"
                    name="email"
                    type="email"
                    value={cliente.email}
                    onChange={(e) => setCliente({ ...cliente, email: e.target.value })}
                    placeholder="nome@email.com"
                    error={erros.email}
                  />
                </div>
              </div>
              <Input
                label="Endereço"
                name="endereco"
                value={cliente.endereco}
                onChange={(e) => setCliente({ ...cliente, endereco: e.target.value })}
                placeholder="Rua, número, cidade"
                error={erros.endereco}
              />

              {cnhEstaVencida && (
                <Alert
                  type="warning"
                  message="Esta CNH está vencida. O cliente não poderá fazer locações."
                />
              )}

              <div className="d-flex gap-2">
                <Button label="Salvar" type="submit" variant="success" />
                <Button label="Cancelar" variant="secondary" onClick={() => navigate("/clientes")} />
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}