import { estado, MAX_TENTATIVAS }                                               from "./core.js";
import { carregarDados, iniciarPartida, trocarTimes, moverTime, conferirOrdem } from "./data.js";

const ICONES_FEEDBACK = {
    certo: "fa-check",
    perto: { sobe: "fa-arrow-up", desce: "fa-arrow-down" },
    longe: { sobe: "fa-angles-up", desce: "fa-angles-down" }
};

const elementosJogo = {
    areaJogo:           document.getElementById("areaJogo"),
    resultadoFinal:     document.getElementById("resultadoFinal"),
    rotuloCampeonato:   document.getElementById("rotuloCampeonato"),
    contadorTentativa:  document.getElementById("contadorTentativa"),
    listaTabela:        document.getElementById("listaTabela"),
    mensagemRodada:     document.getElementById("mensagemRodada"),
    historico:          document.getElementById("historicoTentativas"),
    btnConferir:        document.getElementById("btnConferir"),
    iconeResultado:     document.getElementById("iconeResultado"),
    textoResultado:     document.getElementById("textoResultado"),
    resumoResultado:    document.getElementById("resumoResultado"),
    tabelaOficial:      document.getElementById("tabelaOficial"),
    curiosidade:        document.getElementById("textoCuriosidade"),
    historicoFinal:     document.getElementById("historicoFinal"),
    anuncioLeitorTela:  document.getElementById("anuncioLeitorTela")
};

let indiceArrastado = null;

// --- TEXTO TRADUZIDO COM FALLBACK ---
function texto(chave, padrao) {
    return window.fg11Texto ? window.fg11Texto(chave, padrao) : padrao;
}

// --- ANUNCIA UMA MENSAGEM PARA LEITORES DE TELA ---
function anunciar(mensagem) {
    elementosJogo.anuncioLeitorTela.textContent = "";
    setTimeout(() => {
        elementosJogo.anuncioLeitorTela.textContent = mensagem;
    }, 30);
}

// --- CRIA UM ELEMENTO COM CLASSE E TEXTO ---
function criarElemento(tag, classe, conteudo) {
    const elemento = document.createElement(tag);
    if (classe) {
        elemento.className = classe;
    }

    if (conteudo !== undefined) {
        elemento.textContent = conteudo;
    }
    return elemento;
}

// --- CRIA UM ÍCONE DO FONT AWESOME ---
function criarIcone(classe) {
    const icone = criarElemento("i", `fas ${classe}`);
    icone.setAttribute("aria-hidden", "true");
    return icone;
}

// --- DESCRIÇÃO DO FEEDBACK PARA LEITORES DE TELA ---
function descreverFeedback(feedback) {
    if (feedback.estado === "certo") {
        return texto("tf-fb-certo", "posição certa");
    }

    const direcao = feedback.direcao === "sobe"
        ? texto("tf-fb-sobe", "deve subir")
        : texto("tf-fb-desce", "deve descer");
    const distancia = feedback.estado === "perto"
        ? texto("tf-fb-perto", "perto")
        : texto("tf-fb-longe", "longe");
    return `${distancia}, ${direcao}`;
}

// --- CRIA O BOTÃO DE MOVER UM TIME ---
function criarBotaoMover(acao, nome, desabilitado) {
    const btnMover = criarElemento("button", "tf-mover-btn");
    btnMover.type = "button";
    btnMover.dataset.acao = acao;
    btnMover.disabled = desabilitado;
    btnMover.setAttribute("aria-label", `${acao === "subir" ? texto("tf-move-up", "Subir") : texto("tf-move-down", "Descer")} ${nome}`);
    btnMover.appendChild(criarIcone(acao === "subir" ? "fa-chevron-up" : "fa-chevron-down"));
    return btnMover;
}

// --- RENDERIZA A TABELA DO JOGADOR ---
function renderizarTabela() {
    elementosJogo.listaTabela.innerHTML = "";

    estado.ordem.forEach((nome, indice) => {
        const travada = estado.travadas.has(indice);
        const feedback = estado.feedback[nome];

        const linha = criarElemento("li", "tf-linha");
        linha.dataset.indice = indice;
        linha.draggable = estado.jogando && !travada;
        linha.classList.toggle("travada", travada);
        if (feedback) {
            linha.classList.add(`fb-${feedback.estado}`);
        }

        const posicao = criarElemento("span", "tf-posicao", `${indice + 1}º`);
        const alca = criarElemento("span", "tf-alca");
        alca.setAttribute("aria-hidden", "true");
        alca.appendChild(criarIcone(travada ? "fa-lock" : "fa-grip-vertical"));

        const time = criarElemento("span", "tf-time", nome);

        const indicador = criarElemento("span", "tf-feedback");
        if (feedback) {
            const classeIcone = feedback.estado === "certo"
                ? ICONES_FEEDBACK.certo
                : ICONES_FEEDBACK[feedback.estado][feedback.direcao];
            indicador.appendChild(criarIcone(classeIcone));
            indicador.appendChild(criarElemento("span", "sr-only", descreverFeedback(feedback)));
            indicador.title = descreverFeedback(feedback);
        }

        const mover = criarElemento("span", "tf-mover");
        const bloqueada = !estado.jogando || travada;
        mover.append(
            criarBotaoMover("subir", nome, bloqueada || indice === 0),
            criarBotaoMover("descer", nome, bloqueada || indice === estado.ordem.length - 1)
        );

        linha.append(posicao, alca, time, indicador, mover);
        elementosJogo.listaTabela.appendChild(linha);
    });
}

