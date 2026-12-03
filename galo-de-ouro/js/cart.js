// Liga a lista, o aviso e o contador do HTML aos dados do carrinho.
const listaCarrinho = document.getElementById("cart-items");
const mensagemCarrinho = document.getElementById("cart-message");
const contadorCarrinho = document.querySelector(".cart-count");

// Usa o e-mail da sessão para montar a chave do carrinho ou devolve null para visitantes.
function chaveCarrinho() {
    // Cada conta mantém seus itens mesmo depois de sair.
    atualizarAcesso();
    return sessaoAtual && sessaoAtual.email
        ? "galo-de-ouro:carrinho:" + sessaoAtual.email
        : null;
}

// Lê a lista salva em JSON ou usa uma lista vazia no primeiro acesso.
function lerCarrinho(chave) {
    const itens = JSON.parse(localStorage.getItem(chave)) || [];
    // Se os dados lidos não formarem uma lista, interrompe a leitura.
    if (!Array.isArray(itens)) {
        throw new Error("Carrinho inválido.");
    }
    return itens;
}

// Monta a lista e soma as unidades para atualizar o contador do cabeçalho.
function mostrarCarrinho(itens) {
    // Limpa as linhas anteriores antes de recalcular o total e montar a lista.
    listaCarrinho.replaceChildren();
    let quantidadeTotal = 0;

    itens.forEach(function (item) {
        quantidadeTotal += item.quantidade;

        // Para cada produto, cria uma linha com nome, quantidade e informação de preço.
        const linha = document.createElement("li");
        const descricao = document.createElement("span");
        descricao.textContent = item.nome + " — Quantidade: " + item.quantidade + " · Preço sob consulta";

        // O botão identifica a ave para o leitor de tela e retira uma unidade ao clicar.
        const botaoRemover = document.createElement("button");
        botaoRemover.type = "button";
        botaoRemover.textContent = "Remover 1";
        botaoRemover.setAttribute("aria-label", "Remover uma unidade de " + item.nome);
        botaoRemover.addEventListener("click", function () {
            alterarCarrinho(item.id, item.nome, -1);
        });

        linha.append(descricao, botaoRemover);
        listaCarrinho.append(linha);
    });

    // Atualiza o contador visível e mostra o aviso de carrinho vazio quando a lista acaba.
    contadorCarrinho.textContent = quantidadeTotal;
    contadorCarrinho.setAttribute("aria-label", quantidadeTotal + " itens");
    mensagemCarrinho.textContent = itens.length === 0 ? "Nenhum produto adicionado." : "";
}

// Começa com o carrinho vazio para limpar os itens da sessão anterior.
function atualizarCarrinho() {
    mostrarCarrinho([]);
    try {
        const chave = chaveCarrinho();
        // Só carrega itens salvos se encontrou a chave da conta conectada.
        if (chave) {
            mostrarCarrinho(lerCarrinho(chave));
        }
    } catch {
        // Mostra no minicarrinho a falha de leitura dos itens.
        mensagemCarrinho.textContent = "Não foi possível carregar o carrinho neste navegador.";
    }
}

// Altera a quantidade de um produto pelo identificador recebido do botão.
function alterarCarrinho(id, nome, diferenca) {
    try {
        const chave = chaveCarrinho();
        // Encaminha o visitante ao login antes de gravar qualquer item.
        if (!chave) {
            window.location.href = "login.html";
            return;
        }

        // Procura o identificador do produto entre os itens já salvos pela conta.
        const itens = lerCarrinho(chave);
        const item = itens.find(function (produto) {
            return produto.id === id;
        });

        // Se o produto já existe, soma ou subtrai uma unidade conforme o botão usado.
        if (item) {
            item.quantidade += diferenca;
        } else if (diferenca > 0) {
            // Um pedido de adição cria o produto com uma unidade quando ele ainda não está na lista.
            itens.push({ id: id, nome: nome, quantidade: 1 });
        }

        // Quando a última unidade é removida, o produto sai da lista salva.
        const itensRestantes = itens.filter(function (produto) {
            return produto.quantidade > 0;
        });
        // Salva a lista atualizada em JSON e informa se uma unidade entrou ou saiu.
        localStorage.setItem(chave, JSON.stringify(itensRestantes));
        mostrarCarrinho(itensRestantes);
        mensagemCarrinho.textContent = diferenca > 0 ? "Uma unidade adicionada." : "Uma unidade removida.";
    } catch {
        // Exibe um aviso quando o navegador não consegue concluir a alteração.
        mensagemCarrinho.textContent = "Não foi possível salvar o carrinho neste navegador.";
    }
    const carrinho = document.querySelector(".header-cart");
    carrinho.open = true;
    // Ao adicionar no fim do catálogo, traz o carrinho aberto para a tela.
    if (diferenca > 0) {
        carrinho.querySelector("summary").focus();
        carrinho.scrollIntoView({ block: "start", behavior: "instant" });
    }
}

// Cada botão de adicionar busca o identificador e o título no próprio card.
document.querySelectorAll(".product-add").forEach(function (botao) {
    botao.addEventListener("click", function () {
        const card = botao.closest(".product-card");
        alterarCarrinho(card.id, card.querySelector("h3").textContent, 1);
    });
});

// Recarrega os itens ao abrir a página, ao voltar a ela ou quando outra aba altera o armazenamento.
window.addEventListener("pageshow", atualizarCarrinho);
window.addEventListener("storage", atualizarCarrinho);
atualizarCarrinho();
