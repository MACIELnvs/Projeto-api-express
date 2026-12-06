export interface Agendamento {
    readonly id: number;
    servicoId: number;
    nomePet: string;
    nomeTutor: string;
    dataHora: Date;
    readonly criadoEm: Date;
    readonly atualizadoEm: Date;
}
