export interface Cliente {
  id?: string;
  nome: string;
  cpf: string;
  cnh: string;
  validadeCnh: string;
  telefone: string;
  email: string;
  endereco: string;
}

export const clienteInicial: Cliente = {
  nome: "",
  cpf: "",
  cnh: "",
  validadeCnh: "",
  telefone: "",
  email: "",
  endereco: "",
};

export function cnhVencida(validadeCnh: string): boolean {
  return new Date(validadeCnh).getTime() < new Date().setHours(0, 0, 0, 0);
}

export function apenasNumeros(texto: string): string {
  return texto.replace(/\D/g, "");
}

export function formatarCpf(cpf: string): string {
  const numeros = apenasNumeros(cpf);
  return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}