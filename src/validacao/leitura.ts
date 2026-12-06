const MAIOR_INT = 2_147_483_647; // limite do INT do MySQL

// Converte o texto do parâmetro em um id válido (inteiro positivo)
export function lerId(texto: string): number | undefined {
    const id = Number(texto);
    return Number.isInteger(id) && id > 0 && id <= MAIOR_INT ? id : undefined;
}

// Aceita apenas texto simples e não vazio (ignora listas e ausência)
export function lerTexto(valor: unknown): string | undefined {
    return typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : undefined;
}

// undefined se ausente; NaN se presente mas não numérico
export function lerNumero(valor: unknown): number | undefined {
    const texto = lerTexto(valor);
    return texto === undefined ? undefined : Number(texto);
}

// valor padrão se ausente; undefined se não for inteiro positivo
export function lerInteiro(valor: unknown, padrao: number): number | undefined {
    const texto = lerTexto(valor);
    return texto === undefined ? padrao : lerId(texto);
}
