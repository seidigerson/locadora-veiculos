import type { Categoria } from "../models/Categoria";
import { criarServico } from "./crud";

export const categoriaService = criarServico<Categoria>("/categorias");