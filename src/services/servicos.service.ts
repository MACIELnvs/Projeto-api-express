// Regras de negócio. Este arquivo não importa Express nem Prisma.
import { ErroNegocio } from '../erros/erro-negocio';
import * as agendamentos from '../repositorios/agendamentos.repositorio';
import * as repositorio from '../repositorios/servicos.repositorio';
import { Agendamento } from '../tipos/agendamento';
import { Pagina } from '../tipos/recurso';
import {
    DadosServico, DadosServicoParcial, EstatisticasServicos, FiltrosServico,
    PorteAnimal, Servico, ServicoEntrada, ServicoEntradaParcial,
} from '../tipos/servico';
import { lerPorte } from '../validacao/servico.validacao';

const PRECO_MAXIMO = 99_999_999.99; // limite do DECIMAL(10,2)
const DURACAO_MINIMA = 5;
const DURACAO_MAXIMA = 480;

// ---------- Regras de valor (422) ----------

function validarNome(nome: string): string {
    const limpo = nome.trim();
    if (limpo.length < 2 || limpo.length > 100) {
        throw new ErroNegocio('invalido', 'nome deve ter entre 2 e 100 caracteres');
    }
    return limpo;
}

// Regra: preço maior que zero, com no máximo 2 casas decimais
function validarPreco(preco: number): number {
    if (!Number.isFinite(preco) || preco <= 0) {
        throw new ErroNegocio('invalido', 'preco deve ser maior que zero');
    }
    if (preco > PRECO_MAXIMO) {
        throw new ErroNegocio('invalido', `preco deve ser no máximo ${PRECO_MAXIMO}`);
    }
    const centavos = preco * 100;
    if (Math.abs(centavos - Math.round(centavos)) > 1e-6) {
        throw new ErroNegocio('invalido', 'preco deve ter no máximo 2 casas decimais');
    }
    return preco;
}

// Regra: duração é um inteiro entre 5 e 480 minutos
function validarDuracao(duracaoMinutos: number): number {
    if (!Number.isInteger(duracaoMinutos) || duracaoMinutos < DURACAO_MINIMA || duracaoMinutos > DURACAO_MAXIMA) {
        throw new ErroNegocio('invalido',
            `duracaoMinutos deve ser um inteiro entre ${DURACAO_MINIMA} e ${DURACAO_MAXIMA}`);
    }
    return duracaoMinutos;
}

// Regra: porte só pode ser pequeno, médio ou grande
function validarPorte(porte: string): PorteAnimal {
    const valido = lerPorte(porte);
    if (valido === undefined) {
        throw new ErroNegocio('invalido', 'porteAnimal deve ser pequeno, medio ou grande');
    }
    return valido;
}

function validarDescricao(descricao: string | null | undefined): string | null {
    if (descricao === undefined || descricao === null) {
        return null;
    }
    const limpa = descricao.trim();
    if (limpa.length > 255) {
        throw new ErroNegocio('invalido', 'descricao deve ter no máximo 255 caracteres');
    }
    return limpa === '' ? null : limpa;
}

// ---------- Regra de unicidade (409) ----------

async function garantirNomeUnico(nome: string, ignorarId?: number): Promise<void> {
    const existente = await repositorio.buscarPorNome(nome);
    if (existente !== undefined && existente.id !== ignorarId) {
        throw new ErroNegocio('conflito', `Já existe um serviço com o nome "${existente.nome}"`);
    }
}

async function obterOuFalhar(id: number): Promise<Servico> {
    const servico = await repositorio.buscar(id);
    if (servico === undefined) {
        throw new ErroNegocio('nao_encontrado', 'Serviço não encontrado');
    }
    return servico;
}

// ---------- Casos de uso ----------

export function listar(filtros: FiltrosServico): Promise<Pagina<Servico>> {
    return repositorio.pesquisar(filtros);
}

export function buscar(id: number): Promise<Servico> {
    return obterOuFalhar(id);
}

export function estatisticas(): Promise<EstatisticasServicos> {
    return repositorio.estatisticas();
}

export async function listarAgendamentos(
    id: number,
    pagina: number,
    limite: number
): Promise<Pagina<Agendamento>> {
    await obterOuFalhar(id);
    return agendamentos.listarPorServico(id, pagina, limite);
}

function validarCompleto(entrada: ServicoEntrada): DadosServico {
    return {
        nome: validarNome(entrada.nome),
        preco: validarPreco(entrada.preco),
        duracaoMinutos: validarDuracao(entrada.duracaoMinutos),
        porteAnimal: validarPorte(entrada.porteAnimal),
        descricao: validarDescricao(entrada.descricao),
        ativo: entrada.ativo ?? true,
    };
}

export async function criar(entrada: ServicoEntrada): Promise<Servico> {
    const dados = validarCompleto(entrada);
    await garantirNomeUnico(dados.nome);
    return repositorio.criar(dados);
}

export async function substituir(id: number, entrada: ServicoEntrada): Promise<Servico> {
    await obterOuFalhar(id);
    const dados = validarCompleto(entrada);
    await garantirNomeUnico(dados.nome, id);
    const atualizado = await repositorio.substituir(id, dados);
    if (atualizado === undefined) {
        throw new ErroNegocio('nao_encontrado', 'Serviço não encontrado');
    }
    return atualizado;
}

export async function atualizar(id: number, entrada: ServicoEntradaParcial): Promise<Servico> {
    await obterOuFalhar(id);

    const dados: DadosServicoParcial = {};
    if (entrada.nome !== undefined) dados.nome = validarNome(entrada.nome);
    if (entrada.preco !== undefined) dados.preco = validarPreco(entrada.preco);
    if (entrada.duracaoMinutos !== undefined) dados.duracaoMinutos = validarDuracao(entrada.duracaoMinutos);
    if (entrada.porteAnimal !== undefined) dados.porteAnimal = validarPorte(entrada.porteAnimal);
    if (entrada.descricao !== undefined) dados.descricao = validarDescricao(entrada.descricao);
    if (entrada.ativo !== undefined) dados.ativo = entrada.ativo;

    if (Object.keys(dados).length === 0) {
        throw new ErroNegocio('invalido', 'Informe ao menos um campo para atualizar');
    }
    if (dados.nome !== undefined) {
        await garantirNomeUnico(dados.nome, id);
    }

    const atualizado = await repositorio.atualizar(id, dados);
    if (atualizado === undefined) {
        throw new ErroNegocio('nao_encontrado', 'Serviço não encontrado');
    }
    return atualizado;
}

// Regra de estado (409): serviço com agendamentos não pode ser removido
export async function remover(id: number): Promise<void> {
    await obterOuFalhar(id);

    const total = await agendamentos.contarPorServico(id);
    if (total > 0) {
        throw new ErroNegocio('conflito',
            `Serviço possui ${total} agendamento(s) e não pode ser removido`);
    }

    const removido = await repositorio.remover(id);
    if (!removido) {
        throw new ErroNegocio('nao_encontrado', 'Serviço não encontrado');
    }
}
