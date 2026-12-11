let usuarioLogado = null;
let campanhaAtual = null;
let inscricaoRealtime = null;

function escaparTexto(valor) {
    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function gerarCodigoCampanha() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let codigo = "";
    for (let i = 0; i < 7; i++) {
        codigo += chars[Math.floor(Math.random() * chars.length)];
    }
    return codigo;
}

function obterCodigoDaUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("codigo");
}

function montarLinkConvite(codigo) {
    return `${window.location.origin}/campanhas.html?codigo=${encodeURIComponent(codigo)}`;
}

async function garantirUsuario() {
    const { data: { session }, error } = await supabaseClient.auth.getSession();
    if (error || !session || !session.user) {
        window.location.href = "login.html";
        return null;
    }
    usuarioLogado = session.user;
    return usuarioLogado;
}

async function criarCampanha(evento) {
    evento.preventDefault();
    const nome = document.getElementById("nome-campanha").value.trim();
    const descricao = document.getElementById("descricao-campanha").value.trim();

    if (!nome) return;

    const codigo = gerarCodigoCampanha();
    const { data, error } = await supabaseClient
        .from("campanhas")
        .insert({
            codigo,
            nome,
            descricao,
            mestre_id: usuarioLogado.id
        })
        .select()
        .single();

    if (error) {
        console.error("Erro ao criar campanha:", error);
        alert("Não foi possível criar a campanha.");
        return;
    }

    document.getElementById("form-criar-campanha").reset();
    await carregarMinhasCampanhas();
    window.location.href = montarLinkConvite(data.codigo);
}

async function carregarMinhasCampanhas() {
    const container = document.getElementById("minhas-campanhas");
    if (!container) return;

    const { data, error } = await supabaseClient
        .from("campanhas")
        .select("*")
        .eq("mestre_id", usuarioLogado.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Erro ao listar campanhas:", error);
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = "<p>Você ainda não criou nenhuma campanha.</p>";
        return;
    }

    container.innerHTML = "";
    data.forEach((camp) => {
        const card = document.createElement("div");
        card.classList.add("card-item");
        card.innerHTML = `
            <h3>${escaparTexto(camp.nome)}</h3>
            <p>${escaparTexto(camp.descricao || "Sem descrição")}</p>
            <p><strong>Código:</strong> ${escaparTexto(camp.codigo)}</p>
            <a class="botao-criar-personagem" href="${montarLinkConvite(camp.codigo)}">
                Abrir Escudo do Mestre
            </a>
        `;
        container.appendChild(card);
    });
}

async function carregarFichasDoJogador() {
    const select = document.getElementById("select-ficha-jogador");
    if (!select) return;

    const { data: fichas, error } = await supabaseClient
        .from("fichas")
        .select("id, nome_personagem, dados")
        .eq("user_id", usuarioLogado.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Erro ao buscar fichas:", error);
        return;
    }

    select.innerHTML = "";
    if (!fichas || fichas.length === 0) {
        select.innerHTML = `<option value="">Você não tem fichas salvas</option>`;
        return;
    }

    fichas.forEach((f) => {
        const nome = f.nome_personagem || f.dados?.nome || "Personagem";
        const nivel = f.dados?.nivel || 1;
        const opt = document.createElement("option");
        opt.value = f.id;
        opt.textContent = `${nome} (Nível ${nivel})`;
        select.appendChild(opt);
    });
}

