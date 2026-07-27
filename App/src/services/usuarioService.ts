import api from './api';
import { Usuario } from '../types/Usuarios';

export const usuarioService = {
  listar: async (): Promise<Usuario[]> => {
    const response = await api.get<{ data: Usuario[] }>('/usuarios');
    return response.data.data;
  },

  buscar: (id: number) =>
    api.get<Usuario>(`/usuarios/${id}`),

  criar: (usuario: Partial<Usuario>) =>
    api.post('/usuarios', usuario),

  atualizar: (
    id: number,
    usuario: Partial<Usuario>
  ) =>
    api.put(`/usuarios/${id}`, usuario),

  excluir: (id: number) =>
    api.delete(`/usuarios/${id}`),
};