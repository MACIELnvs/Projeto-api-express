import { readFileSync } from "fs";
import { resolve } from "path";
import { parse } from "yaml";
import { JsonObject } from 'swagger-ui-express';
import { ambiente } from './ambiente';


const caminho = resolve(process.cwd(), 'docs', 'openapi.yaml');
const texto = readFileSync(caminho, 'utf-8');

export const documentacao: JsonObject = parse(texto);


documentacao.servers = [
    { url: `http://localhost:${ambiente.porta}`, description: ambiente.nodeEnv },
];