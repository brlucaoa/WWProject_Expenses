import api from './api';
import { Despesa } from '../types/Despesa';

interface DespesasResponse {
  data: Despesa[];
  total_entradas: number;
  total_saidas: number;
  saldo: number;
}

export const despesaService = {
  listar: async (carteiraId: number): Promise<DespesasResponse> => {
    const response = await api.get<DespesasResponse>('/despesas', {
      params: { carteira_id: carteiraId },
    });
    return response.data;
  },

  buscar: (id: number) =>
    api.get<Despesa>(`/despesas/${id}`),

  criar: (despesa: Partial<Despesa>) =>
    api.post('/despesas', despesa),

  atualizar: (
    id: number,
    despesa: Partial<Despesa>
  ) =>
    api.put(`/despesas/${id}`, despesa),

  excluir: (id: number) =>
    api.delete(`/despesas/${id}`),
};