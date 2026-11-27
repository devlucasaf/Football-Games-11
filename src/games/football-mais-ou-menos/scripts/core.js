// --- ACERTOS NECESSÁRIOS PARA A PARTIDA CONTAR COMO VITÓRIA ---
export const META_VITORIA = 10;

// --- TEMPO PARA MOSTRAR O RESULTADO ANTES DA PRÓXIMA RODADA ---
export const TEMPO_PROXIMA_RODADA = 1300;

// --- CONFIGURAÇÃO DE CADA TEMA ---
export const TEMAS = {
    estadios: {
        icone: "fa-location-dot",
        rotulo: ["mom-theme-estadios", "Capacidade de estádios"],
        antes: ["mom-estadios-before", "tem capacidade"],
        mais: ["mom-estadios-more", "Maior"],
        menos: ["mom-estadios-less", "Menor"],
        depois: ["mom-estadios-after", "que"],
        sufixo: ["mom-estadios-unit", "lugares"],
        prefixo: null
    },
    fundacao: {
        icone: "fa-landmark",
        rotulo: ["mom-theme-fundacao", "Ano de fundação dos clubes"],
        antes: ["mom-fundacao-before", "foi fundado"],
        mais: ["mom-fundacao-more", "Depois"],
        menos: ["mom-fundacao-less", "Antes"],
        depois: ["mom-fundacao-after", "de"],
        sufixo: null,
        prefixo: ["mom-fundacao-unit", "fundado em"]
    },
    gols: {
        icone: "fa-futbol",
        rotulo: ["mom-theme-gols", "Gols pela seleção"],
        antes: ["mom-gols-before", "marcou"],
        mais: ["mom-gols-more", "Mais"],
        menos: ["mom-gols-less", "Menos"],
        depois: ["mom-gols-after", "gols pela seleção que"],
        sufixo: ["mom-gols-unit", "gols"],
        prefixo: null
    }
};

// --- OPÇÕES DE TEMA NA TELA DE CONFIGURAÇÃO ---
export const OPCOES_TEMA = ["estadios", "fundacao", "gols", "misto"];

// --- ESTADO DO JOGO ---
export const estado = {
    dados:              {},
    temaEscolhido:      "estadios",
    temaRodada:         "estadios",
    cartaA:             null,
    cartaB:             null,
    usados:             {},
    sequencia:          0,
    jogando:            false,
    bloqueado:          false
};
