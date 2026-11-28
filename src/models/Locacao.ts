export type StatusLocacao = "ABERTA" | "FINALIZADA" | "CANCELADA";

export interface Locacao {
  id?: string;
  dataRetirada: string;
  dataDevolucaoPrevista: string;
  dataDevolucaoReal?: string;
  kmRetirada: number;
  kmDevolucao?: number;
  valorTotal: number;
  status: StatusLocacao;
  clienteId: string;
  veiculoId: string;
}

export const locacaoInicial: Locacao = {
  dataRetirada: "",
  dataDevolucaoPrevista: "",
  kmRetirada: 0,
  valorTotal: 0,
  status: "ABERTA",
  clienteId: "",
  veiculoId: "",
};

export function calcularDiarias(dataRetirada: string, dataFinal: string): number {
  const inicio = new Date(dataRetirada).getTime();
  const fim = new Date(dataFinal).getTime();
  if (isNaN(inicio) || isNaN(fim) || fim <= inicio) {
    return 0;
  }
  return Math.ceil((fim - inicio) / 86400000);
}

export function calcularValorLocacao(
  dataRetirada: string,
  dataFinal: string,
  valorDiaria: number
): number {
  return calcularDiarias(dataRetirada, dataFinal) * valorDiaria;
}