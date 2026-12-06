import { StatusHttp } from "../tipos/http";


export class ErroHttp extends Error {
    readonly status: StatusHttp;

    constructor(status: StatusHttp, mensagem: string){
        super(mensagem);
        this.name = 'ErroHttp';
        this.status = status;
    }
}