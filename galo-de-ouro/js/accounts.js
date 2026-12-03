// O prefixo separa as contas dos carrinhos e das aves no armazenamento local.
function listarContas() {
    const contas = [];
    // Percorre as chaves que este site salvou no navegador.
    for (let indice = 0; indice < localStorage.length; indice++) {
        const chave = localStorage.key(indice);
        // Se a chave começar com o prefixo das contas, lê o texto em JSON e inclui a conta na lista.
        if (chave.startsWith("galo-de-ouro:usuario:")) {
            contas.push(JSON.parse(localStorage.getItem(chave)));
        }
    }
    return contas;
}

// O cadastro público e o painel usam esta função para criar contas.
async function cadastrarConta(nome, email, senha, confirmacao, perfil, verificarPermissao) {
    // Retira espaços nas pontas e usa letras minúsculas no e-mail para localizar a mesma conta no login.
    nome = nome.trim();
    email = email.trim().toLowerCase();
    // Interrompe o cadastro se o nome ficou vazio.
    if (!nome) {
        throw new Error("Informe seu nome.");
    }
    // Exige texto antes e depois de @ e um ponto no domínio, sem espaços.
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Informe um e-mail válido.");
    }
    // Exige que a pessoa preencha a senha.
    if (!senha) {
        throw new Error("Informe uma senha.");
    }
    // A confirmação precisa ser igual à primeira senha digitada.
    if (senha !== confirmacao) {
        throw new Error("As senhas não coincidem.");
    }
    // Usa o e-mail como parte da chave e recusa uma conta já cadastrada.
    const chave = "galo-de-ouro:usuario:" + email;
    if (localStorage.getItem(chave) !== null) {
        throw new Error("Já existe uma conta com esse e-mail.");
    }
    // Cada conta recebe um salt aleatório antes do cálculo do hash.
    const salt = crypto.getRandomValues(new Uint8Array(16));
    // Aguarda o cálculo do hash com o salt e 600 mil repetições.
    const iteracoes = 600000;
    const hash = await calcularHashSenha(senha, salt, iteracoes);
    // Aceita clientes diretamente e exige uma confirmação de permissão para criar administradores.
    if (perfil !== "cliente" && (perfil !== "administrador" || !verificarPermissao || !verificarPermissao())) {
        throw new Error("Acesso administrativo necessário.");
    }
    // Confere se o e-mail foi cadastrado enquanto o hash era calculado.
    if (localStorage.getItem(chave) !== null) {
        throw new Error("Já existe uma conta com esse e-mail.");
    }
    // Converte a conta em texto JSON e salva no navegador usando a chave daquele e-mail.
    localStorage.setItem(chave, JSON.stringify({
        nome: nome, email: email, perfil: perfil,
        // Guarda os bytes do salt como lista, o número de repetições e o hash para conferir a senha no login.
        credencial: { salt: Array.from(salt), iteracoes: iteracoes, hash: hash }
    }));
}
