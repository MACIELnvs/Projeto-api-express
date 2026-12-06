// Lê o código de erro conhecido do Prisma (P2002, P2003, P2025...) sem depender de classes internas
export function codigoPrisma(erro: unknown): string | undefined {
    if (typeof erro === 'object' && erro !== null && 'code' in erro && typeof erro.code === 'string') {
        return erro.code;
    }
    return undefined;
}