async function carregarFichaNaCampanha() {
    const statusEl = document.getElementById("status-ficha-campanha");
    const fichaId = document.getElementById("select-ficha-jogador").value;

    if (!campanhaAtual || !fichaId) {
        if (statusEl) statusEl.textContent = "Selecione uma ficha válida primeiro.";
        return;
    }

    const { error } = await supabaseClient
        .from("campanha_jogadores")
        .upsert(
            {
                campanha_id: campanhaAtual.id,
                jogador_id: usuarioLogado.id,
                ficha_id: fichaId
            },
            { onConflict: "campanha_id,jogador_id" }
        );

    if (error) {
        console.error("Erro ao carregar ficha na campanha:", error);
        if (statusEl) statusEl.textContent = "Erro ao vincular ficha à campanha.";
        return;
    }

    localStorage.setItem("campanhaAtivaId", String(campanhaAtual.id));
    localStorage.setItem("campanhaAtivaCodigo", String(campanhaAtual.codigo));
    localStorage.setItem("personagemAtual", String(fichaId));

    if (statusEl) {
        statusEl.textContent = "Ficha carregada na campanha! Você já pode abrir a ficha e rolar dados para o mestre ver.";
    }

    await carregarJogadoresDaCampanha();
}

async function carregarJogadoresDaCampanha() {
    const listaEl = document.getElementById("lista-jogadores-campanha");
    if (!listaEl || !campanhaAtual) return;

    const { data: vinculos, error } = await supabaseClient
        .from("campanha_jogadores")
        .select("id, jogador_id, ficha_id")
        .eq("campanha_id", campanhaAtual.id);

    if (error) {
        console.error("Erro ao carregar jogadores:", error);
        return;
    }

    if (!vinculos || vinculos.length === 0) {
        listaEl.innerHTML = "<p>Nenhum jogador carregou ficha ainda.</p>";
        return;
    }

    const idsFichas = vinculos.map((v) => v.ficha_id).filter(Boolean);
    let mapaFichas = {};

    if (idsFichas.length > 0) {
        const { data: fichas } = await supabaseClient
            .from("fichas")
            .select("id, nome_personagem, dados")
            .in("id", idsFichas);

        (fichas || []).forEach((f) => {
            mapaFichas[String(f.id)] = f;
        });
    }

    listaEl.innerHTML = "";
    vinculos.forEach((v) => {
        const ficha = mapaFichas[String(v.ficha_id)];
        const nomePers = ficha?.nome_personagem || ficha?.dados?.nome || "Personagem";
        const nivelPers = ficha?.dados?.nivel || 1;
        const vidaAtual = ficha?.dados?.vidaAtual ?? "-";
        const lumenAtual = ficha?.dados?.lumenAtual ?? "-";
        const podeRemover =
            usuarioLogado &&
            (usuarioLogado.id === campanhaAtual.mestre_id || usuarioLogado.id === v.jogador_id);

        const card = document.createElement("div");
        card.classList.add("card-item");
        card.innerHTML = `
            <h4>${escaparTexto(nomePers)}</h4>
            <p>Nível ${escaparTexto(nivelPers)} • PV: ${escaparTexto(vidaAtual)} • Lúmen: ${escaparTexto(lumenAtual)}</p>
            ${
                podeRemover
                    ? `<button type="button" onclick="removerJogadorDaCampanha('${v.id}', '${escaparTexto(nomePers)}')">Remover da campanha</button>`
                    : ""
            }
        `;
        listaEl.appendChild(card);
    });
}

async function carregarRolagensDaCampanha() {
    const feedEl = document.getElementById("feed-rolagens");
    if (!feedEl || !campanhaAtual) return;

    const { data: rolagens, error } = await supabaseClient
        .from("rolagens")
        .select("*")
        .eq("campanha_id", campanhaAtual.id)
        .order("created_at", { ascending: false })
        .limit(40);

    if (error) {
        console.error("Erro ao carregar rolagens:", error);
        return;
    }

    if (!rolagens || rolagens.length === 0) {
        feedEl.innerHTML = "<p>Nenhuma rolagem registrada nesta campanha ainda.</p>";
        return;
    }

    feedEl.innerHTML = "";
    rolagens.forEach((r) => {
        const hora = new Date(r.created_at).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        });
        const item = document.createElement("div");
        item.classList.add("log-rolagem");
        item.innerHTML = `
            <strong>${escaparTexto(r.personagem_nome)}</strong> — ${escaparTexto(r.titulo)}:
            <strong>${escaparTexto(r.total)}</strong>
            <span>(${escaparTexto(r.detalhes)})</span>
            <small style="opacity: 0.7;"> • ${escaparTexto(hora)}</small>
        `;
        feedEl.appendChild(item);
    });
}

