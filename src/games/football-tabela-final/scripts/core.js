// --- NÚMERO DE TENTATIVAS POR PARTIDA ---
export const MAX_TENTATIVAS = 4;

// --- ESTADO DO JOGO ---
export const estado = {
    tabelas:        [],
    tabela:         null,
    ordem:          [],
    travadas:       new Set(),
    feedback:       {},
    historico:      [],
    tentativa:      1,
    jogando:        false
};
