import type { Pagamento } from "../models/Pagamento";
import { criarServico } from "./crud";

export const pagamentoService = criarServico<Pagamento>("/pagamentos");