// --- RENDERIZA O HISTÓRICO DE TENTATIVAS (QUADRADOS COLORIDOS) ---
function renderizarHistorico(container) {
    container.innerHTML = "";
    estado.historico.forEach((tentativa, indiceTentativa) => {
        const certos = tentativa.filter((situacao) => situacao === "certo").length;
        const pertos = tentativa.filter((situacao) => situacao === "perto").length;

        const linha = criarElemento("div", "tf-historico-linha");
        linha.setAttribute("role", "img");
        linha.setAttribute(
            "aria-label",
            `${texto("tf-attempt", "Tentativa")} ${indiceTentativa + 1}: ${certos} ${texto("tf-right", "certos")}, ${pertos} ${texto("tf-close", "perto")}`
        );

        tentativa.forEach((situacao) => {
            linha.appendChild(criarElemento("span", `tf-quadrado fb-${situacao}`));
        });
        container.appendChild(linha);
    });
}

// --- ATUALIZA O CONTADOR DE TENTATIVAS ---
function atualizarContador() {
    elementosJogo.contadorTentativa.textContent = `${Math.min(estado.tentativa, MAX_TENTATIVAS)}/${MAX_TENTATIVAS}`;
}

// --- MOVE UM TIME PELOS BOTÕES E MANTÉM O FOCO NELE ---
function tratarCliqueMover(evento) {
    const btnMover = evento.target.closest(".tf-mover-btn");
    if (!btnMover || !estado.jogando) {
        return;
    }

    const linha = btnMover.closest(".tf-linha");
    const indice = Number(linha.dataset.indice);
    const acao = btnMover.dataset.acao;
    const destino = moverTime(indice, acao === "subir" ? -1 : 1);
    if (destino < 0) {
        return;
    }

    renderizarTabela();
    const nome = estado.ordem[destino];
    anunciar(`${nome}: ${destino + 1}º`);

    const novoBotao = elementosJogo.listaTabela.querySelector(`[data-indice="${destino}"] [data-acao="${acao}"]`);
    (novoBotao && !novoBotao.disabled ? novoBotao : elementosJogo.listaTabela.querySelector(`[data-indice="${destino}"] .tf-mover-btn:not(:disabled)`))?.focus();
}

// --- ARRASTAR E SOLTAR ---
function iniciarArraste(evento) {
    const linha = evento.target.closest(".tf-linha");
    if (!linha || !estado.jogando || linha.classList.contains("travada")) {
        evento.preventDefault();
        return;
    }

    indiceArrastado = Number(linha.dataset.indice);
    linha.classList.add("arrastando");
    evento.dataTransfer.effectAllowed = "move";
    evento.dataTransfer.setData("text/plain", String(indiceArrastado));
}

function arrastarSobre(evento) {
    const linha = evento.target.closest(".tf-linha");
    if (indiceArrastado === null || !linha || linha.classList.contains("travada")) {
        return;
    }

    evento.preventDefault();
    evento.dataTransfer.dropEffect = "move";
    elementosJogo.listaTabela.querySelectorAll(".alvo").forEach((alvo) => alvo.classList.remove("alvo"));
    if (Number(linha.dataset.indice) !== indiceArrastado) {
        linha.classList.add("alvo");
    }
}

function soltar(evento) {
    const linha = evento.target.closest(".tf-linha");
    if (indiceArrastado === null || !linha) {
        return;
    }

    evento.preventDefault();
    const destino = Number(linha.dataset.indice);
    if (trocarTimes(indiceArrastado, destino)) {
        renderizarTabela();
        anunciar(`${estado.ordem[destino]}: ${destino + 1}º`);
    }
    finalizarArraste();
}

function finalizarArraste() {
    indiceArrastado = null;
    elementosJogo.listaTabela.querySelectorAll(".arrastando, .alvo").forEach((linha) => linha.classList.remove("arrastando", "alvo"));
}

// --- CONFERE A TABELA ---
function conferir() {
    if (!estado.jogando) {
        return;
    }

    const { acertos, venceu } = conferirOrdem();
    renderizarTabela();
    renderizarHistorico(elementosJogo.historico);

    if (venceu) {
        finalizarPartida(true);
        return;
    }

    if (estado.tentativa >= MAX_TENTATIVAS) {
        finalizarPartida(false);
        return;
    }

    estado.tentativa++;
    atualizarContador();

    const restantes = MAX_TENTATIVAS - estado.tentativa + 1;
    const mensagem = `${acertos}/${estado.ordem.length} ${texto("tf-in-place", "na posição certa")}. ${texto("tf-remaining", "Tentativas restantes")}: ${restantes}.`;
    elementosJogo.mensagemRodada.textContent = mensagem;
    anunciar(mensagem);
}

