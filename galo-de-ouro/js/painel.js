// Guarda os elementos que exibem os formulários, os avisos e o conteúdo do painel.
const painel = document.getElementById("admin-panel");
const formularioAve = document.getElementById("bird-form");
const mensagemAve = document.getElementById("bird-message");
const mensagemPainel = document.getElementById("panel-message");
let quantidadeAvesOriginais = null;

// Lê as aves e contas salvas neste navegador para atualizar as listas e os totais.
function atualizarResumo() {
    const aves = JSON.parse(localStorage.getItem("galo-de-ouro:aves")) || [];
    const contas = listarContas();
    mostrarContas(contas);

    // Mostra um traço até conhecer o total original da loja e depois soma as aves do painel.
    document.getElementById("total-birds").textContent = quantidadeAvesOriginais === null
        ? "—" : quantidadeAvesOriginais + aves.length;
    // Conta todas as contas e separa clientes e administradores pelo perfil.
    document.getElementById("total-accounts").textContent = contas.length;
    document.getElementById("total-clients").textContent = contas.filter(function (conta) {
        return conta.perfil === "cliente";
    }).length;
    document.getElementById("total-admins").textContent = contas.filter(function (conta) {
        return conta.perfil === "administrador";
    }).length;

    // Limpa a lista anterior e cria uma linha com foto e descrição para cada ave do painel.
    const listaAves = document.getElementById("bird-list");
    listaAves.replaceChildren();
    aves.forEach(function (ave) {
        const linha = document.createElement("li");
        const foto = document.createElement("img");
        foto.src = ave.foto;
        foto.alt = "Ave " + ave.nome;
        foto.width = 72;
        foto.height = 60;
        foto.loading = "lazy";
        const descricao = document.createElement("span");
        descricao.textContent = ave.nome + " · Raça: " + ave.raca + " · Preço sob consulta";
        linha.append(foto, descricao);
        listaAves.append(linha);
    });
    // Mostra o aviso de lista vazia apenas quando ainda não há aves cadastradas pelo painel.
    document.getElementById("bird-list-message").textContent = aves.length === 0
        ? "Nenhuma ave cadastrada pelo painel." : "";
}

// Prepara a conta de demonstração e carrega o resumo para quem tem acesso administrativo.
async function carregarPainel() {
    try {
        await garantirAdministradorDemo();
        // Interrompe o carregamento se a sessão não tiver permissão.
        if (!verificarAdministrador()) {
            return;
        }
        atualizarResumo();
        // Conta os cards do HTML da loja para somá-los às aves cadastradas aqui.
        if (quantidadeAvesOriginais === null) {
            const resposta = await fetch("loja.html");
            // Trata uma resposta sem sucesso da loja como falha na leitura do catálogo.
            if (!resposta.ok) {
                throw new Error("Não foi possível ler a loja.");
            }
            // Transforma o HTML recebido em um documento para contar seus cards sem abrir outra página.
            const paginaLoja = new DOMParser().parseFromString(await resposta.text(), "text/html");
            quantidadeAvesOriginais = paginaLoja.querySelectorAll(".products-grid .product-card").length;
        }
        // Confere o perfil novamente porque a permissão pode mudar enquanto a loja é carregada.
        if (verificarAdministrador()) {
            atualizarResumo();
            mensagemPainel.textContent = "";
        }
    } catch {
        // Avisa quando não foi possível ler os dados necessários para o resumo.
        mensagemPainel.textContent = "Não foi possível atualizar o resumo. Use localhost e confira os dados deste navegador.";
    }
}

// Confere o perfil atual antes de exibir o painel ou alterar dados.
function verificarAdministrador() {
    atualizarAcesso();
    const autorizado = sessaoAtual && sessaoAtual.perfil === "administrador";
    painel.hidden = !autorizado;
    // Oculta o painel para quem não tem acesso e substitui a página pelo login.
    if (!autorizado) {
        window.location.replace("login.html");
    }
    return autorizado;
}

// Salvar ave usa os campos da página e mantém o formulário aberto.
formularioAve.addEventListener("submit", function (evento) {
    evento.preventDefault();
    // Interrompe o cadastro se a conta perdeu a permissão de administrador.
    if (!verificarAdministrador()) {
        return;
    }

    // Retira espaços nas pontas do nome e da raça e lê o caminho da foto escolhida.
    const nome = document.getElementById("bird-name").value.trim();
    const raca = document.getElementById("bird-breed").value.trim();
    const foto = document.getElementById("bird-photo").value;
    const fotosPermitidas = ["img/abel.jpg", "img/imperador.jpg", "img/bruxo.jpg"];
    // Exige nome, raça e uma das três fotos disponíveis no projeto.
    if (!nome || !raca || !fotosPermitidas.includes(foto)) {
        mensagemAve.textContent = "Informe nome, raça e uma das fotos disponíveis.";
        return;
    }

    try {
        // Recupera as aves anteriores, acrescenta a nova com um identificador único e salva a lista em JSON.
        const aves = JSON.parse(localStorage.getItem("galo-de-ouro:aves")) || [];
        aves.push({ id: "produto-" + crypto.randomUUID(), nome: nome, raca: raca, foto: foto });
        localStorage.setItem("galo-de-ouro:aves", JSON.stringify(aves));
        // Limpa os campos e confirma que a ave já pode aparecer na loja.
        formularioAve.reset();
        mensagemAve.textContent = "Ave cadastrada. Abra a loja para ver o novo card.";
    } catch {
        // Se a gravação falhar, avisa no formulário e interrompe a atualização.
        mensagemAve.textContent = "Não foi possível salvar a ave neste navegador.";
        return;
    }
    // Depois de salvar, atualiza a lista e a contagem do painel.
    carregarPainel();
});

