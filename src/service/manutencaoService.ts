import type { Manutencao } from "../models/Manutencao";
import { criarServico } from "./crud";

export const manutencaoService = criarServico<Manutencao>("/manutencoes");