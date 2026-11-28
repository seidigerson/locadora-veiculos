import type { Locacao } from "../models/Locacao";
import { criarServico } from "./crud";

export const locacaoService = criarServico<Locacao>("/locacoes");