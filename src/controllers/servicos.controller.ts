// Controller: só traduz HTTP (lê a requisição, chama o service e monta a resposta).
import { Request, Response } from 'express';
import { ErroHttp } from '../erros/erro-http';
import * as servico from '../services/servicos.service';
import { StatusHttp } from '../tipos/http';
import { FiltrosServico } from '../tipos/servico';
import { lerId, lerInteiro, lerNumero, lerTexto } from '../validacao/leitura';
import {
    ehCampoOrdenacaoServico, lerPorte, lerServicoEntrada, lerServicoEntradaParcial,
} from '../validacao/servico.validacao';

type RequisicaoComId = Request<{ id: string }>;

const LIMITE_MAXIMO = 100;
const PAGINA_MAXIMA = 1_000_000;

function obterId(req: RequisicaoComId): number {
    const id = lerId(req.params.id);
    if (id === undefined) {
        throw new ErroHttp(StatusHttp.RequisicaoInvalida, 'Id inválido');
    }
    return id;
}

// Lê pagina e limite da query string ou lança 400
function obterPaginacao(query: Request['query']): { pagina: number; limite: number } {
    const pagina = lerInteiro(query.pagina, 1);
    const limite = lerInteiro(query.limite, 10);
    if (pagina === undefined || limite === undefined || limite > LIMITE_MAXIMO || pagina > PAGINA_MAXIMA) {
        throw new ErroHttp(StatusHttp.RequisicaoInvalida,
            `pagina e limite devem ser inteiros positivos (limite máximo: ${LIMITE_MAXIMO})`);
    }
    return { pagina, limite };
}

// Lê e valida a query string da listagem ou lança 400
function obterFiltros(query: Request['query']): FiltrosServico {
    const { pagina, limite } = obterPaginacao(query);
    const precoMin = lerNumero(query.precoMin);
    const precoMax = lerNumero(query.precoMax);
    const ordem = lerTexto(query.ordem);
    const direcao = lerTexto(query.direcao) ?? 'asc';
    const textoPorte = lerTexto(query.porte);
    const textoAtivo = lerTexto(query.ativo);

    if (Number.isNaN(precoMin) || Number.isNaN(precoMax)) {
        throw new ErroHttp(StatusHttp.RequisicaoInvalida, 'precoMin e precoMax devem ser números');
    }
    if (ordem !== undefined && !ehCampoOrdenacaoServico(ordem)) {
        throw new ErroHttp(StatusHttp.RequisicaoInvalida, 'ordem deve ser nome, preco, duracaoMinutos ou criadoEm');
    }
    if (direcao !== 'asc' && direcao !== 'desc') {
        throw new ErroHttp(StatusHttp.RequisicaoInvalida, 'direcao deve ser asc ou desc');
    }
    const porteAnimal = textoPorte === undefined ? undefined : lerPorte(textoPorte);
    if (textoPorte !== undefined && porteAnimal === undefined) {
        throw new ErroHttp(StatusHttp.RequisicaoInvalida, 'porte deve ser pequeno, medio ou grande');
    }
    if (textoAtivo !== undefined && textoAtivo !== 'true' && textoAtivo !== 'false') {
        throw new ErroHttp(StatusHttp.RequisicaoInvalida, 'ativo deve ser true ou false');
    }

    return {
        busca: lerTexto(query.busca),
        porteAnimal,
        ativo: textoAtivo === undefined ? undefined : textoAtivo === 'true',
        precoMin,
        precoMax,
        ordem,
        direcao,
        pagina,
        limite,
    };
}

export async function listar(req: Request, res: Response): Promise<void> {
    const resultado = await servico.listar(obterFiltros(req.query));
    res.status(StatusHttp.OK).json(resultado);
}

export async function estatisticas(req: Request, res: Response): Promise<void> {
    res.status(StatusHttp.OK).json(await servico.estatisticas());
}

export async function buscar(req: RequisicaoComId, res: Response): Promise<void> {
    res.status(StatusHttp.OK).json(await servico.buscar(obterId(req)));
}

export async function listarAgendamentos(req: RequisicaoComId, res: Response): Promise<void> {
    const id = obterId(req);
    const { pagina, limite } = obterPaginacao(req.query);
    res.status(StatusHttp.OK).json(await servico.listarAgendamentos(id, pagina, limite));
}

export async function criar(req: Request, res: Response): Promise<void> {
    const entrada = lerServicoEntrada(req.body);
    if (entrada === undefined) {
        throw new ErroHttp(StatusHttp.EntidadeInvalida,
            'Campos obrigatórios: nome (texto), preco (número), duracaoMinutos (número) e porteAnimal (texto)');
    }
    const novo = await servico.criar(entrada);
    res.status(StatusHttp.Criado).location(`/servicos/${novo.id}`).json(novo);
}

export async function substituir(req: RequisicaoComId, res: Response): Promise<void> {
    const id = obterId(req);
    const entrada = lerServicoEntrada(req.body);
    if (entrada === undefined) {
        throw new ErroHttp(StatusHttp.EntidadeInvalida,
            'Campos obrigatórios: nome (texto), preco (número), duracaoMinutos (número) e porteAnimal (texto)');
    }
    res.status(StatusHttp.OK).json(await servico.substituir(id, entrada));
}

export async function atualizar(req: RequisicaoComId, res: Response): Promise<void> {
    const id = obterId(req);
    const entrada = lerServicoEntradaParcial(req.body);
    if (entrada === undefined) {
        throw new ErroHttp(StatusHttp.EntidadeInvalida, 'Campos com tipo inválido');
    }
    res.status(StatusHttp.OK).json(await servico.atualizar(id, entrada));
}

export async function remover(req: RequisicaoComId, res: Response): Promise<void> {
    await servico.remover(obterId(req));
    res.status(StatusHttp.SemConteudo).end();
}
