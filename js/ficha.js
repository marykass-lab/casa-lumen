/* =========================
   ROLAGEM DE DADOS
========================= */

function rolarDado(idAtributo) {
    const campoAtributo = document.getElementById(idAtributo);
    const atributo = Number(campoAtributo?.value) || 0;
    const dado1 = Math.floor(Math.random() * 6) + 1;
    const dado2 = Math.floor(Math.random() * 6) + 1;
    const total = dado1 + dado2 + atributo;

    const detalhes = dado1 + " + " + dado2 + " + " + atributo;
    const elResultado = document.getElementById("resultado");
    const elDetalhes = document.getElementById("detalhes-rolagem");
    if (elResultado) elResultado.textContent = total;
    if (elDetalhes) elDetalhes.textContent = detalhes;

    const rotuloAtributo =
        document.querySelector(`label[for="${idAtributo}"]`)?.textContent?.trim() || idAtributo;
    registrarRolagemCampanha(`Atributo: ${rotuloAtributo}`, detalhes, total);
}


/* =========================
   PONTOS DE VIDA
========================= */

let vidaAtual = 0;
let vidaMaxima = 0;

function calcularVida() {
    const atributo1 = Number(document.getElementById("atributo1")?.value) || 0;
    const vidaMaximaAnterior = vidaMaxima;
    vidaMaxima = atributo1 * 10;

    if (vidaMaximaAnterior === 0 && vidaAtual === 0) {
        vidaAtual = vidaMaxima;
    }
    if (vidaAtual > vidaMaxima) vidaAtual = vidaMaxima;
    if (vidaAtual < 0) vidaAtual = 0;

    const elAtual = document.getElementById("vida-atual");
    const elMax = document.getElementById("vida-maxima");
    if (elAtual) elAtual.textContent = vidaAtual;
    if (elMax) elMax.textContent = vidaMaxima;
}

function alterarVida(valor) {
    vidaAtual = vidaAtual + valor;
    if (vidaAtual < 0) vidaAtual = 0;
    if (vidaAtual > vidaMaxima) vidaAtual = vidaMaxima;

    const elAtual = document.getElementById("vida-atual");
    if (elAtual) elAtual.textContent = vidaAtual;
}


/* =========================
   PONTOS DE LÚMEN
========================= */

let lumenAtual = 0;
let lumenMaximo = 0;

function calcularLumen() {
    const atributo4 = Number(document.getElementById("atributo4")?.value) || 0;
    const lumenMaximoAnterior = lumenMaximo;
    lumenMaximo = atributo4 * 10;

    if (lumenMaximoAnterior === 0 && lumenAtual === 0) {
        lumenAtual = lumenMaximo;
    }
    if (lumenAtual > lumenMaximo) lumenAtual = lumenMaximo;
    if (lumenAtual < 0) lumenAtual = 0;

    const elAtual = document.getElementById("lumen-atual");
    const elMax = document.getElementById("lumen-maximo");
    if (elAtual) elAtual.textContent = lumenAtual;
    if (elMax) elMax.textContent = lumenMaximo;
}

function alterarLumen(valor) {
    lumenAtual = lumenAtual + valor;
    if (lumenAtual < 0) lumenAtual = 0;
    if (lumenAtual > lumenMaximo) lumenAtual = lumenMaximo;

    const elAtual = document.getElementById("lumen-atual");
    if (elAtual) elAtual.textContent = lumenAtual;
}


/* =========================
   PONTOS DE TENSÃO
========================= */

let tensaoAtual = 0;

function alterarTensao(valor) {
    tensaoAtual = tensaoAtual + valor;
    if (tensaoAtual < 0) tensaoAtual = 0;
    if (tensaoAtual > 10) tensaoAtual = 10;

    const elAtual = document.getElementById("tensao-atual");
    if (elAtual) elAtual.textContent = tensaoAtual;
}


/* =========================
   PERÍCIAS
========================= */