function assinarTempoRealCampanha() {
    if (inscricaoRealtime) {
        supabaseClient.removeChannel(inscricaoRealtime);
    }

    inscricaoRealtime = supabaseClient
        .channel(`campanha-${campanhaAtual.id}`)
        .on(
            "postgres_changes",
            {
                event: "INSERT",
                schema: "public",
                table: "rolagens",
                filter: `campanha_id=eq.${campanhaAtual.id}`
            },
            () => {
                carregarRolagensDaCampanha();
            }
        )
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "campanha_jogadores",
                filter: `campanha_id=eq.${campanhaAtual.id}`
            },
            () => {
                carregarJogadoresDaCampanha();
            }
        )
        .subscribe();
}

async function iniciarCampanhaPorCodigo(codigo) {
    const { data: camp, error } = await supabaseClient
        .from("campanhas")
        .select("*")
        .eq("codigo", codigo.trim().toUpperCase())
        .maybeSingle();

    if (error || !camp) {
        alert("Campanha não encontrada.");
        return;
    }

    campanhaAtual = camp;
    localStorage.setItem("campanhaAtivaId", String(camp.id));
    localStorage.setItem("campanhaAtivaCodigo", String(camp.codigo));

    const painel = document.getElementById("painel-mesa-ativa");
    painel.style.display = "block";

    document.getElementById("titulo-campanha-ativa").textContent = camp.nome;
    document.getElementById("descricao-campanha-ativa").textContent = camp.descricao || "";

    const linkConvite = montarLinkConvite(camp.codigo);
    document.getElementById("texto-link-convite").textContent = linkConvite;

    document.getElementById("btn-copiar-link").onclick = async () => {
        try {
            await navigator.clipboard.writeText(linkConvite);
            alert("Link da campanha copiado!");
        } catch {
            alert(linkConvite);
        }
    };

    document.getElementById("btn-carregar-ficha").onclick = carregarFichaNaCampanha;

    await carregarFichasDoJogador();
    await carregarJogadoresDaCampanha();
    await carregarRolagensDaCampanha();
    assinarTempoRealCampanha();
}

document.addEventListener("DOMContentLoaded", async () => {
    const user = await garantirUsuario();
    if (!user) return;

    document.getElementById("form-criar-campanha").addEventListener("submit", criarCampanha);
    await carregarMinhasCampanhas();

    const codigoUrl = obterCodigoDaUrl();
    if (codigoUrl) {
        await iniciarCampanhaPorCodigo(codigoUrl);
    }
});

async function removerJogadorDaCampanha(vinculoId, nomePersonagem) {
    if (!vinculoId) return;

    const confirmar = confirm(`Remover "${nomePersonagem}" desta campanha?`);
    if (!confirmar) return;

    const { error } = await supabaseClient
        .from("campanha_jogadores")
        .delete()
        .eq("id", vinculoId);

    if (error) {
        console.error("Erro ao remover personagem da campanha:", error);
        alert("Não foi possível remover o personagem da campanha.");
        return;
    }

    if (String(localStorage.getItem("campanhaAtivaId")) === String(campanhaAtual?.id)) {
        const { data: vinculoRestante } = await supabaseClient
            .from("campanha_jogadores")
            .select("id")
            .eq("campanha_id", campanhaAtual.id)
            .eq("jogador_id", usuarioLogado.id)
            .maybeSingle();

        if (!vinculoRestante) {
            localStorage.removeItem("campanhaAtivaId");
            localStorage.removeItem("campanhaAtivaCodigo");
        }
    }

    await carregarJogadoresDaCampanha();
}
