// Credenciais públicas e fictícias, usadas apenas na demonstração local.
const administradorDemo = {
    nome: "Adm",
    email: "admin@galodeouro.demo",
    senha: "GaloDemo123!",
    perfil: "administrador"
};

// Procura a conta de demonstração pela mesma chave usada no cadastro.
async function garantirAdministradorDemo() {
    const chave = "galo-de-ouro:usuario:" + administradorDemo.email;
    // Só cria na primeira utilização; preserva o perfil alterado pelo painel.
    if (localStorage.getItem(chave) === null) {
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
}