function rolarPericia(idPericia) {
    const campoPericia = document.getElementById(idPericia);
    const bonusPericia = Number(campoPericia?.value) || 0;
    const dado1 = Math.floor(Math.random() * 6) + 1;
    const dado2 = Math.floor(Math.random() * 6) + 1;
    const total = dado1 + dado2 + bonusPericia;

    const detalhes = dado1 + " + " + dado2 + " + " + bonusPericia;
    const elResultado = document.getElementById("resultado");
    const elDetalhes = document.getElementById("detalhes-rolagem");
    if (elResultado) elResultado.textContent = total;
    if (elDetalhes) elDetalhes.textContent = detalhes;

    const rotuloPericia =
        document.querySelector(`label[for="${idPericia}"]`)?.textContent?.trim() ||
        campoPericia?.closest(".pericia")?.querySelector("span")?.textContent?.trim() ||
        idPericia;
    registrarRolagemCampanha(`Perícia: ${rotuloPericia}`, detalhes, total);
}


/* =========================
   ROLAGEM COMBINADA
========================= */

function rolarCombinado() {
    const idPericia = document.getElementById("pericia-selecionada")?.value || "";
    const idAtributo = document.getElementById("atributo-selecionado")?.value || "";

    let bonusPericia = 0;
    let bonusAtributo = 0;

    if (idPericia !== "") {
        bonusPericia = Number(document.getElementById(idPericia)?.value) || 0;
    }
    if (idAtributo !== "") {
        bonusAtributo = Number(document.getElementById(idAtributo)?.value) || 0;
    }

    const dado1 = Math.floor(Math.random() * 6) + 1;
    const dado2 = Math.floor(Math.random() * 6) + 1;
    const total = dado1 + dado2 + bonusPericia + bonusAtributo;

    const detalhes =
        dado1 + " + " + dado2 + " + Perícia (" + bonusPericia + ") + Atributo (" + bonusAtributo + ")";
    const elResultado = document.getElementById("resultado");
    const elDetalhes = document.getElementById("detalhes-rolagem");
    if (elResultado) elResultado.textContent = total;
    if (elDetalhes) elDetalhes.textContent = detalhes;

    registrarRolagemCampanha("Rolagem Combinada", detalhes, total);
}


/* =========================
   PODERES E MAGIAS
========================= */

function adicionarPoder(
    nome = "",
    descricao = "",
    custoLumen = 0,
    quantidadeDano = 1,
    dadoDano = 6
) {
    const listaPoderes = document.getElementById("lista-poderes");
    if (!listaPoderes) return;

    const novoPoder = document.createElement("div");
    novoPoder.classList.add("poder");

    novoPoder.innerHTML = `
        <input type="text" class="nome-poder" placeholder="Nome do poder ou magia">
        <textarea class="descricao-poder" placeholder="Descrição ou efeito"></textarea>

        <div class="campo-mecanica-poder">
            <label>Custo de Lúmen</label>
            <input type="number" class="custo-lumen-poder" value="0" min="0">
        </div>

        <div class="campo-mecanica-poder">
            <label>Qtd. de Dados</label>
            <input type="number" class="quantidade-dano-poder" value="1" min="1">
        </div>

        <div class="campo-mecanica-poder">
            <label>Dado de Dano</label>
            <select class="dado-dano-poder">
                <option value="4">d4</option>
                <option value="6">d6</option>
                <option value="8">d8</option>
                <option value="10">d10</option>
                <option value="12">d12</option>
                <option value="20">d20</option>
            </select>
        </div>

        <button type="button" class="botao-usar-poder" onclick="usarPoder(this)">Usar</button>
        <button type="button" class="botao-dano-poder" onclick="rolarDanoPoder(this)">Rolar Dano</button>
        <button type="button" class="botao-remover-poder" onclick="removerPoder(this)">Remover</button>
    `;

    listaPoderes.appendChild(novoPoder);
    novoPoder.querySelector(".nome-poder").value = nome;
    novoPoder.querySelector(".descricao-poder").value = descricao;
    novoPoder.querySelector(".custo-lumen-poder").value = custoLumen;
    novoPoder.querySelector(".quantidade-dano-poder").value = quantidadeDano;
    novoPoder.querySelector(".dado-dano-poder").value = String(dadoDano);
}

