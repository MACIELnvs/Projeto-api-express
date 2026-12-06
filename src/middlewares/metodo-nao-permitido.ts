import { Request, Response } from "express";
import { ErroHttp } from "../erros/erro-http";
import { StatusHttp } from "../tipos/http";

export function metodoNaoPermitido(req: Request, res: Response): void {
    throw new ErroHttp(StatusHttp.MetodoNaoPermitido,
        `Método ${req.method} não permitido nesta URI`);
}
