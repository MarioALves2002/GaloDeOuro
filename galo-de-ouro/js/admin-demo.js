// Credenciais públicas e fictícias, usadas apenas na demonstração local.
const administradorDemo = {
    nome: "Adm",
    email: "admin@galodeouro.demo",
    senha: "GaloDemo123!",
    perfil: "administrador"
};

// Procura a conta de demonstração pela mesma chave usada no cadastro.
async function garantirAdministradorDemo() {
    await garantirAdministradorOriginal();
    await garantirSegundoAdministradorDemo();
}

async function garantirAdministradorOriginal() {
    const chave = "galo-de-ouro:usuario:" + administradorDemo.email;
    const contaSalva = localStorage.getItem(chave);
    if (contaSalva !== null) {
        return;
    }
        try {
            // A demonstração autoriza a criação desta conta inicial pelo cadastro compartilhado.
            await cadastrarConta(administradorDemo.nome, administradorDemo.email,
                administradorDemo.senha, administradorDemo.senha, "administrador", function () { return true; });
        } catch (erro) {
            // Se outra aba já criou a conta, pode continuar; se a chave segue ausente, repassa o erro.
            if (localStorage.getItem(chave) === null) {
                throw erro;
            }
        }
}

async function garantirSegundoAdministradorDemo() {
    const email = "admin2@galodeouro.demo";
    const senha = "GaloDemo2!2026";
    const chave = "galo-de-ouro:usuario:" + email;
    if (localStorage.getItem(chave) !== null) {
        return;
    }
    try {
        await cadastrarConta("Admin 2", email, senha, senha, "administrador", () => true);
    } catch (erro) {
        if (localStorage.getItem(chave) === null) {
            throw erro;
        }
    }
}
