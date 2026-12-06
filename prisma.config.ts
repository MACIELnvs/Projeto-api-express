import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Configuração do Prisma CLI (Prisma 7): schema, migrations, seed e conexão.
export default defineConfig({
    schema: 'prisma/schema.prisma',
    migrations: {
        path: 'prisma/migrations',
        // Comando executado por `npx prisma db seed`
        seed: 'tsx prisma/seed.ts',
    },
    datasource: {
        // Vazio permite `prisma generate` (postinstall) antes do .env existir;
        // migrate/seed exigem a URL de verdade.
        url: process.env.DATABASE_URL ?? '',
    },
});
