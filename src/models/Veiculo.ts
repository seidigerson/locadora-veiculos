import type { Locacao } from "./Locacao";
export type StatusVeiculo = "DISPONIVEL" | "LOCADO" | "MANUTENCAO";

export interface Veiculo {
  id?: string;
  chassi: string;
  placa: string;
  anoFabricacao: number;
  cor: string;
  kmRodado: number;
  modeloId: string;
  foto?: string;
  emManutencao?: boolean;
}

export const veiculoInicial: Veiculo = {
  chassi: "",
  placa: "",
  anoFabricacao: new Date().getFullYear(),
  cor: "",
  kmRodado: 0,
  modeloId: "",
  foto: "",
  emManutencao: false,
};

export function descobrirStatusVeiculo(veiculo: Veiculo, locacoes: Locacao[]): StatusVeiculo {
  if (veiculo.emManutencao) {
    return "MANUTENCAO";
  }
  const locado = locacoes.some(
    (locacao) => locacao.veiculoId === veiculo.id && locacao.status === "ABERTA"
  );
  return locado ? "LOCADO" : "DISPONIVEL";
}

export const textoStatusVeiculo: Record<StatusVeiculo, string> = {
  DISPONIVEL: "Disponível",
  LOCADO: "Locado",
  MANUTENCAO: "Em manutenção",
};

export const corStatusVeiculo: Record<StatusVeiculo, string> = {
  DISPONIVEL: "success",
  LOCADO: "danger",
  MANUTENCAO: "warning",
};