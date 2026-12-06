import { Router } from 'express';
import * as controller from '../controllers/servicos.controller';
import { exigirJson } from '../middlewares/exigir-json';
import { metodoNaoPermitido } from '../middlewares/metodo-nao-permitido';

export const servicosRotas = Router();

// Rotas fixas vêm antes de /:id, senão "estatisticas" seria lido como um id
servicosRotas.route('/estatisticas')
    .get(controller.estatisticas)
    .all(metodoNaoPermitido);

servicosRotas.route('/')
    .get(controller.listar)
    .post(exigirJson, controller.criar)
    .all(metodoNaoPermitido);

servicosRotas.route('/:id')
    .get(controller.buscar)
    .put(exigirJson, controller.substituir)
    .patch(exigirJson, controller.atualizar)
    .delete(controller.remover)
    .all(metodoNaoPermitido);

// Sub-recurso: agendamentos de um serviço
servicosRotas.route('/:id/agendamentos')
    .get(controller.listarAgendamentos)
    .all(metodoNaoPermitido);
