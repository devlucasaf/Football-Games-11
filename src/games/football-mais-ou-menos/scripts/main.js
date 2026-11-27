import { estado, TEMAS, OPCOES_TEMA, META_VITORIA, TEMPO_PROXIMA_RODADA } from "./core.js";
import {
    carregarDados,
    iniciarPartida,
    montarProximaRodada,
    verificarEscolha,
    obterRecordes,
    salvarRecorde,
    calcularFaixa
} from "./data.js";

const CHAVE_CONFIGURACAO = "fg11_mais_ou_menos_tema";
const DURACAO_CONTAGEM = 700;

const ROTULOS_OPCAO = {
    estadios: TEMAS.estadios.rotulo,
    fundacao: TEMAS.fundacao.rotulo,
    gols: TEMAS.gols.rotulo,
    misto: ["mom-theme-misto", "Misturado"]
};

const elementosJogo = {
    painelConfiguracao: document.getElementById("painelConfiguracao"),
    areaJogo:           document.getElementById("areaJogo"),
    resultadoFinal:     document.getElementById("resultadoFinal"),
    rotuloTema:         document.getElementById("rotuloTema"),
    contadorSequencia:  document.getElementById("contadorSequencia"),
    contadorRecorde:    document.getElementById("contadorRecorde"),
    preenchimentoMeta:  document.getElementById("preenchimentoMeta"),
    rotuloMeta:         document.getElementById("rotuloMeta"),
    duelo:              document.getElementById("dueloCartas"),
    cartaA:             document.getElementById("cartaA"),
    iconeA:             document.getElementById("iconeA"),
    nomeA:              document.getElementById("nomeA"),
    detalheA:           document.getElementById("detalheA"),
    valorA:             document.getElementById("valorA"),
    cartaB:             document.getElementById("cartaB"),
    iconeB:             document.getElementById("iconeB"),
    nomeB:              document.getElementById("nomeB"),
    detalheB:           document.getElementById("detalheB"),
    antesB:             document.getElementById("antesB"),
    escolhasB:          document.getElementById("escolhasB"),
    btnMais:            document.getElementById("btnMais"),
    rotuloMais:         document.getElementById("rotuloMais"),
    btnMenos:           document.getElementById("btnMenos"),
    rotuloMenos:        document.getElementById("rotuloMenos"),
    valorB:             document.getElementById("valorB"),
    depoisB:            document.getElementById("depoisB"),
    iconeResultado:     document.getElementById("iconeResultado"),
    textoResultado:     document.getElementById("textoResultado"),
    seloRecorde:        document.getElementById("seloRecorde"),
    resumoResultado:    document.getElementById("resumoResultado"),
    ultimaComparacao:   document.getElementById("ultimaComparacao"),
    anuncioLeitorTela:  document.getElementById("anuncioLeitorTela")
};

// --- TEXTO TRADUZIDO COM FALLBACK ---
function texto(chave, padrao) {
    return window.fg11Texto ? window.fg11Texto(chave, padrao) : padrao;
}

// --- TEXTO A PARTIR DE UM PAR ---
function rotulo(par) {
    return par ? texto(par[0], par[1]) : "";
}

// --- ANUNCIA UMA MENSAGEM PARA LEITORES DE TELA ---
function anunciar(mensagem) {
    elementosJogo.anuncioLeitorTela.textContent = "";
    setTimeout(() => {
        elementosJogo.anuncioLeitorTela.textContent = mensagem;
    }, 30);
}

