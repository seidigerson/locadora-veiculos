import type { Contrato } from "../models/Contrato";
import { criarServico } from "./crud";

export const contratoService = criarServico<Contrato>("/contratos");