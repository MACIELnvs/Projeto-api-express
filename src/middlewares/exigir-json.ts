import { NextFunction, Request, Response } from 'express';
import { ErroHttp } from '../erros/erro-http';
import { StatusHttp } from '../tipos/http';

// Rejeita (415) corpos que não sejam application/json. A resposta é montada pelo tratarErros.
export function exigirJson(req: Request, res: Response, next: NextFunction): void {
    if (!req.is('application/json')) {
        next(new ErroHttp(StatusHttp.TipoNaoSuportado,
            'O corpo deve ser enviado com Content-Type: application/json'));
        return;
    }
    next();
}
