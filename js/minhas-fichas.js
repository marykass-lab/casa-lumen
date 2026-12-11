<!DOCTYPE html>

<html lang="pt-BR">

<head>

    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>Minhas Fichas | Casa Lúmen RPG</title>

    <link rel="stylesheet" href="css/style.css">

    <link rel="icon" type="image/png" href="https://cdn-icons-png.flaticon.com/128/5223/5223243.png">

</head>

<body>

    <main class="pagina-fichas">

        <a
            href="index.html"
            class="logo-casa-lumen"
        >Casa Lúmen RPG</a>

        <h1>Minhas Fichas</h1>
        <p>Personagens da Casa Lúmen</p>

        <div id="lista-personagens"></div>

        <div class="acoes-fichas" style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 20px;">
            <a
                href="#"
                class="botao-criar-personagem"
                onclick="criarPersonagem(); return false;"
            >+ Criar Personagem</a>

            <button
                type="button"
                class="botao-criar-personagem"
                onclick="recuperarFichasLocalStorage()"
            >
                Recuperar fichas deste navegador
            </button>

            <label class="botao-criar-personagem" style="cursor: pointer;">
                Importar ficha (.json)
                <input
                    type="file"
                    id="input-importar-json"
                    accept=".json,application/json"
                    hidden
                >
            </label>
        </div>

        <p id="status-recuperacao" role="status" style="margin-top: 14px;"></p>

    </main>

    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
    <script src="js/supabase.js"></script>
    <script src="js/minhas-fichas.js"></script>

</body>

</html>