// --- VERIFICA SE AS ANIMAÇÕES DEVEM SER REDUZIDAS ---
function reduzirAnimacoes() {
    return document.documentElement.getAttribute("data-reduce-motion") === "true" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// --- FORMATA O NÚMERO CONFORME O TEMA ---
function formatarNumero(tema, valor) {
    return tema === "estadios" ? Math.round(valor).toLocaleString("pt-BR") : String(Math.round(valor));
}

// --- FORMATA O VALOR COM PREFIXO/SUFIXO DO TEMA ---
function formatarValor(tema, valor) {
    const configuracao = TEMAS[tema];
    const partes = [];
    if (configuracao.prefixo) {
        partes.push(rotulo(configuracao.prefixo));
    }

    partes.push(formatarNumero(tema, valor));
    if (configuracao.sufixo) {
        partes.push(rotulo(configuracao.sufixo));
    }
    return partes.join(" ");
}

// --- ANIMA O VALOR DA CARTA B ATÉ O NÚMERO FINAL ---
function animarValor(elemento, tema, valorInicial, valorFinal) {
    return new Promise((resolver) => {
        if (reduzirAnimacoes()) {
            elemento.textContent = formatarValor(tema, valorFinal);
            resolver();
            return;
        }

        const inicio = performance.now();
        function passo(agora) {
            const progresso = Math.min((agora - inicio) / DURACAO_CONTAGEM, 1);
            const suavizado = 1 - Math.pow(1 - progresso, 3);
            elemento.textContent = formatarValor(tema, valorInicial + (valorFinal - valorInicial) * suavizado);

            if (progresso < 1) {
                requestAnimationFrame(passo);
            } else {
                resolver();
            }
        }
        requestAnimationFrame(passo);
    });
}

// --- REINICIA A ANIMAÇÃO DE ENTRADA DE UM ELEMENTO ---
function reiniciarAnimacao(elemento, classe) {
    elemento.classList.remove(classe);
    void elemento.offsetWidth;
    elemento.classList.add(classe);
}

// --- RECORDE DO TEMA ESCOLHIDO ---
function obterRecordeAtual() {
    return Number(obterRecordes()[estado.temaEscolhido]) || 0;
}

// --- ATUALIZA O PAINEL SUPERIOR ---
function atualizarPainel() {
    const recorde = Math.max(obterRecordeAtual(), estado.sequencia);
    elementosJogo.contadorSequencia.textContent = estado.sequencia;
    elementosJogo.contadorRecorde.textContent = recorde;
    elementosJogo.preenchimentoMeta.style.width = `${Math.min(estado.sequencia / META_VITORIA, 1) * 100}%`;
    elementosJogo.rotuloMeta.textContent = estado.sequencia >= META_VITORIA
        ? texto("mom-goal-reached", "Meta batida! Continue a sequência.")
        : `${texto("mom-goal", "Meta")}: ${estado.sequencia}/${META_VITORIA}`;
}

// --- RENDERIZA A RODADA ATUAL ---
function renderizarRodada() {
    const tema = estado.temaRodada;
    const configuracao = TEMAS[tema];
    const { cartaA, cartaB } = estado;

    elementosJogo.duelo.dataset.tema = tema;
    elementosJogo.rotuloTema.textContent = rotulo(configuracao.rotulo);

    elementosJogo.iconeA.className = `fas ${configuracao.icone}`;
    elementosJogo.nomeA.textContent = cartaA.nome;
    elementosJogo.detalheA.textContent = cartaA.detalhe;
    elementosJogo.valorA.textContent = formatarValor(tema, cartaA.valor);

    elementosJogo.iconeB.className = `fas ${configuracao.icone}`;
    elementosJogo.nomeB.textContent = cartaB.nome;
    elementosJogo.detalheB.textContent = cartaB.detalhe;
    elementosJogo.antesB.textContent = rotulo(configuracao.antes);
    elementosJogo.rotuloMais.textContent = rotulo(configuracao.mais);
    elementosJogo.rotuloMenos.textContent = rotulo(configuracao.menos);
    elementosJogo.depoisB.textContent = `${rotulo(configuracao.depois)} ${cartaA.nome}`;

    elementosJogo.valorB.textContent = "";
    elementosJogo.valorB.classList.add("hidden");
    elementosJogo.escolhasB.classList.remove("hidden");
    elementosJogo.btnMais.disabled = false;
    elementosJogo.btnMenos.disabled = false;
    elementosJogo.cartaB.classList.remove("acertou", "errou");

    reiniciarAnimacao(elementosJogo.cartaA, "entrando");
    reiniciarAnimacao(elementosJogo.cartaB, "entrando");

    anunciar(`${cartaB.nome} ${rotulo(configuracao.antes)} ${rotulo(configuracao.mais)} ${texto("mom-or", "ou")} ${rotulo(configuracao.menos)} ${rotulo(configuracao.depois)} ${cartaA.nome}?`);
}

// --- RESPONDE A RODADA ---
async function responder(escolha) {
    if (!estado.jogando || estado.bloqueado) {
        return;
    }

    estado.bloqueado = true;
    elementosJogo.btnMais.disabled = true;
    elementosJogo.btnMenos.disabled = true;

    const tema = estado.temaRodada;
    const acertou = verificarEscolha(escolha);

    elementosJogo.escolhasB.classList.add("hidden");
    elementosJogo.valorB.classList.remove("hidden");
    await animarValor(elementosJogo.valorB, tema, estado.cartaA.valor, estado.cartaB.valor);

    const valorRevelado = formatarValor(tema, estado.cartaB.valor);

    if (acertou) {
        estado.sequencia++;
        elementosJogo.cartaB.classList.add("acertou");
        atualizarPainel();
        anunciar(`${texto("mom-correct", "Acertou!")} ${estado.cartaB.nome}: ${valorRevelado}.`);

        setTimeout(() => {
            montarProximaRodada();
            renderizarRodada();
            estado.bloqueado = false;
            elementosJogo.btnMais.focus();
        }, TEMPO_PROXIMA_RODADA);
        return;
    }

    elementosJogo.cartaB.classList.add("errou");
    anunciar(`${texto("mom-wrong", "Errou!")} ${estado.cartaB.nome}: ${valorRevelado}.`);
    setTimeout(finalizarPartida, TEMPO_PROXIMA_RODADA);
}

// --- FINALIZA A PARTIDA ---
function finalizarPartida() {
    estado.jogando = false;

    const { sequencia, cartaA, cartaB, temaRodada } = estado;
    const venceu = sequencia >= META_VITORIA;
    const novoRecorde = salvarRecorde(estado.temaEscolhido, sequencia);
    const recorde = obterRecordeAtual();

    const titulo = venceu
        ? `${texto("mom-win", "Meta batida!")} ${sequencia} ${texto("mom-in-a-row", "acertos seguidos")}.`
        : texto("mom-loss", "Fim de jogo! A sequência foi quebrada.");

    elementosJogo.iconeResultado.className = `round-icon ${venceu ? "correct" : "wrong"}`;
    elementosJogo.iconeResultado.innerHTML = `<i class="fas ${venceu ? "fa-trophy" : "fa-heart-crack"}"></i>`;
    elementosJogo.textoResultado.textContent = titulo;
    elementosJogo.seloRecorde.classList.toggle("hidden", !(novoRecorde && sequencia > 0));

    const resumo = `${texto("mom-streak", "Sequência")}: ${sequencia} · ${texto("mom-record", "Recorde")}: ${recorde}`;
    elementosJogo.resumoResultado.textContent = resumo;
    elementosJogo.ultimaComparacao.textContent =
        `${cartaB.nome} (${formatarValor(temaRodada, cartaB.valor)}) × ${cartaA.nome} (${formatarValor(temaRodada, cartaA.valor)})`;

    elementosJogo.areaJogo.classList.add("hidden");
    elementosJogo.resultadoFinal.classList.remove("hidden");
    anunciar(`${titulo} ${resumo}`);

    if (venceu && window.registrarVitoria) {
        window.registrarVitoria();
    } else if (!venceu && window.registrarDerrota) {
        window.registrarDerrota();
    }

    if (window.FG11Stats) {
        const faixa = venceu ? calcularFaixa(sequencia) : -1;
        window.FG11Stats.registrar("football-mais-ou-menos", { venceu, bucket: faixa, tamanho: 4 });

        setTimeout(() => {
            window.FG11Stats.mostrarModal("football-mais-ou-menos", {
                venceu,
                titulo,
                resposta: resumo,
                tamanho: 4,
                rotulos: ["10–14", "15–19", "20–29", "30+"],
                tituloGrafico: texto("mom-chart-title", "Vitórias por sequência"),
                bucketAtual: faixa,
                onReiniciar: novaPartida,
                onHome: () => { window.location.href = "../../../index.html"; }
            });
        }, 1200);
    }
}

// --- INICIA UMA NOVA PARTIDA ---
function novaPartida() {
    iniciarPartida();
    elementosJogo.painelConfiguracao.classList.add("hidden");
    elementosJogo.resultadoFinal.classList.add("hidden");
    elementosJogo.areaJogo.classList.remove("hidden");
    atualizarPainel();
    renderizarRodada();
    elementosJogo.btnMais.focus();
}

// --- VOLTA PARA A TELA DE CONFIGURAÇÃO ---
function abrirConfiguracao() {
    estado.jogando = false;
    atualizarOpcoes();
    elementosJogo.areaJogo.classList.add("hidden");
    elementosJogo.resultadoFinal.classList.add("hidden");
    elementosJogo.painelConfiguracao.classList.remove("hidden");
    elementosJogo.painelConfiguracao.querySelector(".mom-opcao.ativa")?.focus();
}

// --- MARCA O TEMA ESCOLHIDO E MOSTRA OS RECORDES ---
function atualizarOpcoes() {
    const recordes = obterRecordes();
    elementosJogo.painelConfiguracao.querySelectorAll(".mom-opcao").forEach((btnOpcao) => {
        const valor = btnOpcao.dataset.valor;
        const ativa = valor === estado.temaEscolhido;
        btnOpcao.classList.toggle("ativa", ativa);
        btnOpcao.setAttribute("aria-pressed", ativa ? "true" : "false");

        const elementoRecorde = btnOpcao.querySelector(".mom-opcao-recorde");
        if (elementoRecorde) {
            elementoRecorde.textContent = `${texto("mom-record", "Recorde")}: ${Number(recordes[valor]) || 0}`;
        }
    });
}

// --- CARREGA E SALVA O ÚLTIMO TEMA ---
function carregarConfiguracao() {
    try {
        const salvo = localStorage.getItem(CHAVE_CONFIGURACAO);
        if (OPCOES_TEMA.includes(salvo)) {
            estado.temaEscolhido = salvo;
        }
    } catch (erro) {
        // --- ARMAZENAMENTO INDISPONÍVEL ---
    }
}

function salvarConfiguracao() {
    try {
        localStorage.setItem(CHAVE_CONFIGURACAO, estado.temaEscolhido);
    } catch (erro) {
        // --- ARMAZENAMENTO INDISPONÍVEL ---
    }
}

// --- ATALHOS DE TECLADO ---
function tratarTeclado(evento) {
    if (!estado.jogando || estado.bloqueado || elementosJogo.areaJogo.classList.contains("hidden")) {
        return;
    }

    if (evento.target.closest("input, textarea, select")) {
        return;
    }

    if (evento.key === "ArrowUp") {
        evento.preventDefault();
        responder("mais");
    } else if (evento.key === "ArrowDown") {
        evento.preventDefault();
        responder("menos");
    }
}

// --- INICIALIZA O JOGO ---
async function inicializarJogo() {
    await carregarDados();
    carregarConfiguracao();
    atualizarOpcoes();

    elementosJogo.painelConfiguracao.querySelectorAll(".mom-opcao").forEach((btnOpcao) => {
        btnOpcao.querySelector(".mom-opcao-nome").textContent = rotulo(ROTULOS_OPCAO[btnOpcao.dataset.valor]);
        btnOpcao.addEventListener("click", () => {
            estado.temaEscolhido = btnOpcao.dataset.valor;
            atualizarOpcoes();
        });
    });

    document.getElementById("btnComecarPartida").addEventListener("click", () => {
        salvarConfiguracao();
        novaPartida();
    });

    elementosJogo.btnMais.addEventListener("click", () => responder("mais"));
    elementosJogo.btnMenos.addEventListener("click", () => responder("menos"));
    document.getElementById("btnMudarTema").addEventListener("click", abrirConfiguracao);
    document.getElementById("btnJogarNovamente").addEventListener("click", novaPartida);
    document.getElementById("btnMudarTemaFinal").addEventListener("click", abrirConfiguracao);
    document.getElementById("btnVoltarPaginaInicial").addEventListener("click", () => {
        window.location.href = "../../../index.html";
    });

    document.addEventListener("keydown", tratarTeclado);
}

inicializarJogo();
