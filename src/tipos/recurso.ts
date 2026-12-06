export type Direcao = 'asc' | 'desc';

export interface Pagina<T> {
    dados: T[];
    total: number;
    pagina: number;
    limite: number;
}
