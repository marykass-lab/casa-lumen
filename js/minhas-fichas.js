/* =========================
LISTA DE PERSONAGENS (SUPABASE)
========================= */

let usuarioAtual = null;

async function obterUsuarioLogado() {
    if (typeof supabaseClient === "undefined") {
        alert("Erro de conexão com o Supabase. Recarregue a página.");
        return null;
    }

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

function escaparHTML(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

async function mostrarPersonagens() {
    const lista = document.getElementById("lista-personagens");
    if (!lista) return;

    lista.innerHTML = "<p>Carregando personagens...</p>";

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

        const nomeSeguro = escaparHTML(extrairNome(ficha));
        const nivelSeguro = escaparHTML(extrairNivel(ficha));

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
ABRIR / CRIAR / EXCLUIR
========================= */

function abrirPersonagem(id) {
    localStorage.setItem("personagemAtual", id);
    window.location.href = "ficha.html";
}

function criarPersonagem() {
    localStorage.removeItem("personagemAtual");
    window.location.href = "ficha.html";
}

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
RECUPERAR FICHAS DO NAVEGADOR
========================= */

function normalizarObjetoFicha(itemBruto) {
    if (!itemBruto || typeof itemBruto !== "object") {
        return null;
    }

    const dadosInternos =
        itemBruto.dados && typeof itemBruto.dados === "object"
            ? { ...itemBruto.dados }
            : { ...itemBruto };

    delete dadosInternos.id;
    delete dadosInternos.user_id;
    delete dadosInternos.created_at;

    const nomePersonagem =
        (typeof itemBruto.nome_personagem === "string" && itemBruto.nome_personagem.trim()) ||
        (typeof dadosInternos.nome === "string" && dadosInternos.nome.trim()) ||
        (typeof itemBruto.nome === "string" && itemBruto.nome.trim()) ||
        "Personagem Recuperado";

    if (!dadosInternos.nome) {
        dadosInternos.nome = nomePersonagem;
    }

    return {
        nome_personagem: nomePersonagem,
        dados: dadosInternos
    };
}

async function recuperarFichasLocalStorage() {
    const statusEl = document.getElementById("status-recuperacao");
    const bruto = localStorage.getItem("casaLumenPersonagens");

    if (!bruto) {
        const msg = "Nenhuma ficha antiga encontrada neste navegador.";
        if (statusEl) statusEl.textContent = msg;
        alert(msg);
        return;
    }

    let listaLocal;
    try {
        listaLocal = JSON.parse(bruto);
    } catch (erro) {
        console.error("Erro ao ler fichas locais:", erro);
        const msg = "Os dados locais estão em um formato inválido.";
        if (statusEl) statusEl.textContent = msg;
        alert(msg);
        return;
    }

    if (!Array.isArray(listaLocal) || listaLocal.length === 0) {
        const msg = "Nenhuma ficha antiga encontrada neste navegador.";
        if (statusEl) statusEl.textContent = msg;
        alert(msg);
        return;
    }

    const user = await obterUsuarioLogado();
    if (!user) return;

    if (statusEl) {
        statusEl.textContent = `Recuperando ${listaLocal.length} ficha(s) para a sua conta...`;
    }

    let importadas = 0;
    let falhas = 0;

    for (const item of listaLocal) {
        const fichaFormatada = normalizarObjetoFicha(item);
        if (!fichaFormatada) {
            falhas++;
            continue;
        }

        const { error } = await supabaseClient
            .from("fichas")
            .insert({
                user_id: user.id,
                nome_personagem: fichaFormatada.nome_personagem,
                dados: fichaFormatada.dados
            });

        if (error) {
            console.error("Erro ao importar ficha local:", error);
            falhas++;
        } else {
            importadas++;
        }
    }

    if (importadas > 0 && falhas === 0) {
        localStorage.removeItem("casaLumenPersonagens");
    }

    const resumo =
        falhas === 0
            ? `${importadas} ficha(s) recuperada(s) com sucesso!`
            : `${importadas} ficha(s) recuperada(s) e ${falhas} com erro.`;

    if (statusEl) statusEl.textContent = resumo;
    alert(resumo);

    await mostrarPersonagens();
}


/* =========================
IMPORTAR ARQUIVO .JSON
========================= */

function configurarImportacaoJson() {
    const inputJson = document.getElementById("input-importar-json");
    const statusEl = document.getElementById("status-recuperacao");
    if (!inputJson) return;

    inputJson.addEventListener("change", async function (evento) {
        const arquivo = evento.target.files[0];
        if (!arquivo) return;

        try {
            const texto = await arquivo.text();
            const parsed = JSON.parse(texto);
            const listaItens = Array.isArray(parsed) ? parsed : [parsed];

            const user = await obterUsuarioLogado();
            if (!user) return;

            if (statusEl) statusEl.textContent = "Importando arquivo...";

            let importadas = 0;
            for (const item of listaItens) {
                const fichaFormatada = normalizarObjetoFicha(item);
                if (!fichaFormatada) continue;

                const { error } = await supabaseClient
                    .from("fichas")
                    .insert({
                        user_id: user.id,
                        nome_personagem: fichaFormatada.nome_personagem,
                        dados: fichaFormatada.dados
                    });

                if (!error) importadas++;
            }

            const resumo =
                importadas > 0
                    ? `${importadas} ficha(s) importada(s) para o Supabase!`
                    : "Não foi possível encontrar fichas válidas no arquivo.";

            if (statusEl) statusEl.textContent = resumo;
            alert(resumo);

            await mostrarPersonagens();
        } catch (erro) {
            console.error("Erro ao importar JSON:", erro);
            const msg = "Arquivo JSON inválido.";
            if (statusEl) statusEl.textContent = msg;
            alert(msg);
        } finally {
            inputJson.value = "";
        }
    });
}


/* =========================
INÍCIO DA PÁGINA
========================= */

configurarImportacaoJson();
mostrarPersonagens();
