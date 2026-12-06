import { NextFunction, Request, Response } from 'express';
import { ErroHttp } from '../erros/erro-http';
import { ErroNegocio, TipoErroNegocio } from '../erros/erro-negocio';
import { StatusHttp } from '../tipos/http';
import { ambiente } from '../config/ambiente';

const STATUS_POR_TIPO: Record<TipoErroNegocio, StatusHttp> = {
    invalido: StatusHttp.EntidadeInvalida,
    conflito: StatusHttp.Conflito,
    nao_encontrado: StatusHttp.NaoEncontrado,
};

function temCampo<T extends string>(erro: unknown, campo: T): erro is Record<T, unknown> {
    return typeof erro === 'object' && erro !== null && campo in erro;
}

// Único ponto da aplicação que monta respostas de erro (sempre JSON)
export function tratarErros(erro: unknown, req: Request, res: Response, next: NextFunction): void {
    // Se a resposta já começou a ser enviada, deixa o Express encerrar a conexão
    if (res.headersSent) {
        next(erro);
        return;
    }

    if (erro instanceof ErroHttp) {
        res.status(erro.status).json({ erro: erro.message });
        return;
    }

    if (erro instanceof ErroNegocio) {
        res.status(STATUS_POR_TIPO[erro.tipo]).json({ erro: erro.message });
        return;
    }

    // Erros do express.json(): JSON malformado e corpo maior que LIMITE_CORPO
    if (temCampo(erro, 'type') && erro.type === 'entity.parse.failed') {
        res.status(StatusHttp.RequisicaoInvalida).json({ erro: 'JSON malformado no corpo da requisição' });
        return;
    }
    if (temCampo(erro, 'type') && erro.type === 'entity.too.large') {
        res.status(StatusHttp.ConteudoMuitoGrande).json({ erro: 'Corpo da requisição maior que o permitido' });
        return;
    }

    console.error(erro);
    if (ambiente.emProducao) {
        res.status(StatusHttp.ErroInterno).json({ erro: 'Erro interno do servidor' });
        return;
    }
    res.status(StatusHttp.ErroInterno).json({
        erro: 'Erro interno do servidor',
        detalhe: String(erro),
    });
}
