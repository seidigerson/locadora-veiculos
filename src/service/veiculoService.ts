import type { Veiculo } from "../models/Veiculo";
import { criarServico } from "./crud";

export const veiculoService = criarServico<Veiculo>("/veiculos");