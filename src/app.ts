import express from "express";
import { rotas } from "./rotas/index";
import { registrarRequisicao } from "./middlewares/registrar-requisicao";
import { rotaNaoEncontrada } from "./middlewares/rota-nao-encontrada";
import { tratarErros } from "./middlewares/tratar-erros";
import { ambiente } from "./config/ambiente";
import swaggerUi from 'swagger-ui-express';
import { documentacao } from "./config/documentacao";

export const app = express();

app.disable('x-powered-by');
app.use(registrarRequisicao);              
app.use(express.json({ limit: ambiente.limiteCorpo }));   


app.get('/docs/openapi.json', (req, res) => {
    res.json(documentacao);
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(documentacao));

app.use(rotas);                             

app.use(rotaNaoEncontrada);                 
app.use(tratarErros);                      