const formularioAdmin = document.getElementById("admin-form");
const mensagemUsuario = document.getElementById("user-message");

// Recria a lista de contas com nome, e-mail, perfil e uma ação para cada pessoa.
function mostrarContas(contas) {
    const lista = document.getElementById("user-list");
    lista.replaceChildren();
    contas.forEach(function (conta) {
        const linha = document.createElement("li");
        const descricao = document.createElement("span");
        descricao.textContent = conta.nome + " · " + conta.email + " · " + conta.perfil;
        const botao = document.createElement("button");
        botao.type = "button";
        // O perfil atual define o texto do botão e o e-mail identifica a conta que será alterada.
        botao.textContent = conta.perfil === "administrador" ? "Tornar cliente" : "Tornar administrador";
        botao.setAttribute("aria-label", botao.textContent + ": " + conta.email);
        botao.addEventListener("click", function () { alterarPerfil(conta.email); });
        linha.append(descricao);
        if (conta.email !== administradorDemo.email) {
            linha.append(botao);
        }
        lista.append(linha);
    });
}

// Muda o perfil da conta escolhida se quem clicou ainda for administrador.
function alterarPerfil(email) {
    if (email === administradorDemo.email) {
        return;
    }
    if (!verificarAdministrador()) {
        return;
    }
    try {
        // Busca a conta pelo e-mail e lê o perfil salvo agora.
        const chave = "galo-de-ouro:usuario:" + email;
        const conta = JSON.parse(localStorage.getItem(chave));
        // Antes de rebaixar um administrador, conta quantos ainda têm esse perfil.
        if (conta.perfil === "administrador") {
            const administradores = listarContas().filter(function (usuario) {
                return usuario.perfil === "administrador";
            });
            // Mantém pelo menos uma conta com acesso ao painel.
            if (administradores.length <= 1) {
                mensagemUsuario.textContent = "Não é possível retirar a permissão do último administrador.";
                return;
            }
            conta.perfil = "cliente";
        } else {
            // Quando a conta é de cliente, promove essa pessoa a administradora.
            conta.perfil = "administrador";
        }
        // Grava a conta com o novo perfil e atualiza a mensagem e os totais.
        localStorage.setItem(chave, JSON.stringify(conta));
        mensagemUsuario.textContent = "Perfil atualizado para " + conta.perfil + ".";
        carregarPainel();
    } catch {
        // Se a troca falhar, mostra o aviso junto às ações de contas.
        mensagemUsuario.textContent = "Não foi possível alterar o perfil neste navegador.";
    }
}

// O formulário administrativo cria outra conta com permissão para usar o painel.
formularioAdmin.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    // Cancela o envio se a sessão perdeu o acesso administrativo.
    if (!verificarAdministrador()) {
        return;
    }
    // Bloqueia envios repetidos enquanto o cadastro está em andamento.
    const botao = formularioAdmin.querySelector("button[type='submit']");
    botao.disabled = true;
    mensagemUsuario.textContent = "Criando administrador...";
    try {
        // Envia os campos e a função que confere a permissão novamente durante o cadastro.
        await cadastrarConta(
            document.getElementById("admin-name").value,
            document.getElementById("admin-email").value,
            document.getElementById("admin-password").value,
            document.getElementById("admin-confirm-password").value,
            "administrador", verificarAdministrador
        );
        // Limpa o formulário e atualiza a lista após criar o administrador.
        formularioAdmin.reset();
        mensagemUsuario.textContent = "Administrador criado.";
        carregarPainel();
    } catch (erro) {
        // Mostra o aviso de armazenamento ou a mensagem de validação recebida do cadastro.
        mensagemUsuario.textContent = erro instanceof DOMException
            ? "Não foi possível salvar a conta neste navegador." : erro.message;
    } finally {
        // Libera o botão ao fim da tentativa.
        botao.disabled = false;
    }
});

// Recarrega os dados quando a página volta a aparecer, inclusive ao usar o botão Voltar.
window.addEventListener("pageshow", carregarPainel);
// Atualiza o painel quando outra aba altera os dados locais.
window.addEventListener("storage", carregarPainel);
carregarPainel();
