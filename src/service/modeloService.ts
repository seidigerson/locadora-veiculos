import type { Modelo } from "../models/Modelo";
import { criarServico } from "./crud";

export const modeloService = criarServico<Modelo>("/modelos");