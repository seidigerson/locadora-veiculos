export type FormaPagamento = "PIX" | "CARTAO" | "DINHEIRO" | "BOLETO";
export type StatusPagamento = "PENDENTE" | "PAGO" | "CANCELADO";

export interface Pagamento {
  id?: string;
  data: string;
  valor: number;
  forma: FormaPagamento;
  status: StatusPagamento;
  locacaoId: string;
}

export const pagamentoInicial: Pagamento = {
  data: "",
  valor: 0,
  forma: "PIX",
  status: "PAGO",
  locacaoId: "",
};

export const formasPagamento: FormaPagamento[] = ["PIX", "CARTAO", "DINHEIRO", "BOLETO"];
export const listaStatusPagamento: StatusPagamento[] = ["PENDENTE", "PAGO", "CANCELADO"];

export const textoFormaPagamento: Record<FormaPagamento, string> = {
  PIX: "Pix",
  CARTAO: "Cartão",
  DINHEIRO: "Dinheiro",
  BOLETO: "Boleto",
};

export const textoStatusPagamento: Record<StatusPagamento, string> = {
  PENDENTE: "Pendente",
  PAGO: "Pago",
  CANCELADO: "Cancelado",
};

export const corStatusPagamento: Record<StatusPagamento, string> = {
  PENDENTE: "warning",
  PAGO: "success",
  CANCELADO: "secondary",
};

export function ehFormaPagamento(valor: string): valor is FormaPagamento {
  return formasPagamento.some((forma) => forma === valor);
}

export function ehStatusPagamento(valor: string): valor is StatusPagamento {
  return listaStatusPagamento.some((status) => status === valor);
}