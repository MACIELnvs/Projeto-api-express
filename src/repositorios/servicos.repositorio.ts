import { banco } from '../config/banco';
import type { Prisma } from '../generated/prisma/client';
import { ErroNegocio } from '../erros/erro-negocio';
import {
    CampoOrdenacaoServico, DadosServico, DadosServicoParcial, EstatisticasServicos,
    FiltrosServico, Servico,
} from '../tipos/servico';
import { Direcao, Pagina } from '../tipos/recurso';
import { codigoPrisma } from './erros-prisma';

type RegistroServico = Prisma.ServicoGetPayload<{}>;

// Mapeia o registro do banco (Decimal, enum do Prisma) para a interface da aplicação
function paraServico(registro: RegistroServico): Servico {
    return {
        id: registro.id,
        nome: registro.nome,
        preco: registro.preco.toNumber(),
        duracaoMinutos: registro.duracaoMinutos,
        porteAnimal: registro.porteAnimal,
        descricao: registro.descricao,
        ativo: registro.ativo,
        criadoEm: registro.criadoEm,
        atualizadoEm: registro.atualizadoEm,
    };
}

function ordenacao(campo: CampoOrdenacaoServico, direcao: Direcao): Prisma.ServicoOrderByWithRelationInput {
    switch (campo) {
        case 'nome': return { nome: direcao };
        case 'preco': return { preco: direcao };
        case 'duracaoMinutos': return { duracaoMinutos: direcao };
        case 'criadoEm': return { criadoEm: direcao };
    }
}

function montarWhere(filtros: FiltrosServico): Prisma.ServicoWhereInput {
    return {
        // MySQL compara texto sem diferenciar maiúsculas/minúsculas (collation padrão)
        OR: filtros.busca !== undefined
            ? [{ nome: { contains: filtros.busca } }, { descricao: { contains: filtros.busca } }]
            : undefined,
        porteAnimal: filtros.porteAnimal,
        ativo: filtros.ativo,
        preco: { gte: filtros.precoMin, lte: filtros.precoMax },
    };
}

// Filtra, ordena e pagina no banco (where, orderBy, skip, take e count)
export async function pesquisar(filtros: FiltrosServico): Promise<Pagina<Servico>> {
    const where = montarWhere(filtros);
    const orderBy: Prisma.ServicoOrderByWithRelationInput[] = [{ id: 'asc' }];
    if (filtros.ordem !== undefined) {
        orderBy.unshift(ordenacao(filtros.ordem, filtros.direcao));
    }

    const [registros, total] = await banco.$transaction([
        banco.servico.findMany({
            where,
            orderBy,
            skip: (filtros.pagina - 1) * filtros.limite,
            take: filtros.limite,
        }),
        banco.servico.count({ where }),
    ]);

    return {
        dados: registros.map(paraServico),
        total,
        pagina: filtros.pagina,
        limite: filtros.limite,
    };
}

export async function buscar(id: number): Promise<Servico | undefined> {
    const registro = await banco.servico.findUnique({ where: { id } });
    return registro ? paraServico(registro) : undefined;
}

export async function buscarPorNome(nome: string): Promise<Servico | undefined> {
    const registro = await banco.servico.findUnique({ where: { nome } });
    return registro ? paraServico(registro) : undefined;
}

export async function criar(dados: DadosServico): Promise<Servico> {
    try {
        const registro = await banco.servico.create({
            data: {
                nome: dados.nome,
                preco: dados.preco,
                duracaoMinutos: dados.duracaoMinutos,
                porteAnimal: dados.porteAnimal,
                descricao: dados.descricao,
                ativo: dados.ativo,
            },
        });
        return paraServico(registro);
    } catch (erro) {
        throw traduzirErro(erro);
    }
}

// Atualiza apenas os campos informados (campos undefined são ignorados pelo Prisma)
export async function atualizar(id: number, dados: DadosServicoParcial): Promise<Servico | undefined> {
    try {
        const registro = await banco.servico.update({
            where: { id },
            data: {
                nome: dados.nome,
                preco: dados.preco,
                duracaoMinutos: dados.duracaoMinutos,
                porteAnimal: dados.porteAnimal,
                descricao: dados.descricao,
                ativo: dados.ativo,
            },
        });
        return paraServico(registro);
    } catch (erro) {
        if (codigoPrisma(erro) === 'P2025') {
            return undefined; // registro não existe
        }
        throw traduzirErro(erro);
    }
}

export async function substituir(id: number, dados: DadosServico): Promise<Servico | undefined> {
    return atualizar(id, dados);
}

export async function remover(id: number): Promise<boolean> {
    try {
        await banco.servico.delete({ where: { id } });
        return true;
    } catch (erro) {
        if (codigoPrisma(erro) === 'P2025') {
            return false;
        }
        throw traduzirErro(erro);
    }
}

export async function estatisticas(): Promise<EstatisticasServicos> {
    const [total, ativos, medias, pequenos, medios, grandes] = await banco.$transaction([
        banco.servico.count(),
        banco.servico.count({ where: { ativo: true } }),
        banco.servico.aggregate({ _avg: { preco: true, duracaoMinutos: true } }),
        banco.servico.count({ where: { porteAnimal: 'pequeno' } }),
        banco.servico.count({ where: { porteAnimal: 'medio' } }),
        banco.servico.count({ where: { porteAnimal: 'grande' } }),
    ]);

    return {
        total,
        ativos,
        inativos: total - ativos,
        precoMedio: medias._avg.preco?.toNumber() ?? 0,
        duracaoMediaMinutos: medias._avg.duracaoMinutos ?? 0,
        porPorte: { pequeno: pequenos, medio: medios, grande: grandes },
    };
}

// Corridas entre a checagem do service e a gravação: o banco é a última barreira
function traduzirErro(erro: unknown): unknown {
    switch (codigoPrisma(erro)) {
        case 'P2002':
            return new ErroNegocio('conflito', 'Já existe um serviço com este nome');
        case 'P2003':
            return new ErroNegocio('conflito', 'Serviço possui agendamentos e não pode ser removido');
        default:
            return erro;
    }
}
