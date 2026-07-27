export interface Despesa {
  id: number;
  tipo: 'Entrada' | 'Saida';
  descricao: string;
  valor: number;
  categoria: string;
  data_lancamento: string;
  id_criador: number;
  Id_carteira: number;
}
