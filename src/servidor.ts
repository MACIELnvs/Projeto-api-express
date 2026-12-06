import { app } from './app';
import { banco } from './config/banco';
import { ambiente } from './config/ambiente';

const servidor = app.listen(ambiente.porta, () => {
    console.log(`Servidor rodando em http://localhost:${ambiente.porta} (${ambiente.nodeEnv})`);
    console.log(`Documentação em http://localhost:${ambiente.porta}/docs`);
});

// Encerramento limpo: fecha o HTTP e devolve as conexões do pool do MySQL
function encerrar(): void {
    servidor.close(() => {
        banco.$disconnect().finally(() => process.exit(0));
    });
}

process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);