// --- MONTA A TABELA OFICIAL NA TELA FINAL ---
function renderizarTabelaOficial() {
    elementosJogo.tabelaOficial.innerHTML = "";
    estado.tabela.times.forEach((time, indice) => {
        const acertou = estado.ordem[indice] === time.nome;
        const linha = criarElemento("li", `tf-oficial-linha ${acertou ? "acertou" : "errou"}`);
        linha.append(
            criarElemento("span", "tf-posicao", `${indice + 1}º`),
            criarElemento("span", "tf-time", time.nome),
            criarElemento("span", "tf-pontos", `${time.pontos} pts`),
            criarIcone(acertou ? "fa-check" : "fa-xmark")
        );
        elementosJogo.tabelaOficial.appendChild(linha);
    });
}

// --- FINALIZA A PARTIDA ---
function finalizarPartida(venceu, desistiu = false) {
    estado.jogando = false;
    renderizarTabela();

    const { campeonato, temporada, curiosidade } = estado.tabela;
    let titulo;
    if (venceu) {
        titulo = `${texto("tf-win", "Tabela completa na")} ${estado.tentativa}ª ${texto("tf-attempt-lower", "tentativa")}!`;
    } else if (desistiu) {
        titulo = texto("tf-gave-up", "Você desistiu desta tabela.");
    } else {
        titulo = texto("tf-loss", "As tentativas acabaram!");
    }

    elementosJogo.iconeResultado.className = `round-icon ${venceu ? "correct" : "wrong"}`;
    elementosJogo.iconeResultado.innerHTML = `<i class="fas ${venceu ? "fa-trophy" : "fa-table-list"}"></i>`;
    elementosJogo.textoResultado.textContent = titulo;
    elementosJogo.resumoResultado.textContent = `${campeonato} ${temporada}`;
    elementosJogo.curiosidade.textContent = curiosidade;

    renderizarTabelaOficial();
    renderizarHistorico(elementosJogo.historicoFinal);

    setTimeout(() => {
        elementosJogo.areaJogo.classList.add("hidden");
        elementosJogo.resultadoFinal.classList.remove("hidden");
        anunciar(`${titulo} ${campeonato} ${temporada}.`);
    }, venceu ? 700 : 400);

    if (venceu && window.registrarVitoria) {
        window.registrarVitoria();
    } else if (!venceu && window.registrarDerrota) {
        window.registrarDerrota();
    }

    if (window.FG11Stats) {
        const faixa = venceu ? estado.tentativa - 1 : -1;
        window.FG11Stats.registrar("football-tabela-final", { venceu, bucket: faixa, tamanho: MAX_TENTATIVAS });

        setTimeout(() => {
            window.FG11Stats.mostrarModal("football-tabela-final", {
                venceu,
                titulo,
                resposta: `${campeonato} ${temporada}`,
                tamanho: MAX_TENTATIVAS,
                rotulos: ["1ª", "2ª", "3ª", "4ª"],
                tituloGrafico: texto("tf-chart-title", "Vitórias por tentativa"),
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

    const { campeonato, temporada } = estado.tabela;
    elementosJogo.rotuloCampeonato.textContent = `${campeonato} ${temporada}`;
    elementosJogo.mensagemRodada.textContent = texto("tf-instruction", "Arraste os times ou use as setas para montar o top 6 final.");
    elementosJogo.historico.innerHTML = "";

    atualizarContador();
    renderizarTabela();

    elementosJogo.resultadoFinal.classList.add("hidden");
    elementosJogo.areaJogo.classList.remove("hidden");
    anunciar(`${campeonato} ${temporada}. ${texto("tf-instruction", "Arraste os times ou use as setas para montar o top 6 final.")}`);
}

// --- INICIALIZA O JOGO ---
async function inicializarJogo() {
    await carregarDados();

    elementosJogo.listaTabela.addEventListener("click", tratarCliqueMover);
    elementosJogo.listaTabela.addEventListener("dragstart", iniciarArraste);
    elementosJogo.listaTabela.addEventListener("dragover", arrastarSobre);
    elementosJogo.listaTabela.addEventListener("drop", soltar);
    elementosJogo.listaTabela.addEventListener("dragend", finalizarArraste);

    elementosJogo.btnConferir.addEventListener("click", conferir);
    document.getElementById("btnDesistir").addEventListener("click", () => {
        if (estado.jogando) {
            finalizarPartida(false, true);
        }
    });
    document.getElementById("btnNovaTabela").addEventListener("click", novaPartida);
    document.getElementById("btnVoltarPaginaInicial").addEventListener("click", () => {
        window.location.href = "../../../index.html";
    });

    novaPartida();
}

inicializarJogo();
