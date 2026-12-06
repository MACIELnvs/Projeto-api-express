import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client';
import { ambiente } from './ambiente';

// Converte a DATABASE_URL nas opções do adaptador MySQL/MariaDB
function criarAdaptador(): PrismaMariaDb {
    const url = new URL(ambiente.urlBanco);
    return new PrismaMariaDb({
        host: url.hostname,
        port: url.port !== '' ? Number(url.port) : 3306,
        user: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        database: url.pathname.replace(/^\//, ''),
        connectionLimit: 5,
        // Necessário para MySQL 8 (caching_sha2_password) sem TLS em ambiente local
        allowPublicKeyRetrieval: true,
    });
}

// Única instância do PrismaClient de toda a aplicação
export const banco = new PrismaClient({ adapter: criarAdaptador() });