function usarPoder(botao) {
    const poder = botao.closest(".poder");
    if (!poder) return;

    const custo = Number(poder.querySelector(".custo-lumen-poder")?.value) || 0;
    if (custo < 0) return;

    const elResultado = document.getElementById("resultado");
    const elDetalhes = document.getElementById("detalhes-rolagem");

    if (lumenAtual < custo) {
        if (elResultado) elResultado.textContent = "Lúmen insuficiente";
        if (elDetalhes) elDetalhes.textContent = "Você precisa de " + custo + " Pontos de Lúmen.";
        return;
    }

    lumenAtual -= custo;
    const elLumen = document.getElementById("lumen-atual");
    if (elLumen) elLumen.textContent = lumenAtual;

    const nome = poder.querySelector(".nome-poder")?.value || "Poder";
    if (elResultado) elResultado.textContent = nome;
    if (elDetalhes) elDetalhes.textContent = "Usado com sucesso. -" + custo + " Lúmen.";
}

function rolarDanoPoder(botao) {
    const poder = botao.closest(".poder");
    if (!poder) return;

    let quantidade = Number(poder.querySelector(".quantidade-dano-poder")?.value) || 1;
    if (quantidade < 1) quantidade = 1;

    const dado = Number(poder.querySelector(".dado-dano-poder")?.value) || 6;
    const resultados = [];
    let total = 0;

    for (let i = 0; i < quantidade; i++) {
        const resultado = Math.floor(Math.random() * dado) + 1;
        resultados.push(resultado);
        total += resultado;
    }

    const nome = poder.querySelector(".nome-poder")?.value || "Poder";
    const detalhes = nome + ": " + quantidade + "d" + dado + " → " + resultados.join(" + ");

    const elResultado = document.getElementById("resultado");
    const elDetalhes = document.getElementById("detalhes-rolagem");
    if (elResultado) elResultado.textContent = total;
    if (elDetalhes) elDetalhes.textContent = detalhes;

    registrarRolagemCampanha(`Poder: ${nome}`, detalhes, total);
}

function removerPoder(botao) {
    const poder = botao.closest(".poder");
    if (poder) poder.remove();
}


/* =========================
   INVENTÁRIO
========================= */

function adicionarItem(nome = "", quantidade = 1, descricao = "") {
    const listaItens = document.getElementById("lista-itens");
    if (!listaItens) return;

    const novoItem = document.createElement("div");
    novoItem.classList.add("item");

    novoItem.innerHTML = `
        <input type="text" class="nome-item" placeholder="Nome do item">
        <input type="number" class="quantidade-item" value="1" min="1">
        <textarea class="descricao-item" placeholder="Descrição"></textarea>
        <button type="button" class="botao-remover-item" onclick="removerItem(this)">Remover</button>
    `;

    listaItens.appendChild(novoItem);
    novoItem.querySelector(".nome-item").value = nome;
    novoItem.querySelector(".quantidade-item").value = quantidade;
    novoItem.querySelector(".descricao-item").value = descricao;
}

function removerItem(botao) {
    const item = botao.closest(".item");
    if (item) item.remove();
}


/* =========================
   ELEMENTOS DAS FOTOS
========================= */

const inputFotoPersonagem = document.getElementById("input-foto-personagem");
const fotoPersonagem = document.getElementById("foto-personagem");
const textoFotoPersonagem = document.getElementById("texto-foto-personagem");
const removerFotoPersonagem = document.getElementById("remover-foto-personagem");

const inputFotoLegado = document.getElementById("input-foto-legado");
const fotoLegado = document.getElementById("foto-legado");
const textoFotoLegado = document.getElementById("texto-foto-legado");
const removerFotoLegado = document.getElementById("remover-foto-legado");

let fotoPersonagemBase64 = "";
let fotoLegadoBase64 = "";

function comprimirImagem(arquivo, larguraMaxima = 900, alturaMaxima = 900, qualidade = 0.75) {
    return new Promise((resolve, reject) => {
        const leitor = new FileReader();

        leitor.onload = function (evento) {
            const imagem = new Image();

            imagem.onload = function () {
                let largura = imagem.width;
                let altura = imagem.height;

                const proporcao = Math.min(larguraMaxima / largura, alturaMaxima / altura, 1);
                largura = Math.round(largura * proporcao);
                altura = Math.round(altura * proporcao);

                const canvas = document.createElement("canvas");
                canvas.width = largura;
                canvas.height = altura;

                const contexto = canvas.getContext("2d");
                contexto.drawImage(imagem, 0, 0, largura, altura);

                resolve(canvas.toDataURL("image/webp", qualidade));
            };

            imagem.onerror = function () {
                reject(new Error("Não foi possível carregar a imagem."));
            };

            imagem.src = evento.target.result;
        };

        leitor.onerror = function () {
            reject(new Error("Não foi possível ler o arquivo."));
        };

        leitor.readAsDataURL(arquivo);
    });
}

