import { api } from "./api";

export function criarServico<T>(rota: string) {
  return {
    listar: async (): Promise<T[]> => (await api.get<T[]>(rota)).data,
    buscarPorId: async (id: string): Promise<T> =>
      (await api.get<T>(`${rota}/${id}`)).data,
    criar: async (obj: T): Promise<T> => (await api.post<T>(rota, obj)).data,
    atualizar: async (id: string, obj: T): Promise<T> =>
      (await api.put<T>(`${rota}/${id}`, obj)).data,
    excluir: async (id: string): Promise<void> => {
      await api.delete(`${rota}/${id}`);
    },
  };
}