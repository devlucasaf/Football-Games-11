import { estado, TEMAS } from "./core.js";

const CHAVE_RECORDES = "fg11_mais_ou_menos_recordes";

// --- CARREGA OS DADOS DO JOGO ---
export async function carregarDados() {
    const resposta = await fetch("data/football-mais-ou-menos.json");
    const dados = await resposta.json();
    estado.dados = {
        estadios: dados.estadios,
        fundacao: dados.fundacao,
        gols: dados.gols
    };
}

// --- SORTEIA UM ITEM DO TEMA SEM REPETIR NA PARTIDA ---
function sortearItem(tema, excluir) {
    const lista = estado.dados[tema] || [];
    estado.usados[tema] = estado.usados[tema] || new Set();

    let disponiveis = lista.filter((item) => !estado.usados[tema].has(item.nome) && item.nome !== excluir);
    if (disponiveis.length === 0) {
        estado.usados[tema].clear();
        disponiveis = lista.filter((item) => item.nome !== excluir);
    }

    const item = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    estado.usados[tema].add(item.nome);
    return item;
}

// --- SORTEIA UM TEMA PARA O MODO MISTURADO ---
function sortearTema() {
    const temas = Object.keys(TEMAS);
    return temas[Math.floor(Math.random() * temas.length)];
}

// --- PREPARA UMA NOVA PARTIDA ---
export function iniciarPartida() {
    estado.usados = {};
    estado.sequencia = 0;
    estado.cartaA = null;
    estado.cartaB = null;
    estado.jogando = true;
    estado.bloqueado = false;
    montarProximaRodada();
}

// --- MONTA A PRÓXIMA RODADA ---
export function montarProximaRodada() {
    const encadear = estado.temaEscolhido !== "misto" && estado.cartaB;

    if (encadear) {
        estado.cartaA = estado.cartaB;
    } else {
        estado.temaRodada = estado.temaEscolhido === "misto" ? sortearTema() : estado.temaEscolhido;
        estado.cartaA = sortearItem(estado.temaRodada);
    }

    estado.cartaB = sortearItem(estado.temaRodada, estado.cartaA.nome);
}

// --- VERIFICA A ESCOLHA (EMPATE CONTA COMO ACERTO) ---
export function verificarEscolha(escolha) {
    const valorA = estado.cartaA.valor;
    const valorB = estado.cartaB.valor;
    return escolha === "mais" ? valorB >= valorA : valorB <= valorA;
}

// --- LÊ OS RECORDES SALVOS ---
export function obterRecordes() {
    try {
        const salvos = JSON.parse(localStorage.getItem(CHAVE_RECORDES));
        return salvos && typeof salvos === "object" ? salvos : {};
    } catch (erro) {
        return {};
    }
}

// --- SALVA O RECORDE DO TEMA E INFORMA SE FOI QUEBRADO ---
export function salvarRecorde(tema, sequencia) {
    const recordes = obterRecordes();
    const anterior = Number(recordes[tema]) || 0;
    if (sequencia <= anterior) {
        return false;
    }

    recordes[tema] = sequencia;
    try {
        localStorage.setItem(CHAVE_RECORDES, JSON.stringify(recordes));
    } catch (erro) {
        // --- ARMAZENAMENTO INDISPONÍVEL ---
    }
    return true;
}

// --- FAIXA DO GRÁFICO DE VITÓRIAS PELA SEQUÊNCIA ---
export function calcularFaixa(sequencia) {
    if (sequencia >= 30) {
        return 3;
    }

    if (sequencia >= 20) {
        return 2;
    }

    if (sequencia >= 15) {
        return 1;
    }
    return 0;
}
