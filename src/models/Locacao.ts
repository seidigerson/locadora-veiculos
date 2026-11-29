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

export const textoStatusLocacao: Record<StatusLocacao, string> = {
  ABERTA: "Aberta",
  FINALIZADA: "Finalizada",
  CANCELADA: "Cancelada",
};

export const corStatusLocacao: Record<StatusLocacao, string> = {
  ABERTA: "primary",
  FINALIZADA: "success",
  CANCELADA: "secondary",
};

export function formatarDataHora(valor: string): string {
  return new Date(valor).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export function agoraParaInput(diasAFrente = 0): string {
  const data = new Date();
  data.setDate(data.getDate() + diasAFrente);
  const dia = data.toLocaleDateString("sv-SE");
  const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${dia}T${hora}`;
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatarData(data: string): string {
  return new Date(data.length === 10 ? `${data}T00:00:00` : data).toLocaleDateString("pt-BR");
}