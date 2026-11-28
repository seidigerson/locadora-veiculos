import type { Vistoria } from "../models/Vistoria";
import { criarServico } from "./crud";

export const vistoriaService = criarServico<Vistoria>("/vistorias");