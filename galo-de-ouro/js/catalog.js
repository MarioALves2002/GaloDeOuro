// Localiza a grade e o primeiro card escrito no HTML para copiar sua estrutura.
const gradeProdutos = document.querySelector(".products-grid");
const modeloProduto = gradeProdutos.querySelector(".product-card");

try {
    // Lê as aves do painel ou começa com uma lista vazia no primeiro acesso.
    const aves = JSON.parse(localStorage.getItem("galo-de-ouro:aves")) || [];
    // Cada ave salva no painel usa o primeiro produto da loja como modelo.
    aves.forEach(function (ave) {
        const card = modeloProduto.cloneNode(true);
        // Substitui os dados do modelo pelo identificador, nome, raça e foto da ave cadastrada.
        card.id = ave.id;
        card.querySelector("h3").textContent = ave.nome;
        card.querySelector(".product-meta").textContent = "Raça: " + ave.raca;
        card.querySelector("img").src = ave.foto;
        card.querySelector("img").alt = "Ave " + ave.nome;
        // Inclui o nome da ave no botão para quem usa leitor de tela.
        card.querySelector(".product-add").setAttribute("aria-label", "Adicionar " + ave.nome + " ao carrinho");
        gradeProdutos.append(card);
    });
    // Conta os cards originais e os adicionados para atualizar o total da loja.
    const total = gradeProdutos.querySelectorAll(".product-card").length;
    document.querySelector(".catalog-count").textContent = total + " exemplares";
} catch {
    // Mostra no catálogo o aviso de falha ao carregar as aves locais.
    document.getElementById("catalog-message").textContent = "Não foi possível carregar as aves cadastradas neste navegador.";
}
