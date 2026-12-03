// Guarda os dois formulários, o título e o botão que alterna a tela.
const formularioLogin = document.getElementById("login-form");

const formularioCadastro = document.getElementById("register-form");

const tituloAcesso = document.getElementById("auth-title");

const botaoAlternar = document.getElementById("auth-toggle");

// Ao enviar o login, verifica os dados nesta página antes de navegar.
formularioLogin.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    // Lê o e-mail sem espaços nas pontas e em minúsculas, preservando a senha como foi digitada.
    const email = document.getElementById("login-email").value.trim().toLowerCase();

    const senha = document.getElementById("login-password").value;

    // Bloqueia outro envio e mostra que a verificação começou.
    const mensagemLogin = document.getElementById("login-message");
    const botaoEntrar = formularioLogin.querySelector("button[type='submit']");
    botaoEntrar.disabled = true;
    mensagemLogin.textContent = "Verificando conta...";

    try {
        // Prepara a conta de demonstração para que ela também possa entrar no primeiro uso.
        if (!globalThis.crypto?.subtle) {
            mensagemLogin.textContent = "Abra o site por HTTPS ou pelo localhost para entrar. Este endereço não permite verificar a senha.";
            return;
        }
        if (email === "admin2@galodeouro.demo") {
            await garantirSegundoAdministradorDemo();
        } else if (email === administradorDemo.email) {
            await garantirAdministradorOriginal();
        }
        // Busca a conta pelo e-mail e transforma o texto salvo em objeto.
        const usuario = JSON.parse(localStorage.getItem("galo-de-ouro:usuario:" + email));
        // Se a conta não existir, mostra o aviso de credenciais incorretas e para.
        if (!usuario) {
            mensagemLogin.textContent = "E-mail ou senha incorretos.";
            return;
        }
        // Compara o resultado do cálculo com o hash salvo no cadastro.
        const hash = await calcularHashSenha(senha,
            new Uint8Array(usuario.credencial.salt), usuario.credencial.iteracoes);
        // Se o hash for diferente, mostra o mesmo aviso e mantém a pessoa no login.
        if (hash !== usuario.credencial.hash) {
            mensagemLogin.textContent = "E-mail ou senha incorretos.";
            return;
        }
        if (email === administradorDemo.email && senha === administradorDemo.senha &&
            usuario.perfil !== administradorDemo.perfil) {
            usuario.perfil = administradorDemo.perfil;
            localStorage.setItem("galo-de-ouro:usuario:" + email, JSON.stringify(usuario));
        }
        // Salva o nome, o e-mail e o perfil da conta na sessão desta aba.
        sessionStorage.setItem("galo-de-ouro:sessao", JSON.stringify({
            nome: usuario.nome,
            email: email,
            perfil: usuario.perfil
        }));
        mensagemLogin.textContent = "Login realizado. Redirecionando...";
        // O administrador segue para o painel e o cliente segue para a loja.
        window.location.href = usuario.perfil === "administrador" ? "painel.html" : "loja.html";
    } catch {
        // Avisa quando uma falha na leitura da conta ou na verificação impede o login.
        mensagemLogin.textContent = "Não foi possível entrar. Confira os dados salvos e tente novamente.";
    } finally {
        // Libera o botão ao terminar a tentativa de entrada.
        botaoEntrar.disabled = false;
    }
});

// Ao trocar de formulário, limpa os avisos e foca o primeiro campo visível.
botaoAlternar.addEventListener("click", function () {
    document.getElementById("login-message").textContent = "";
    document.getElementById("register-message").textContent = "";

    // Se o cadastro estiver escondido, exibe seus campos e leva o foco ao nome.
    if (formularioCadastro.hidden) {
        formularioLogin.hidden = true;
        formularioCadastro.hidden = false;

        tituloAcesso.textContent = "Crie sua conta";
        botaoAlternar.textContent = "Já tem conta? Entrar";

        document.getElementById("register-name").focus();
    } else {
        // Na volta ao login, troca os textos dos controles e leva o foco ao e-mail.
        formularioCadastro.hidden = true;
        formularioLogin.hidden = false;

        tituloAcesso.textContent = "Entre em sua conta";
        botaoAlternar.textContent = "Não tem conta? Cadastre-se";

        document.getElementById("login-email").focus();
    }
});

// Ao enviar o cadastro, mantém a página aberta para mostrar o resultado.
formularioCadastro.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    // Lê o nome, padroniza o e-mail e recolhe as duas senhas para comparação.
    const nome = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim().toLowerCase();

    const senha = document.getElementById("register-password").value;
    const confirmacaoSenha = document.getElementById("register-confirm-password").value;
    const mensagemCadastro = document.getElementById("register-message");

    // Desativa o botão enquanto o navegador cria a conta.
    const botaoCadastrar = formularioCadastro.querySelector("button[type='submit']");
    botaoCadastrar.disabled = true;
    mensagemCadastro.textContent = "Criando conta...";
    try {
        await garantirAdministradorDemo();
        // O cadastro público sempre cria uma conta de cliente.
        await cadastrarConta(nome, email, senha, confirmacaoSenha, "cliente");
        // Limpa os campos e orienta a pessoa a entrar com a conta criada.
        formularioCadastro.reset();
        mensagemCadastro.textContent = "Conta criada. Agora você já pode entrar.";
    } catch (erro) {
        // Mostra um aviso para falhas do navegador ou a mensagem específica do cadastro.
        mensagemCadastro.textContent = erro instanceof DOMException
            ? "Não foi possível salvar a conta neste navegador." : erro.message;
    } finally {
        // Libera o botão mesmo quando o cadastro falha.
        botaoCadastrar.disabled = false;
    }
});
