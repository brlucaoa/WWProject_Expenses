export interface Usuario {
    id: number;
    nome: string;
    email: string;
    senha?: string;
    contato: string;
    data_cadastro: string;
    situacao: 'Ativo' | 'Inativo';
    tipo: 'Comum' | 'Admin';
}