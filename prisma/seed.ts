// Popula o banco com dados realistas de pet shop. Executado por: npx prisma db seed
// É idempotente: limpa as tabelas e reinicia os ids, então pode rodar quantas vezes quiser.
import { banco } from '../src/config/banco';

const servicos = [
    { id: 1, nome: 'Banho Pequeno Porte', preco: 50.0, duracaoMinutos: 45, porteAnimal: 'pequeno' as const, descricao: 'Banho com shampoo neutro, secagem e perfume para cães e gatos de até 8 kg.', ativo: true },
    { id: 2, nome: 'Banho Médio Porte', preco: 70.0, duracaoMinutos: 60, porteAnimal: 'medio' as const, descricao: 'Banho com shampoo neutro, secagem e perfume para animais de 8 a 20 kg.', ativo: true },
    { id: 3, nome: 'Banho Grande Porte', preco: 95.0, duracaoMinutos: 90, porteAnimal: 'grande' as const, descricao: 'Banho completo para animais acima de 20 kg, com secagem e escovação.', ativo: true },
    { id: 4, nome: 'Tosa Higiênica Pequeno Porte', preco: 40.0, duracaoMinutos: 30, porteAnimal: 'pequeno' as const, descricao: 'Corte dos pelos das regiões íntima, das patas e do rosto.', ativo: true },
    { id: 5, nome: 'Tosa Higiênica Médio Porte', preco: 55.0, duracaoMinutos: 40, porteAnimal: 'medio' as const, descricao: 'Higienização com corte dos pelos das regiões íntima, das patas e do rosto.', ativo: true },
    { id: 6, nome: 'Tosa Completa Grande Porte', preco: 140.0, duracaoMinutos: 120, porteAnimal: 'grande' as const, descricao: 'Tosa de corpo inteiro na máquina com acabamento na tesoura.', ativo: true },
    { id: 7, nome: 'Corte de Unhas e Limpeza de Ouvidos', preco: 35.0, duracaoMinutos: 20, porteAnimal: 'medio' as const, descricao: null, ativo: true },
    { id: 8, nome: 'Hidratação de Pelos Pequeno Porte', preco: 60.0, duracaoMinutos: 40, porteAnimal: 'pequeno' as const, descricao: 'Máscara hidratante que devolve brilho e maciez à pelagem.', ativo: true },
    { id: 9, nome: 'Escovação de Dentes Médio Porte', preco: 30.0, duracaoMinutos: 20, porteAnimal: 'medio' as const, descricao: null, ativo: true },
    { id: 10, nome: 'Banho Antipulgas Grande Porte', preco: 130.0, duracaoMinutos: 100, porteAnimal: 'grande' as const, descricao: 'Banho terapêutico com produto antipulgas e carrapatos.', ativo: true },
    { id: 11, nome: 'Tosa na Tesoura Pequeno Porte', preco: 85.0, duracaoMinutos: 75, porteAnimal: 'pequeno' as const, descricao: 'Tosa artesanal na tesoura, indicada para Shih-tzu, Yorkshire e Poodle.', ativo: true },
    { id: 12, nome: 'Spa Relaxante Médio Porte', preco: 120.0, duracaoMinutos: 90, porteAnimal: 'medio' as const, descricao: 'Banho com ozônio e massagem relaxante. Serviço temporariamente suspenso.', ativo: false },
];

const agendamentos = [
    { servicoId: 1, nomePet: 'Thor', nomeTutor: 'Carlos Almeida', dataHora: '2026-12-10T09:00:00.000Z' },
    { servicoId: 1, nomePet: 'Mel', nomeTutor: 'Fernanda Souza', dataHora: '2026-12-10T10:00:00.000Z' },
    { servicoId: 1, nomePet: 'Bolinha', nomeTutor: 'Juliana Prado', dataHora: '2026-12-11T14:30:00.000Z' },
    { servicoId: 2, nomePet: 'Luna', nomeTutor: 'Ricardo Menezes', dataHora: '2026-12-10T11:00:00.000Z' },
    { servicoId: 2, nomePet: 'Pipoca', nomeTutor: 'Aline Barbosa', dataHora: '2026-12-12T09:30:00.000Z' },
    { servicoId: 3, nomePet: 'Zeus', nomeTutor: 'Marcos Vieira', dataHora: '2026-12-11T08:00:00.000Z' },
    { servicoId: 3, nomePet: 'Nina', nomeTutor: 'Patrícia Lopes', dataHora: '2026-12-13T10:00:00.000Z' },
    { servicoId: 4, nomePet: 'Toby', nomeTutor: 'Eduardo Ramos', dataHora: '2026-12-14T15:00:00.000Z' },
    { servicoId: 6, nomePet: 'Rex', nomeTutor: 'Sandra Oliveira', dataHora: '2026-12-15T08:30:00.000Z' },
    { servicoId: 6, nomePet: 'Branca', nomeTutor: 'Paulo Henrique', dataHora: '2026-12-16T13:00:00.000Z' },
    { servicoId: 8, nomePet: 'Fofinho', nomeTutor: 'Camila Duarte', dataHora: '2026-12-14T16:00:00.000Z' },
    { servicoId: 10, nomePet: 'Max', nomeTutor: 'Roberto Nunes', dataHora: '2026-12-17T09:00:00.000Z' },
    { servicoId: 11, nomePet: 'Lola', nomeTutor: 'Beatriz Cardoso', dataHora: '2026-12-18T11:00:00.000Z' },
    { servicoId: 11, nomePet: 'Amora', nomeTutor: 'Gustavo Tavares', dataHora: '2026-12-18T14:00:00.000Z' },
];

async function main(): Promise<void> {
    // Filhos primeiro (chave estrangeira), depois os pais
    await banco.agendamento.deleteMany();
    await banco.servico.deleteMany();
    await banco.$executeRawUnsafe('ALTER TABLE `agendamentos` AUTO_INCREMENT = 1');
    await banco.$executeRawUnsafe('ALTER TABLE `servicos` AUTO_INCREMENT = 1');

    await banco.servico.createMany({ data: servicos });
    await banco.agendamento.createMany({
        data: agendamentos.map((a) => ({ ...a, dataHora: new Date(a.dataHora) })),
    });

    console.log(`Seed concluído: ${servicos.length} serviços e ${agendamentos.length} agendamentos.`);
}

main()
    .catch((erro) => {
        console.error(erro);
        process.exitCode = 1;
    })
    .finally(() => banco.$disconnect());
