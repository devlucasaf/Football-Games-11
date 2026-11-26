// --- SCRIPT DA PÁGINA DE SUGESTÕES ---
(function () {
    const ENDERECO_ENVIO = "https://formsubmit.co/ajax/freitas.lucasaf@gmail.com";
    const LIMITE_COMENTARIO = 500;
    const PADRAO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const formulario = document.getElementById("formularioSugestao");
    if (!formulario) {
        return;
    }

    const elementosSugestao = {
        nome:          document.getElementById("campoNomeSugestao"),
        email:         document.getElementById("campoEmailSugestao"),
        comentario:    document.getElementById("campoComentarioSugestao"),
        armadilha:     document.getElementById("campoArmadilhaSugestao"),
        contador:      document.getElementById("contadorComentarioSugestao"),
        status:        document.getElementById("statusSugestao"),
        btnEnviar:     document.getElementById("btnEnviarSugestao"),
        rotuloEnviar:  document.getElementById("rotuloEnviarSugestao")
    };

    const errosCampos = {
        nome:       document.getElementById("erroNomeSugestao"),
        email:      document.getElementById("erroEmailSugestao"),
        comentario: document.getElementById("erroComentarioSugestao")
    };

    // --- TEXTO TRADUZIDO COM FALLBACK ---
    function texto(chave, padrao) {
        return window.fg11Texto ? window.fg11Texto(chave, padrao) : padrao;
    }

    // --- MOSTRA O ERRO DE UM CAMPO ---
    function mostrarErro(nomeCampo, mensagem) {
        const campo = elementosSugestao[nomeCampo];
        const erro = errosCampos[nomeCampo];
        campo.classList.add("campo-erro");
        campo.setAttribute("aria-invalid", "true");
        erro.textContent = mensagem;
        erro.hidden = false;
    }

    // --- LIMPA O ERRO DE UM CAMPO ---
    function limparErro(nomeCampo) {
        const campo = elementosSugestao[nomeCampo];
        const erro = errosCampos[nomeCampo];
        campo.classList.remove("campo-erro");
        campo.removeAttribute("aria-invalid");
        erro.textContent = "";
        erro.hidden = true;
    }

    // --- VALIDA UM CAMPO E RETORNA SE ESTÁ CORRETO ---
    function validarCampo(nomeCampo) {
        const valor = elementosSugestao[nomeCampo].value.trim();

        if (!valor) {
            mostrarErro(nomeCampo, texto("suggest-error-required", "Este campo é obrigatório."));
            return false;
        }

        if (nomeCampo === "email" && !PADRAO_EMAIL.test(valor)) {
            mostrarErro(nomeCampo, texto("suggest-error-email", "Informe um email válido."));
            return false;
        }

        if (nomeCampo === "comentario" && valor.length > LIMITE_COMENTARIO) {
            mostrarErro(nomeCampo, texto("suggest-error-max", "O comentário pode ter no máximo 500 caracteres."));
            return false;
        }

        limparErro(nomeCampo);
        return true;
    }

    // --- ATUALIZA O CONTADOR DE CARACTERES ---
    function atualizarContador() {
        const total = elementosSugestao.comentario.value.length;
        elementosSugestao.contador.textContent = `${total}/${LIMITE_COMENTARIO}`;
        elementosSugestao.contador.classList.toggle("perto-limite", total >= LIMITE_COMENTARIO - 50);
    }

    // --- MOSTRA UMA MENSAGEM DE STATUS DO ENVIO ---
    function mostrarStatus(tipo, mensagem) {
        const icone = tipo === "sucesso" ? "fa-circle-check" : "fa-circle-exclamation";
        elementosSugestao.status.className = `sugestao-status sugestao-status--${tipo}`;
        elementosSugestao.status.innerHTML = `<i class="fas ${icone}" aria-hidden="true"></i>`;
        elementosSugestao.status.append(document.createTextNode(` ${mensagem}`));
        elementosSugestao.status.hidden = false;
    }

    // --- ALTERNA O ESTADO DE ENVIO DO BOTÃO ---
    function definirEnviando(enviando) {
        elementosSugestao.btnEnviar.disabled = enviando;
        elementosSugestao.btnEnviar.setAttribute("aria-busy", enviando ? "true" : "false");
        elementosSugestao.rotuloEnviar.textContent = enviando
            ? texto("suggest-sending", "Enviando...")
            : texto("suggest-send", "Enviar sugestão");
    }

    // --- ENVIA A SUGESTÃO ---
    async function enviarSugestao(evento) {
        evento.preventDefault();
        elementosSugestao.status.hidden = true;

        const camposValidos = ["nome", "email", "comentario"].map(validarCampo);
        if (camposValidos.includes(false)) {
            const primeiroInvalido = formulario.querySelector(".campo-erro");
            primeiroInvalido?.focus();
            return;
        }

        if (elementosSugestao.armadilha.value) {
            formulario.reset();
            atualizarContador();
            mostrarStatus("sucesso", texto("suggest-success", "Sugestão enviada! Obrigado por ajudar a melhorar o Football Games 11."));
            return;
        }

        definirEnviando(true);

        try {
            const resposta = await fetch(ENDERECO_ENVIO, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    nome: elementosSugestao.nome.value.trim(),
                    email: elementosSugestao.email.value.trim(),
                    comentario: elementosSugestao.comentario.value.trim(),
                    _subject: "Nova sugestão - Football Games 11",
                    _template: "table",
                    _captcha: "false"
                })
            });

            if (!resposta.ok) {
                throw new Error(`HTTP ${resposta.status}`);
            }

            formulario.reset();
            atualizarContador();
            mostrarStatus("sucesso", texto("suggest-success", "Sugestão enviada! Obrigado por ajudar a melhorar o Football Games 11."));
        } catch (erro) {
            mostrarStatus("erro", texto("suggest-error-send", "Não foi possível enviar agora. Verifique sua conexão e tente novamente."));
        } finally {
            definirEnviando(false);
        }
    }

    // --- EVENTOS ---
    ["nome", "email", "comentario"].forEach((nomeCampo) => {
        const campo = elementosSugestao[nomeCampo];
        campo.addEventListener("input", () => {
            if (campo.classList.contains("campo-erro")) {
                validarCampo(nomeCampo);
            }
        });
        campo.addEventListener("blur", () => {
            if (campo.value.trim()) {
                validarCampo(nomeCampo);
            }
        });
    });

    elementosSugestao.comentario.addEventListener("input", atualizarContador);
    formulario.addEventListener("submit", enviarSugestao);
    atualizarContador();
})();
