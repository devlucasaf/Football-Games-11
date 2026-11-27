import { estado } from "./core.js";

const CHAVE_ULTIMA_TABELA = "fg11_tabela_final_ultima";

// --- CARREGA AS TABELAS ---
export async function carregarDados() {
    const resposta = await fetch("data/football-tabela-final.json");
    const dados = await resposta.json();
    estado.tabelas = dados.tabelas;
}

// --- EMBARALHA UMA LISTA ---
function embaralhar(lista) {
    const copia = [...lista];
    for (let indiceAtual = copia.length - 1; indiceAtual > 0; indiceAtual--) {
        const indiceSorteado = Math.floor(Math.random() * (indiceAtual + 1));
        [copia[indiceAtual], copia[indiceSorteado]] = [copia[indiceSorteado], copia[indiceAtual]];
    }
    return copia;
}

// --- ORDEM OFICIAL (NOMES) DA TABELA ATUAL ---
export function obterOrdemCorreta() {
    return estado.tabela.times.map((time) => time.nome);
}

// --- SORTEIA UMA TABELA DIFERENTE DA ÚLTIMA JOGADA ---
function sortearTabela() {
    let ultima = null;
    try {
        ultima = localStorage.getItem(CHAVE_ULTIMA_TABELA);
    } catch (erro) {
        // --- ARMAZENAMENTO INDISPONÍVEL ---
    }

    const candidatas = estado.tabelas.filter((tabela) => tabela.id !== ultima);
    const tabela = candidatas[Math.floor(Math.random() * candidatas.length)];

    try {
        localStorage.setItem(CHAVE_ULTIMA_TABELA, tabela.id);
    } catch (erro) {
        // --- ARMAZENAMENTO INDISPONÍVEL ---
    }
    return tabela;
}

// --- EMBARALHA COM NO MÁXIMO UM TIME JÁ NA POSIÇÃO CERTA ---
function embaralharOrdemInicial(correta) {
    let ordem;
    do {
        ordem = embaralhar(correta);
    } while (ordem.filter((nome, indice) => nome === correta[indice]).length > 1);
    return ordem;
}

// --- PREPARA UMA NOVA PARTIDA ---
export function iniciarPartida() {
    estado.tabela = sortearTabela();
    estado.ordem = embaralharOrdemInicial(obterOrdemCorreta());
    estado.travadas = new Set();
    estado.feedback = {};
    estado.historico = [];
    estado.tentativa = 1;
    estado.jogando = true;
}

// --- TROCA DOIS TIMES DE POSIÇÃO (IGNORA POSIÇÕES TRAVADAS) ---
export function trocarTimes(indiceOrigem, indiceDestino) {
    if (indiceOrigem === indiceDestino || estado.travadas.has(indiceOrigem) || estado.travadas.has(indiceDestino)) {
        return false;
    }

    const { ordem } = estado;
    delete estado.feedback[ordem[indiceOrigem]];
    delete estado.feedback[ordem[indiceDestino]];
    [ordem[indiceOrigem], ordem[indiceDestino]] = [ordem[indiceDestino], ordem[indiceOrigem]];
    return true;
}

// --- MOVE UM TIME PARA CIMA OU PARA BAIXO ---
export function moverTime(indice, passo) {
    let destino = indice + passo;
    while (destino >= 0 && destino < estado.ordem.length && estado.travadas.has(destino)) {
        destino += passo;
    }

    if (destino < 0 || destino >= estado.ordem.length) {
        return -1;
    }
    return trocarTimes(indice, destino) ? destino : -1;
}

// --- CONFERE A ORDEM ATUAL ---
export function conferirOrdem() {
    const correta = obterOrdemCorreta();
    const resultadoTentativa = [];

    estado.ordem.forEach((nome, indice) => {
        const posicaoCorreta = correta.indexOf(nome);
        const distancia = Math.abs(posicaoCorreta - indice);

        let situacao = "longe";
        if (distancia === 0) {
            situacao = "certo";
            estado.travadas.add(indice);
        } else if (distancia === 1) {
            situacao = "perto";
        }

        estado.feedback[nome] = {
            estado: situacao,
            direcao: distancia === 0 ? null : (posicaoCorreta < indice ? "sobe" : "desce")
        };
        resultadoTentativa.push(situacao);
    });

    estado.historico.push(resultadoTentativa);
    const acertos = resultadoTentativa.filter((situacao) => situacao === "certo").length;
    return { acertos, venceu: acertos === correta.length };
}