function mostrarImagem(imagem, texto, botao, arquivo) {
    if (!imagem) return;

    if (arquivo) {
        imagem.src = arquivo;
        imagem.style.display = "block";
        if (texto) texto.style.display = "none";
        if (botao) botao.style.display = "block";
    } else {
        imagem.removeAttribute("src");
        imagem.style.display = "none";
        if (texto) texto.style.display = "block";
        if (botao) botao.style.display = "none";
    }
}

if (inputFotoPersonagem) {
    inputFotoPersonagem.addEventListener("change", async function (evento) {
        const arquivo = evento.target.files[0];
        if (!arquivo) return;

        if (!arquivo.type.startsWith("image/")) {
            alert("Selecione um arquivo de imagem.");
            inputFotoPersonagem.value = "";
            return;
        }

        try {
            fotoPersonagemBase64 = await comprimirImagem(arquivo);
            mostrarImagem(fotoPersonagem, textoFotoPersonagem, removerFotoPersonagem, fotoPersonagemBase64);
        } catch (erro) {
            console.error(erro);
            alert("Não foi possível carregar essa imagem. Tente outra foto.");
        }
    });
}

if (inputFotoLegado) {
    inputFotoLegado.addEventListener("change", async function (evento) {
        const arquivo = evento.target.files[0];
        if (!arquivo) return;

        if (!arquivo.type.startsWith("image/")) {
            alert("Selecione um arquivo de imagem.");
            inputFotoLegado.value = "";
            return;
        }

        try {
            fotoLegadoBase64 = await comprimirImagem(arquivo);
            mostrarImagem(fotoLegado, textoFotoLegado, removerFotoLegado, fotoLegadoBase64);
        } catch (erro) {
            console.error(erro);
            alert("Não foi possível carregar essa imagem. Tente outra foto.");
        }
    });
}

if (removerFotoPersonagem) {
    removerFotoPersonagem.addEventListener("click", function () {
        fotoPersonagemBase64 = "";
        if (inputFotoPersonagem) inputFotoPersonagem.value = "";
        mostrarImagem(fotoPersonagem, textoFotoPersonagem, removerFotoPersonagem, "");
    });
}

if (removerFotoLegado) {
    removerFotoLegado.addEventListener("click", function () {
        fotoLegadoBase64 = "";
        if (inputFotoLegado) inputFotoLegado.value = "";
        mostrarImagem(fotoLegado, textoFotoLegado, removerFotoLegado, "");
    });
}


/* =========================
   SALVAR PERSONAGEM
========================= */

