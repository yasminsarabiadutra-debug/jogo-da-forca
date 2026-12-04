/* ==========================================================================
   FORCA NA LOUSA - Lógica completa do jogo
   Criado por: Sarabia (9º B) - Disciplina: Português
   ========================================================================== */

(function () {
  "use strict";

  // Garante um ícone na aba do navegador sem precisar de arquivo externo
  const linkIcone = document.createElement("link");
  linkIcone.rel = "icon";
  linkIcone.href = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📝</text></svg>";
  document.head.appendChild(linkIcone);

  // Lista das 5 rodadas com dificuldade crescente, 3 dicas e explicação
  const RODADAS = [
    {
      palavra: "EXCEÇÃO",
      dicas: [
        "Aquilo que foge à regra geral.",
        "Começa com EX e tem o som de S escrito com Ç.",
        "Exemplo: 'Hoje abriremos uma _____ e você pode ir.'"
      ],
      explicacao: "EXCEÇÃO se escreve com X na primeira sílaba e Ç antes do ÃO. É o contrário de regra."
    },
    {
      palavra: "EFÊMERO",
      dicas: [
        "Algo que dura muito pouco tempo e passa rápido.",
        "É uma palavra proparoxítona (tem acento circunflexo no segundo E).",
        "O oposto de eterno ou duradouro."
      ],
      explicacao: "EFÊMERO significa passageiro, de curta duração. Como é proparoxítona, leva acento circunflexo."
    },
    {
      palavra: "RESILIÊNCIA",
      dicas: [
        "Capacidade de se recuperar rápido depois de passar por dificuldades.",
        "Na física, é a propriedade de um material voltar ao normal após sofrer pressão.",
        "Termina com -ÊNCIA e leva acento circunflexo no segundo E."
      ],
      explicacao: "RESILIÊNCIA é a força para superar problemas e se adaptar às mudanças."
    },
    {
      palavra: "PROCASTINAR",
      dicas: [
        "Deixar para fazer depois o que você deveria fazer agora.",
        "Sinônimo de adiar, enrolar ou empurrar com a barriga.",
        "Verbo terminado em -AR que começa com PRO."
      ],
      explicacao: "PROCASTINAR (ou procrastinar) significa adiar tarefas importantes para outro momento."
    },
    {
      palavra: "IDIOSSINCRASIA",
      dicas: [
        "Jeito muito próprio e particular de uma pessoa agir, pensar ou sentir.",
        "Palavra longa de 14 letras que tem dois 'S' seguidos no meio.",
        "Começa com IDIO e termina com CRASIA."
      ],
      explicacao: "IDIOSSINCRASIA é uma característica única de comportamento ou temperamento de alguém."
    }
  ];

  // Letras do teclado virtual
  const ALFABETO = [
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
    "U", "V", "W", "X", "Y", "Z", "Ç"
  ];

  // Variáveis de estado do jogo
  let indiceRodada = 0;
  let moedas = 0;
  let errosNaRodada = 0;
  let dicasMostradas = 1;
  let letrasTentadas = [];
  let rodadaEncerrada = false;
  let tempoInicio = Date.now();
  let historicoResultados = [];

  const MAX_ERROS = 6;
  const MOEDAS_POR_ACERTO = 20;

  // Referências aos elementos da tela (HTML)
  const elTextoRodada = document.getElementById("texto-rodada");
  const elTextoMoedas = document.getElementById("texto-moedas");
  const elTextoChances = document.getElementById("texto-chances");
  const elListaDicas = document.getElementById("lista-dicas");
  const elBotaoDica = document.getElementById("botao-dica");
  const elContainerPalavra = document.getElementById("container-palavra");
  const elCaixaFeedback = document.getElementById("caixa-feedback");
  const elBotaoProxima = document.getElementById("botao-proxima");
  const elTeclado = document.getElementById("teclado");
  const elTelaJogo = document.getElementById("tela-jogo");
  const elAreaTeclado = document.getElementById("area-teclado");
  const elTelaFinal = document.getElementById("tela-final");
  const elTextoResumoFinal = document.getElementById("texto-resumo-final");
  const elListaRevisao = document.getElementById("lista-revisao");
  const elBotaoTema = document.getElementById("botao-tema");
  const elBotaoReiniciar = document.getElementById("botao-reiniciar");

  // Função auxiliar para remover acentos (mas manter o Ç diferente do C)
  function normalizarLetra(letra) {
    const mapaAcentos = {
      "Á": "A", "À": "A", "Â": "A", "Ã": "A",
      "É": "E", "Ê": "E",
      "Í": "I",
      "Ó": "O", "Ô": "O", "Õ": "O",
      "Ú": "U", "Ü": "U"
    };
    return mapaAcentos[letra] || letra;
  }

  // Envia a altura atual da página para o portal
  function avisarAlturaPortal() {
    const altura = document.documentElement.scrollHeight;
    window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
  }

  // Alterna entre tema claro (verde) e escuro
  function aplicarTema(escuro) {
    if (escuro) {
      document.body.classList.add("tema-escuro");
    } else {
      document.body.classList.remove("tema-escuro");
    }
    avisarAlturaPortal();
  }

  // Cria os botões do teclado na tela
  function montarTeclado() {
    elTeclado.innerHTML = "";
    ALFABETO.forEach(function (letra) {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "tecla";
      botao.textContent = letra;
      botao.dataset.letra = letra;
      botao.setAttribute("aria-label", "Letra " + letra);
      botao.addEventListener("click", function () {
        tentarLetra(letra);
      });
      elTeclado.appendChild(botao);
    });
  }

  // Atualiza o desenho do bonequinho de palito conforme o número de erros
  function atualizarBoneco() {
    for (let i = 1; i <= MAX_ERROS; i++) {
      const parte = document.getElementById("parte-" + i);
      if (parte) {
        if (i <= errosNaRodada) {
          parte.classList.add("visivel");
        } else {
          parte.classList.remove("visivel");
        }
      }
    }
    const chancesRestantes = MAX_ERROS - errosNaRodada;
    elTextoChances.textContent = "Chances restantes: " + chancesRestantes;
  }

  // Mostra as dicas liberadas na rodada atual
  function atualizarDicas() {
    const rodadaAtual = RODADAS[indiceRodada];
    elListaDicas.innerHTML = "";

    for (let i = 0; i < dicasMostradas; i++) {
      const item = document.createElement("li");
      item.textContent = rodadaAtual.dicas[i];
      elListaDicas.appendChild(item);
    }

    if (dicasMostradas >= rodadaAtual.dicas.length) {
      elBotaoDica.textContent = "Todas as dicas mostradas (3/3)";
      elBotaoDica.disabled = true;
    } else {
      elBotaoDica.textContent = "Pedir próxima dica (" + dicasMostradas + "/3)";
      elBotaoDica.disabled = rodadaEncerrada;
    }
    avisarAlturaPortal();
  }

  // Desenha os tracinhos e as letras já descobertas na lousa
  function atualizarPalavraNaTela() {
    const palavra = RODADAS[indiceRodada].palavra;
    elContainerPalavra.innerHTML = "";

    for (let i = 0; i < palavra.length; i++) {
      const letraOriginal = palavra[i];
      const letraBase = normalizarLetra(letraOriginal);
      const espaco = document.createElement("span");
      espaco.className = "espaco-letra";

      if (letrasTentadas.includes(letraBase) || rodadaEncerrada) {
        espaco.textContent = letraOriginal;
      } else {
        espaco.textContent = "";
      }

      elContainerPalavra.appendChild(espaco);
    }
  }

  // Verifica se todas as letras da palavra já foram descobertas
  function venceuPalavra() {
    const palavra = RODADAS[indiceRodada].palavra;
    for (let i = 0; i < palavra.length; i++) {
      const letraBase = normalizarLetra(palavra[i]);
      if (!letrasTentadas.includes(letraBase)) {
        return false;
      }
    }
    return true;
  }

  // Processa a escolha de uma letra pelo jogador
  function tentarLetra(letraEscolhida) {
    if (rodadaEncerrada) return;
    if (letrasTentadas.includes(letraEscolhida)) return;

    letrasTentadas.push(letraEscolhida);
    const rodadaAtual = RODADAS[indiceRodada];
    const palavraNormalizada = rodadaAtual.palavra
      .split("")
      .map(normalizarLetra);

    const botaoTecla = elTeclado.querySelector('[data-letra="' + letraEscolhida + '"]');
    if (botaoTecla) {
      botaoTecla.disabled = true;
    }

    if (palavraNormalizada.includes(letraEscolhida)) {
      if (botaoTecla) botaoTecla.classList.add("certa");
      elCaixaFeedback.className = "mensagem-feedback acerto";
      elCaixaFeedback.textContent = "Boa! A letra '" + letraEscolhida + "' faz parte da palavra.";
      atualizarPalavraNaTela();

      if (venceuPalavra()) {
        encerrarRodada(true);
      }
    } else {
      errosNaRodada++;
      if (botaoTecla) botaoTecla.classList.add("errada");
      atualizarBoneco();
      elCaixaFeedback.className = "mensagem-feedback erro";
      elCaixaFeedback.textContent = "Ops! Não tem a letra '" + letraEscolhida + "'. Uma parte do boneco foi desenhada.";

      if (errosNaRodada >= MAX_ERROS) {
        encerrarRodada(false);
      }
    }
    avisarAlturaPortal();
  }

  // Finaliza a rodada atual (por vitória ou por completar o boneco)
  function encerrarRodada(acertou) {
    rodadaEncerrada = true;
    elBotaoDica.disabled = true;

    // Desativa todas as teclas restantes
    const botoes = elTeclado.querySelectorAll(".tecla");
    botoes.forEach(function (btn) {
      btn.disabled = true;
    });

    const rodadaAtual = RODADAS[indiceRodada];

    if (acertou) {
      moedas += MOEDAS_POR_ACERTO;
      elTextoMoedas.textContent = "🪙 " + moedas + " moedas";
      elCaixaFeedback.className = "mensagem-feedback acerto";
      elCaixaFeedback.textContent =
        "Parabéns! Você ganhou +" + MOEDAS_POR_ACERTO + " moedas! " + rodadaAtual.explicacao;
    } else {
      elCaixaFeedback.className = "mensagem-feedback erro";
      elCaixaFeedback.textContent =
        "O bonequinho ficou completo! A palavra era " + rodadaAtual.palavra + ". " + rodadaAtual.explicacao;
    }

    historicoResultados.push({
      palavra: rodadaAtual.palavra,
      acertou: acertou,
      explicacao: rodadaAtual.explicacao
    });

    atualizarPalavraNaTela();

    // Prepara o botão para a próxima rodada ou para ver o resultado final
    if (indiceRodada < RODADAS.length - 1) {
      elBotaoProxima.textContent = "Próxima rodada ➡️";
    } else {
      elBotaoProxima.textContent = "Ver resultado final 🏆";
    }
    elBotaoProxima.classList.remove("escondido");
    avisarAlturaPortal();
  }

  // Prepara e inicia uma rodada
  function iniciarRodada() {
    errosNaRodada = 0;
    dicasMostradas = 1;
    letrasTentadas = [];
    rodadaEncerrada = false;

    elTextoRodada.textContent = "Rodada " + (indiceRodada + 1) + " de " + RODADAS.length;
    elTextoMoedas.textContent = "🪙 " + moedas + " moedas";
    elBotaoProxima.classList.add("escondido");
    elCaixaFeedback.className = "mensagem-feedback";
    elCaixaFeedback.textContent = "Leia a dica e escolha uma letra no teclado!";

    montarTeclado();
    atualizarBoneco();
    atualizarDicas();
    atualizarPalavraNaTela();
    avisarAlturaPortal();
  }

  // Mostra a tela final e envia os pontos para o portal
  function mostrarTelaFinalDashboard
Good morning, yasminsarabiadutra-debug!
￼
Preview
Copilot
￼
￼
Ask
￼
All repositories
￼
￼
￼
Chat commands
￼
Debug
￼
Agent
￼
Create issue
￼
Write code
￼
Git
Pull requests
View allpull requests
￼
No pull requests found, try a different filter.

() {
    elTelaJogo.classList.add("escondido");
    elAreaTeclado.classList.add("escondido");
    elTelaFinal.classList.remove("escondido");

    const maximoMoedas = RODADAS.length * MOEDAS_POR_ACERTO;
    const tempoTotalMs = Date.now() - tempoInicio;

    elTextoResumoFinal.textContent =
      "Você juntou 🪙 " + moedas + " de " + maximoMoedas + " moedas possíveis!";

    elListaRevisao.innerHTML = "<strong>Palavras desta partida:</strong>";
    historicoResultados.forEach(function (item) {
      const p = document.createElement("p");
      const icone = item.acertou ? "✅" : "❌";
      p.textContent = icone + " " + item.palavra + ": " + item.explicacao;
      elListaRevisao.appendChild(p);
    });

    // Comunica o término ao portal
    window.parent.postMessage(
      {
        type: "vrgame:finish",
        score: moedas,
        maxScore: maximoMoedas,
        timeMs: tempoTotalMs,
        detail: { jogo: "forca-na-lousa" }
      },
      "*"
    );

    avisarAlturaPortal();
  }

  // Reinicia o jogo do zero
  function reiniciarJogo() {
    indiceRodada = 0;
    moedas = 0;
    tempoInicio = Date.now();
    historicoResultados = [];

    elTelaFinal.classList.add("escondido");
    elTelaJogo.classList.remove("escondido");
    elAreaTeclado.classList.remove("escondido");

    iniciarRodada();
  }

  // Eventos dos botões
  elBotaoDica.addEventListener("click", function () {
    const totalDicas = RODADAS[indiceRodada].dicas.length;
    if (dicasMostradas < totalDicas && !rodadaEncerrada) {
      dicasMostradas++;
      atualizarDicas();
    }
  });

  elBotaoProxima.addEventListener("click", function () {
    if (indiceRodada < RODADAS.length - 1) {
      indiceRodada++;
      iniciarRodada();
    } else {
      mostrarTelaFinal();
    }
  });

  elBotaoTema.addEventListener("click", function () {
    const estaEscuro = document.body.classList.contains("tema-escuro");
    aplicarTema(!estaEscuro);
  });

  elBotaoReiniciar.addEventListener("click", reiniciarJogo);

  // Permite jogar também digitando no teclado físico do computador
  document.addEventListener("keydown", function (evento) {
    if (rodadaEncerrada) return;
    const tecla = evento.key.toUpperCase();
    if (ALFABETO.includes(tecla)) {
      tentarLetra(tecla);
    }
  });

  // Escuta comandos enviados pelo portal (tema e tela cheia)
  window.addEventListener("message", function (evento) {
    const dados = evento.data;
    if (!dados || typeof dados !== "object") return;

    if (dados.type === "vrgame:theme") {
      const temaEscuro = dados.theme === "dark" || dados.dark === true;
      aplicarTema(temaEscuro);
    } else if (dados.type === "vrgame:fullscreen") {
      const quadro = document.getElementById("app");
      if (quadro && quadro.requestFullscreen && !document.fullscreenElement) {
        quadro.requestFullscreen().catch(function () {});
      }
    }
  });

  window.addEventListener("resize", avisarAlturaPortal);

  // Inicia o jogo e avisa ao portal que está pronto
  iniciarRodada();
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
})();