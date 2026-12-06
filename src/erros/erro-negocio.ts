// Tipos de violação de regra de negócio. O tratarErros converte cada tipo em status HTTP.
export type TipoErroNegocio = 'invalido' | 'conflito' | 'nao_encontrado';

// Lançado pelos services (e pelos repositórios em corridas de unicidade).
// Não conhece HTTP: só descreve o que deu errado no negócio.
export class ErroNegocio extends Error {
    readonly tipo: TipoErroNegocio;

    constructor(tipo: TipoErroNegocio, mensagem: string) {
        super(mensagem);
        this.name = 'ErroNegocio';
        this.tipo = tipo;
    }
}
