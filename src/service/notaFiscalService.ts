import type { NotaFiscal } from "../models/NotaFiscal";
import { criarServico } from "./crud";

export const notaFiscalService = criarServico<NotaFiscal>("/notasFiscais");