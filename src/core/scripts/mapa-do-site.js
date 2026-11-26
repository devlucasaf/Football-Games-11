// --- SCRIPT DA PÁGINA MAPA DO SITE (ORGANOGRAMA) ---
(function () {
    const catalogo = window.FG11Catalogo;
    const organograma = document.getElementById("organogramaMapa");
    const CAMINHO_RAIZ_SITE = "../../../";

    if (!organograma) {
        return;
    }

    // --- TEXTO TRADUZIDO COM FALLBACK ---
    function texto(chave, padrao) {
        return window.fg11Texto ? window.fg11Texto(chave, padrao) : padrao;
    }

    // --- RAIZ DO MAPA ---
    const raiz = {
        titulo: "Início",
        chave: "menu-home",
        href: `${CAMINHO_RAIZ_SITE}index.html`,
        descricao: "Página inicial com os jogos em destaque.",
        chaveDescricao: "sitemap-home-desc"
    };

    // --- COLUNA DAS PÁGINAS DE JOGO ---
    const colunaJogar = {
        titulo: "Jogar",
        chave: "footer-col-play",
        icone: "fa-play",
        itens: [
            { 
                titulo: "Jogos", 
                chave: "menu-games", 
                href: `${CAMINHO_RAIZ_SITE}index.html#jogos`, 
                descricao: "Catálogo com todos os minigames.", 
                chaveDescricao: "sitemap-games-desc" 
            },
            { 
                titulo: "Estatísticas", 
                chave: "menu-stats", 
                href: "estatisticas.html", 
                descricao: "Seu perfil, o ranking dos minigames e as conquistas.", 
                chaveDescricao: "sitemap-stats-desc" 
            },
            { 
                titulo: "Configurações", 
                chave: "menu-settings", 
                href: "configuracoes.html", 
                descricao: "Personalize tema, idioma e acessibilidade.", 
                chaveDescricao: "sitemap-settings-desc" 
            }
        ]
    };

    // --- COLUNA INSTITUCIONAL ---
    const colunaInstitucional = {
        titulo: "Institucional",
        chave: "sitemap-info-title",
        icone: "fa-circle-info",
        itens: [
            { 
                grupo: true, 
                titulo: "Projeto", 
                chave: "footer-col-project" 
            },
            { 
                titulo: "Sobre", 
                chave: "footer-about", 
                href: "sobre.html", 
                descricao: "Conheça o projeto e seus recursos.", 
                chaveDescricao: "sitemap-about-desc" 
            },
            { 
                titulo: "FAQ", 
                chave: "footer-faq", 
                href: "faq.html", 
                descricao: "Respostas para as dúvidas mais comuns.", 
                chaveDescricao: "sitemap-faq-desc" 
            },
            { 
                titulo: "Sugestões", 
                chave: "footer-suggestions", 
                href: "sugestoes.html", 
                descricao: "Envie ideias, elogios ou relate problemas.", 
                chaveDescricao: "sitemap-suggestions-desc" 
            },
            { 
                titulo: "Mapa do site", 
                chave: "sitemap-title", 
                href: "mapa-do-site.html", 
                descricao: "Você está aqui.", 
                chaveDescricao: "sitemap-current", 
                atual: true 
            },
            { 
                grupo: true, 
                titulo: "Legal", 
                chave: "footer-col-legal" 
            },
            { 
                titulo: "Privacidade", 
                chave: "footer-privacy", 
                href: "privacidade.html", 
                descricao: "Como seus dados são tratados.", 
                chaveDescricao: "sitemap-privacy-desc" 
            },
            { 
                titulo: "Licença", 
                chave: "footer-license", 
                href: "licenca.html", 
                descricao: "Termos da licença MIT.", 
                chaveDescricao: "sitemap-license-desc" 
            }
        ]
    };

    // --- UMA COLUNA POR CATEGORIA DE JOGOS ---
    function montarColunasCategorias() {
        if (!catalogo) {
            return [];
        }

        return Object.entries(catalogo.categorias)
            .map(([identificadorCategoria, categoria]) => ({
                titulo: categoria.rotulo,
                chave: categoria.chaveTraducaoRotulo,
                icone: categoria.icone,
                itens: catalogo.jogos
                    .filter((jogo) => jogo.categoria === identificadorCategoria)
                    .sort((primeiroJogo, segundoJogo) => primeiroJogo.titulo.localeCompare(segundoJogo.titulo, "pt-BR"))
                    .map((jogo) => ({
                        titulo: jogo.titulo,
                        chave: jogo.chaveTraducaoTitulo,
                        href: `${CAMINHO_RAIZ_SITE}${jogo.pagina}`,
                        descricao: jogo.descricao,
                        chaveDescricao: jogo.chaveTraducaoDescricao
                    }))
            }))
            .filter((coluna) => coluna.itens.length > 0);
    }

    // --- CRIA UM TEXTO TRADUZÍVEL ---
    function criarTexto(item) {
        const rotulo = document.createElement("span");
        rotulo.textContent = item.titulo;
        if (item.chave) {
            rotulo.dataset.key = item.chave;
        }
        return rotulo;
    }

    // --- CRIA UMA CAIXA DO ORGANOGRAMA ---
    function criarCaixa(item, classeExtra) {
        let caixa;
        if (item.href) {
            caixa = document.createElement("a");
            caixa.href = item.href;
            if (item.atual) {
                caixa.setAttribute("aria-current", "page");
            }
        } else {
            caixa = document.createElement(item.grupo ? "h3" : "h2");
        }

        caixa.className = `mapa-org-no${classeExtra ? ` ${classeExtra}` : ""}`;
        if (item.descricao) {
            caixa.title = texto(item.chaveDescricao, item.descricao);
        }

        if (item.icone) {
            const icone = document.createElement("i");
            icone.className = `fas ${item.icone}`;
            icone.setAttribute("aria-hidden", "true");
            caixa.appendChild(icone);
        }

        caixa.appendChild(criarTexto(item));
        return caixa;
    }

    // --- CRIA UMA COLUNA COM SEUS ITENS ---
    function criarColuna(coluna) {
        const elementoColuna = document.createElement("li");
        elementoColuna.className = "mapa-org-coluna";
        elementoColuna.appendChild(criarCaixa(coluna, "mapa-org-no--titulo"));

        const lista = document.createElement("ul");
        lista.className = "mapa-org-itens";

        coluna.itens.forEach((item) => {
            const elementoItem = document.createElement("li");
            elementoItem.appendChild(criarCaixa(item, item.grupo ? "mapa-org-no--grupo" : ""));
            lista.appendChild(elementoItem);
        });

        elementoColuna.appendChild(lista);
        return elementoColuna;
    }

    // --- RENDERIZA O ORGANOGRAMA ---
    function renderizarOrganograma() {
        const colunas = [colunaJogar, ...montarColunasCategorias(), colunaInstitucional];

        const conteudo = document.createElement("div");
        conteudo.className = "mapa-org-conteudo";

        const topo = document.createElement("div");
        topo.className = "mapa-org-raiz";
        topo.appendChild(criarCaixa(raiz, "mapa-org-no--raiz"));

        const listaColunas = document.createElement("ul");
        listaColunas.className = "mapa-org-colunas";
        colunas.forEach((coluna) => listaColunas.appendChild(criarColuna(coluna)));

        conteudo.append(topo, listaColunas);
        organograma.style.setProperty("--mapa-colunas", colunas.length);
        organograma.appendChild(conteudo);
    }

    renderizarOrganograma();
})();
