// O link de acesso muda conforme a conta conectada nesta aba.
const linkAcesso = document.getElementById("account-link");
let sessaoAtual = null;

// Recupera a sessão desta aba para atualizar o acesso na página.
function atualizarAcesso() {
    try {
        sessaoAtual = JSON.parse(sessionStorage.getItem("galo-de-ouro:sessao"));
        // Consulta o perfil salvo para reconhecer mudanças feitas pelo painel.
        if (sessaoAtual) {
            const conta = JSON.parse(localStorage.getItem("galo-de-ouro:usuario:" + sessaoAtual.email));
            // Usa os dados atuais da conta ou encerra o acesso na tela se ela deixou de existir.
            sessaoAtual = conta ? { nome: conta.nome, email: conta.email, perfil: conta.perfil } : null;
        }
    } catch {
        // Trata dados ilegíveis como uma sessão sem usuário.
        sessaoAtual = null;
    }

    // O texto do link indica se a pessoa pode entrar ou sair.
    linkAcesso.textContent = sessaoAtual ? "Sair" : "Entrar / cadastrar";
    const itemPainel = document.getElementById("admin-menu-item");
    if (itemPainel) {
        itemPainel.hidden = sessaoAtual?.perfil !== "administrador";
    }
}

// O mesmo link abre o login para visitantes e encerra a sessão de quem já entrou.
linkAcesso.addEventListener("click", function (evento) {
    // Sem sessão, deixa o navegador seguir o endereço do link.
    if (!sessaoAtual) {
        return;
    }

    // Com sessão, adia a navegação até remover os dados da aba.
    evento.preventDefault();

    try {
        // Sair encerra a sessão desta aba e preserva a conta e o carrinho.
        sessionStorage.removeItem("galo-de-ouro:sessao");
        window.location.href = "login.html";
    } catch {
        // Se a saída falhar, mostra o aviso no próprio link.
        linkAcesso.textContent = "Não foi possível sair. Tente novamente.";
    }
});

// Confere a sessão ao iniciar e quando o navegador volta a exibir a página.
window.addEventListener("pageshow", atualizarAcesso);
atualizarAcesso();