async function salvarFicha() {
    const statusSalvamento = document.getElementById("status-salvamento");

    if (typeof supabaseClient === "undefined") {
        alert("Erro de conexão com o banco de dados. Recarregue a página.");
        return;
    }

    const campoNome = document.getElementById("nome");
    const nomePersonagem = campoNome ? campoNome.value.trim() : "";

    if (nomePersonagem === "") {
        if (statusSalvamento) statusSalvamento.textContent = "Digite o nome do personagem.";
        alert("Digite o nome do personagem antes de salvar.");
        return;
    }

    const { data: { session }, error: erroSessao } = await supabaseClient.auth.getSession();
    const user = session && session.user ? session.user : null;

    if (erroSessao || !user) {
        alert("Você precisa estar conectado para salvar sua ficha.");
        window.location.href = "login.html";
        return;
    }

    if (statusSalvamento) statusSalvamento.textContent = "Salvando...";

    const campos = document.querySelectorAll(
        'input[id]:not([type="file"]), select[id], textarea[id]'
    );

    const dadosFicha = {};
    campos.forEach(function (campo) {
        dadosFicha[campo.id] = campo.value;
    });

    dadosFicha.vidaAtual = vidaAtual;
    dadosFicha.lumenAtual = lumenAtual;
    dadosFicha.tensaoAtual = tensaoAtual;
    dadosFicha.fotoPersonagem = fotoPersonagemBase64;
    dadosFicha.fotoLegado = fotoLegadoBase64;

    const poderes = [];
    document.querySelectorAll(".poder").forEach(function (poder) {
        poderes.push({
            nome: poder.querySelector(".nome-poder")?.value || "",
            descricao: poder.querySelector(".descricao-poder")?.value || "",
            custoLumen: Number(poder.querySelector(".custo-lumen-poder")?.value) || 0,
            quantidadeDano: Number(poder.querySelector(".quantidade-dano-poder")?.value) || 1,
            dadoDano: Number(poder.querySelector(".dado-dano-poder")?.value) || 6
        });
    });
    dadosFicha.poderes = poderes;

    const inventario = [];
    document.querySelectorAll(".item").forEach(function (item) {
        inventario.push({
            nome: item.querySelector(".nome-item")?.value || "",
            quantidade: item.querySelector(".quantidade-item")?.value || 1,
            descricao: item.querySelector(".descricao-item")?.value || ""
        });
    });
    dadosFicha.inventario = inventario;

    const personagemAtual = localStorage.getItem("personagemAtual");

    const ficha = {
        user_id: user.id,
        nome_personagem: nomePersonagem,
        dados: dadosFicha
    };

    let resultado;

    if (personagemAtual) {
        resultado = await supabaseClient
            .from("fichas")
            .update(ficha)
            .eq("id", personagemAtual)
            .eq("user_id", user.id)
            .select();
    } else {
        resultado = await supabaseClient
            .from("fichas")
            .insert(ficha)
            .select();
    }

    if (resultado.error) {
        console.error("Erro ao salvar ficha:", resultado.error);
        if (statusSalvamento) statusSalvamento.textContent = "Erro ao salvar ficha.";
        alert("Não foi possível salvar a ficha: " + resultado.error.message);
        return;
    }

    if (resultado.data && resultado.data.length > 0) {
        localStorage.setItem("personagemAtual", String(resultado.data[0].id));
    } else if (personagemAtual) {
        localStorage.removeItem("personagemAtual");
        const tentativaNova = await supabaseClient
            .from("fichas")
            .insert(ficha)
            .select();

        if (!tentativaNova.error && tentativaNova.data && tentativaNova.data.length > 0) {
            localStorage.setItem("personagemAtual", String(tentativaNova.data[0].id));
        } else {
            if (statusSalvamento) statusSalvamento.textContent = "Erro ao salvar ficha.";
            alert("Não foi possível salvar a ficha.");
            return;
        }
    }

    if (statusSalvamento) statusSalvamento.textContent = "Ficha salva com sucesso!";
    alert("Ficha salva com sucesso!");
}


/* =========================
   CARREGAR PERSONAGEM
========================= */

