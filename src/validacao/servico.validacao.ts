import {
    CampoOrdenacaoServico, PORTES_ANIMAL, PorteAnimal,
    ServicoEntrada, ServicoEntradaParcial,
} from '../tipos/servico';

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
    return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function ehTextoOpcional(valor: unknown): boolean {
    return valor === undefined || valor === null || typeof valor === 'string';
}

// Lê o corpo do POST/PUT campo a campo. Devolve undefined se faltar campo ou o tipo estiver errado.
// Campos desconhecidos são descartados: nunca repassamos o req.body inteiro.
export function lerServicoEntrada(valor: unknown): ServicoEntrada | undefined {
    if (!ehObjeto(valor)) {
        return undefined;
    }
    const { nome, preco, duracaoMinutos, porteAnimal, descricao, ativo } = valor;
    if (
        typeof nome !== 'string' ||
        typeof preco !== 'number' ||
        typeof duracaoMinutos !== 'number' ||
        typeof porteAnimal !== 'string' ||
        !ehTextoOpcional(descricao) ||
        (ativo !== undefined && typeof ativo !== 'boolean')
    ) {
        return undefined;
    }
    return {
        nome,
        preco,
        duracaoMinutos,
        porteAnimal,
        descricao: descricao as string | null | undefined,
        ativo,
    };
}

// Lê o corpo do PATCH: qualquer subconjunto dos campos, desde que com o tipo certo
export function lerServicoEntradaParcial(valor: unknown): ServicoEntradaParcial | undefined {
    if (!ehObjeto(valor)) {
        return undefined;
    }
    const { nome, preco, duracaoMinutos, porteAnimal, descricao, ativo } = valor;
    if (
        (nome !== undefined && typeof nome !== 'string') ||
        (preco !== undefined && typeof preco !== 'number') ||
        (duracaoMinutos !== undefined && typeof duracaoMinutos !== 'number') ||
        (porteAnimal !== undefined && typeof porteAnimal !== 'string') ||
        !ehTextoOpcional(descricao) ||
        (ativo !== undefined && typeof ativo !== 'boolean')
    ) {
        return undefined;
    }
    return {
        nome,
        preco,
        duracaoMinutos,
        porteAnimal,
        descricao: descricao as string | null | undefined,
        ativo,
    };
}

// Aceita "pequeno", "medio" ou "médio" (qualquer caixa) e devolve o valor padronizado
export function lerPorte(texto: string): PorteAnimal | undefined {
    const normalizado = texto
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    return PORTES_ANIMAL.find((porte) => porte === normalizado);
}

const CAMPOS_ORDENACAO_SERVICO: string[] = ['nome', 'preco', 'duracaoMinutos', 'criadoEm'];

export function ehCampoOrdenacaoServico(valor: string): valor is CampoOrdenacaoServico {
    return CAMPOS_ORDENACAO_SERVICO.includes(valor);
}
