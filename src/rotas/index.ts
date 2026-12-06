import { Router } from 'express';
import { servicosRotas } from './servicos.rotas';

export const rotas = Router();

rotas.use('/servicos', servicosRotas);
