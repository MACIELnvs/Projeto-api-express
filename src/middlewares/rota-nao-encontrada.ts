import { Request, Response } from "express";
import { ErroHttp } from "../erros/erro-http";
import { StatusHttp } from "../tipos/http";

export function rotaNaoEncontrada(req: Request, res: Response): void {
    throw new ErroHttp(StatusHttp.NaoEncontrado,
        `Rota ${req.method} ${req.path} não encontrada`);
}