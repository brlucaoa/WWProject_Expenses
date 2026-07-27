import api from './api';
import { Carteira } from '../types/Carteira';

function filtrarPorUsuario(carteiras: Carteira[]): Carteira[] {
  const usuarioId = Number(localStorage.getItem('usuario_id'));
  const usuarioTipo = localStorage.getItem('usuario_tipo');
  if (usuarioTipo === 'Admin') return carteiras;
  return carteiras.filter(c => c.id_usuario_criador === usuarioId);
}

export const carteiraService = {
  listar: async (): Promise<Carteira[]> => {
    const response = await api.get('/carteiras');
    return filtrarPorUsuario(response.data.data);
  },

  buscar: (id: number) =>
    api.get<Carteira>(`/carteiras/${id}`),

  criar: (carteira: Partial<Carteira>) =>
    api.post('/carteiras', carteira),

  atualizar: (
    id: number,
    carteira: Partial<Carteira>
  ) =>
    api.put(`/carteiras/${id}`, carteira),

  excluir: (id: number) =>
    api.delete(`/carteiras/${id}`),
};