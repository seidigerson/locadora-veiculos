import type { Marca } from "../models/Marca";
import { criarServico } from "./crud";

export const marcaService = criarServico<Marca>("/marcas");