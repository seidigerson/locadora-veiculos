import type { Cliente } from "../models/Cliente";
import { criarServico } from "./crud";

export const clienteService = criarServico<Cliente>("/clientes");