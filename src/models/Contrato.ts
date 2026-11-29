export interface Contrato {
  id?: string;
  numero: string;
  dataEmissao: string;
  termos: string;
  locacaoId: string;
}

export const contratoInicial: Contrato = {
  numero: "",
  dataEmissao: "",
  termos: "",
  locacaoId: "",
};

export const termosContrato =
  "A Resenha Cars loca o veículo ao cliente conforme as condições abaixo. " +
  "O veículo deve ser devolvido na data prevista, com o mesmo nível de combustível da retirada. " +
  "Atrasos geram cobrança de diárias adicionais. " +
  "Multas e danos ocorridos durante o período são de responsabilidade do cliente. " +
  "O cliente declara estar com a CNH válida.";

export function gerarNumeroContrato(contratos: Contrato[]): string {
  const ano = new Date().getFullYear();
  const maior = contratos.reduce((maiorAtual, contrato) => {
    const sequencia = Number(contrato.numero.split("-")[2]);
    return isNaN(sequencia) ? maiorAtual : Math.max(maiorAtual, sequencia);
  }, 0);
  return `CT-${ano}-${String(maior + 1).padStart(4, "0")}`;
}