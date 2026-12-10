/* =========================
LISTA DE PERSONAGENS (SUPABASE)
========================= */

let usuarioAtual = null;

async function obterUsuarioLogado() {
    const { data: { session }, error } = await supabaseClient.auth.getSession();

    if (error || !session || !session.user) {
        window.location.href = "login.html";
        return null;
    }

    usuarioAtual = session.user;
    return usuarioAtual;
}

function extrairNome(ficha) {
    if (ficha.nome_personagem) return ficha.nome_personagem;
    if (ficha.dados && ficha.dados.nome) return ficha.dados.nome;
    return "Personagem sem nome";
}

function extrairNivel(ficha) {
    if (ficha.dados && ficha.dados.nivel) return ficha.dados.nivel;
    if (ficha.nivel) return ficha.nivel;
    return 1;
}

async function mostrarPersonagens() {
    const lista = document.getElementById("lista-personagens");
    if (!lista) return;

    lista.innerHTML = "<p>A carregar personagens...</p>";

    const user = await obterUsuarioLogado();
    if (!user) return;

    const { data: fichas, error } = await supabaseClient
        .from("fichas")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Erro ao carregar fichas:", error);
        lista.innerHTML = "<p>Não foi possível carregar os personagens. Tente novamente.</p>";
        return;
    }

    if (!fichas || fichas.length === 0) {
        lista.innerHTML = "<p>Nenhum personagem criado.</p>";
        return;
    }

    lista.innerHTML = "";

    fichas.forEach(function (ficha) {
        const card = document.createElement("div");
        card.classList.add("card-personagem");

        const nomeSeguro = String(extrairNome(ficha))
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");

        const nivelSeguro = String(extrairNivel(ficha))
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");

        card.innerHTML = `
            <h2>${nomeSeguro}</h2>
            <p>Nível ${nivelSeguro}</p>
            <button type="button" onclick="abrirPersonagem('${ficha.id}')">
                Abrir
            </button>
            <button type="button" onclick="excluirPersonagem('${ficha.id}')">
                Excluir
            </button>
        `;

        lista.appendChild(card);
    });
}

/* =========================
ABRIR PERSONAGEM
========================= */

function abrirPersonagem(id) {
    localStorage.setItem("personagemAtual", id);
    window.location.href = "ficha.html";
}

/* =========================
CRIAR NOVO PERSONAGEM
========================= */

function criarPersonagem() {
    localStorage.removeItem("personagemAtual");
    window.location.href = "ficha.html";
}

/* =========================
EXCLUIR PERSONAGEM
========================= */

async function excluirPersonagem(id) {
    const confirmarExclusao = confirm("Tem certeza de que deseja excluir este personagem?");
    if (!confirmarExclusao) {
        return;
    }

    const user = await obterUsuarioLogado();
    if (!user) return;

    const { error } = await supabaseClient
        .from("fichas")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

    if (error) {
        console.error("Erro ao excluir personagem:", error);
        alert("Não foi possível excluir o personagem.");
        return;
    }

    const personagemAtual = localStorage.getItem("personagemAtual");
    if (String(personagemAtual) === String(id)) {
        localStorage.removeItem("personagemAtual");
    }

    await mostrarPersonagens();
}

/* =========================
INÍCIO DA PÁGINA
========================= */

mostrarPersonagens();