async function carregarPersonagem() {
    const idPersonagem = localStorage.getItem("personagemAtual");
    if (!idPersonagem) return;

    const { data: { session }, error: erroSessao } = await supabaseClient.auth.getSession();
    const user = session && session.user ? session.user : null;
    if (erroSessao || !user) return;

    const { data: registro, error: erroBusca } = await supabaseClient
        .from("fichas")
        .select("id, nome_personagem, dados")
        .eq("id", idPersonagem)
        .eq("user_id", user.id)
        .maybeSingle();

    if (erroBusca) {
        console.error("Erro ao carregar ficha:", erroBusca);
        return;
    }

    if (!registro) {
        localStorage.removeItem("personagemAtual");
        return;
    }

    const personagem =
        (registro.dados && typeof registro.dados === "object")
            ? registro.dados
            : registro;

    Object.keys(personagem).forEach(function (campo) {
        const elemento = document.getElementById(campo);
        if (elemento && typeof personagem[campo] !== "object") {
            elemento.value = personagem[campo];
        }
    });

    const campoNome = document.getElementById("nome");
    if (campoNome && registro.nome_personagem && !campoNome.value) {
        campoNome.value = registro.nome_personagem;
    }

    fotoPersonagemBase64 = personagem.fotoPersonagem || "";
    fotoLegadoBase64 = personagem.fotoLegado || "";

    mostrarImagem(fotoPersonagem, textoFotoPersonagem, removerFotoPersonagem, fotoPersonagemBase64);
    mostrarImagem(fotoLegado, textoFotoLegado, removerFotoLegado, fotoLegadoBase64);

    const listaItens = document.getElementById("lista-itens");
    if (listaItens) listaItens.innerHTML = "";
    if (Array.isArray(personagem.inventario)) {
        personagem.inventario.forEach(function (item) {
            adicionarItem(item.nome || "", item.quantidade || 1, item.descricao || "");
        });
    }

    const atributoCorpo = Number(document.getElementById("atributo1")?.value) || 0;
    vidaMaxima = atributoCorpo * 10;
    vidaAtual = personagem.vidaAtual !== undefined ? (Number(personagem.vidaAtual) || 0) : vidaMaxima;
    if (vidaAtual > vidaMaxima) vidaAtual = vidaMaxima;
    if (vidaAtual < 0) vidaAtual = 0;

    const elVidaAtual = document.getElementById("vida-atual");
    const elVidaMaxima = document.getElementById("vida-maxima");
    if (elVidaAtual) elVidaAtual.textContent = vidaAtual;
    if (elVidaMaxima) elVidaMaxima.textContent = vidaMaxima;

    const atributoLumen = Number(document.getElementById("atributo4")?.value) || 0;
    lumenMaximo = atributoLumen * 10;
    lumenAtual = personagem.lumenAtual !== undefined ? (Number(personagem.lumenAtual) || 0) : lumenMaximo;
    if (lumenAtual > lumenMaximo) lumenAtual = lumenMaximo;
    if (lumenAtual < 0) lumenAtual = 0;

    const elLumenAtual = document.getElementById("lumen-atual");
    const elLumenMaximo = document.getElementById("lumen-maximo");
    if (elLumenAtual) elLumenAtual.textContent = lumenAtual;
    if (elLumenMaximo) elLumenMaximo.textContent = lumenMaximo;

    tensaoAtual = personagem.tensaoAtual !== undefined ? (Number(personagem.tensaoAtual) || 0) : 0;
    if (tensaoAtual < 0) tensaoAtual = 0;
    if (tensaoAtual > 10) tensaoAtual = 10;

    const elTensaoAtual = document.getElementById("tensao-atual");
    if (elTensaoAtual) elTensaoAtual.textContent = tensaoAtual;

    const listaPoderes = document.getElementById("lista-poderes");
    if (listaPoderes) listaPoderes.innerHTML = "";
    if (Array.isArray(personagem.poderes)) {
        personagem.poderes.forEach(function (poder) {
            adicionarPoder(
                poder.nome || "",
                poder.descricao || "",
                poder.custoLumen ?? 0,
                poder.quantidadeDano ?? 1,
                poder.dadoDano ?? 6
            );
        });
    }
}


/* =========================
   ENVIA ROLAGENS PARA CAMPANHA
========================= */

async function registrarRolagemCampanha(titulo, detalhes, total) {
    const campanhaId = localStorage.getItem("campanhaAtivaId");
    if (!campanhaId || typeof supabaseClient === "undefined") return;

    const { data: { session } } = await supabaseClient.auth.getSession();
    const user = session?.user;
    if (!user) return;

    const nomePersonagem =
        document.getElementById("nome")?.value?.trim() || "Personagem";

    const fichaIdBruto = localStorage.getItem("personagemAtual");
    const fichaId =
        fichaIdBruto && !isNaN(Number(fichaIdBruto)) ? Number(fichaIdBruto) : null;

    const { error } = await supabaseClient
        .from("rolagens")
        .insert({
            campanha_id: campanhaId,
            jogador_id: user.id,
            ficha_id: fichaId,
            personagem_nome: nomePersonagem,
            titulo: String(titulo),
            detalhes: String(detalhes),
            total: Math.round(Number(total) || 0)
        });

    if (error) {
        console.error("Erro ao enviar rolagem para o escudo do mestre:", error);
    }
}


/* =========================
   INÍCIO DA PÁGINA
========================= */

document.addEventListener("DOMContentLoaded", function () {
    carregarPersonagem();
});
