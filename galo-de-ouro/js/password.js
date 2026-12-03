// O login repete o PBKDF2 com o salt e o número de iterações usados no cadastro.
async function calcularHashSenha(senha, salt, iteracoes) {
    // Converte a senha em bytes e prepara uma chave que o navegador pode usar no PBKDF2.
    const chave = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(senha),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    // Combina a chave com o salt e repete o cálculo com SHA-256 para produzir 256 bits.
    const resultado = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: iteracoes,
            hash: "SHA-256"
        },
        chave,
        256
    );

    // Escreve cada byte com dois dígitos hexadecimais e junta tudo em um texto.
    return Array.from(new Uint8Array(resultado), function (byte) {
        return byte.toString(16).padStart(2, "0");
    }).join("");
}

