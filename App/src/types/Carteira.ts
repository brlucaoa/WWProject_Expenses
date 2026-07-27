export interface Carteira  {
  id: number;
  nome: string;
  TipoCarteira: 'Comum';
  situacao: 'Ativa' | 'Inativa';
  saldo: number;
  id_usuario_criador: number;
  nome_criador?: string;
}