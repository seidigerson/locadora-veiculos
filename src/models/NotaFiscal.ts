export interface NotaFiscal {
  id?: string;
  numero: string;
  serie: string;
  dataEmissao: string;
  valor: number;
  locacaoId: string;
}

export const notaFiscalInicial: NotaFiscal = {
  numero: "",
  serie: "1",
  dataEmissao: "",
  valor: 0,
  locacaoId: "",
};

export function gerarNumeroNotaFiscal(notas: NotaFiscal[]): string {
  const maior = notas.reduce((maiorAtual, nota) => {
    const numero = Number(nota.numero);
    return isNaN(numero) ? maiorAtual : Math.max(maiorAtual, numero);
  }, 0);
  return String(maior + 1).padStart(6, "0");
}