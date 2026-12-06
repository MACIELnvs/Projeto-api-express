import dotenv from 'dotenv';

// Lê o arquivo .env da raiz do projeto e preenche o process.env
dotenv.config({ quiet: true });

// Devolve o valor da variável ou interrompe a inicialização
function obrigatoria(nome: string): string {
    const valor = process.env[nome];
    if (valor === undefined || valor.trim() === '') {
        throw new Error(`Variável de ambiente obrigatória ausente: ${nome}`);
    }
    return valor;
}

function lerPorta(): number {
    const porta = Number(obrigatoria('PORTA'));
    if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
        throw new Error('PORTA deve ser um número inteiro entre 1 e 65535');
    }
    return porta;
}

const AMBIENTES_VALIDOS = ['development', 'production', 'test'];

function lerNodeEnv(): string {
    const valor = process.env.NODE_ENV ?? 'development';
    if (!AMBIENTES_VALIDOS.includes(valor)) {
        throw new Error(`NODE_ENV deve ser um destes: ${AMBIENTES_VALIDOS.join(', ')}`);
    }
    return valor;
}

function lerUrlBanco(): string {
    const url = obrigatoria('DATABASE_URL');
    if (!url.startsWith('mysql://')) {
        throw new Error('DATABASE_URL deve começar com mysql://');
    }
    return url;
}

const nodeEnv = lerNodeEnv();

export const ambiente = {
    porta: lerPorta(),
    nodeEnv,
    emProducao: nodeEnv === 'production',
    limiteCorpo: process.env.LIMITE_CORPO ?? '10kb',
    urlBanco: lerUrlBanco(),
};
