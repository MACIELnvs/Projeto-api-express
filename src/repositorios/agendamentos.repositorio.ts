import { banco } from '../config/banco';
import type { Prisma } from '../generated/prisma/client';
import { Agendamento } from '../tipos/agendamento';
import { Pagina } from '../tipos/recurso';

type RegistroAgendamento = Prisma.AgendamentoGetPayload<{}>;

function paraAgendamento(registro: RegistroAgendamento): Agendamento {
    return {
        id: registro.id,
        servicoId: registro.servicoId,
        nomePet: registro.nomePet,
        nomeTutor: registro.nomeTutor,
        dataHora: registro.dataHora,
        criadoEm: registro.criadoEm,
        atualizadoEm: registro.atualizadoEm,
    };
}

export async function contarPorServico(servicoId: number): Promise<number> {
    return banco.agendamento.count({ where: { servicoId } });
}

export async function listarPorServico(
    servicoId: number,
    pagina: number,
    limite: number
): Promise<Pagina<Agendamento>> {
    const [registros, total] = await banco.$transaction([
        banco.agendamento.findMany({
            where: { servicoId },
            orderBy: [{ dataHora: 'asc' }, { id: 'asc' }],
            skip: (pagina - 1) * limite,
            take: limite,
        }),
        banco.agendamento.count({ where: { servicoId } }),
    ]);

    return { dados: registros.map(paraAgendamento), total, pagina, limite };
}
