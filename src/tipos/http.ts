export enum StatusHttp {
    OK = 200,
    Criado = 201,
    SemConteudo = 204,
    RequisicaoInvalida = 400,
    NaoEncontrado = 404,
    MetodoNaoPermitido = 405,
    Conflito = 409,
    ConteudoMuitoGrande = 413,
    TipoNaoSuportado = 415,
    EntidadeInvalida = 422,
    ErroInterno = 500,
}
