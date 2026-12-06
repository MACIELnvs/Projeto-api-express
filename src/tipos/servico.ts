import { Direcao } from './recurso';

export const PORTES_ANIMAL = ['pequeno', 'medio', 'grande'] as const;
export type PorteAnimal = (typeof PORTES_ANIMAL)[number];

// Serviço como a aplicação enxerga (preco já convertido de Decimal para number)
export interface Servico {
    readonly id: number;
    nome: string;
    preco: number;
    duracaoMinutos: number;
    porteAnimal: PorteAnimal;
    descricao: string | null;
    ativo: boolean;
    readonly criadoEm: Date;
    readonly atualizadoEm: Date;
}

// Corpo aceito em POST/PUT: porteAnimal ainda é texto livre e será validado no service
export interface ServicoEntrada {
    nome: string;
    preco: number;
    duracaoMinutos: number;
    porteAnimal: string;
    descricao?: string | null;
    ativo?: boolean;
}

export type ServicoEntradaParcial = Partial<ServicoEntrada>;

// Dados já validados, prontos para gravar
export interface DadosServico {
    nome: string;
    preco: number;
    duracaoMinutos: number;
    porteAnimal: PorteAnimal;
    descricao: string | null;
    ativo: boolean;
}

export type DadosServicoParcial = Partial<DadosServico>;

export type CampoOrdenacaoServico = 'nome' | 'preco' | 'duracaoMinutos' | 'criadoEm';

export interface FiltrosServico {
    busca?: string;
    porteAnimal?: PorteAnimal;
    ativo?: boolean;
    precoMin?: number;
    precoMax?: number;
    ordem?: CampoOrdenacaoServico;
    direcao: Direcao;
    pagina: number;
    limite: number;
}

export interface EstatisticasServicos {
    total: number;
    ativos: number;
    inativos: number;
    precoMedio: number;
    duracaoMediaMinutos: number;
    porPorte: Record<PorteAnimal, number>;
}
