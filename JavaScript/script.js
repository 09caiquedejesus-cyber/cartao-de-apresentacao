const botaoCopiar = document.querySelector("#copiarEmail");
const botaoCompartilhar = document.querySelector("#compartilharCartao");
const linkEmail = document.querySelector("#linkEmail");
const mensagem = document.querySelector("#mensagem");

const emailPadrao = "contato.caique.dev@gmail.com";
const email = linkEmail?.getAttribute("href")?.startsWith("mailto:")
  ? linkEmail.getAttribute("href").replace(/^mailto:/, "")
  : emailPadrao;

let timerOcultar;
let timerLimpar;

/**
 * Exibe uma mensagem temporária de feedback com suporte a leitores de tela.
 * @param {string} texto
 * @param {boolean} ehErro
 */
function mostrarMensagem(texto, ehErro = false) {
  if (!mensagem) return;

  clearTimeout(timerOcultar);
  clearTimeout(timerLimpar);

  mensagem.textContent = "";
  mensagem.classList.toggle("erro", ehErro);

  // Garante nova leitura pelo aria-live mesmo quando o texto se repete
  requestAnimationFrame(() => {
    mensagem.textContent = texto;
    mensagem.classList.add("visivel");
  });

  timerOcultar = setTimeout(() => {
    mensagem.classList.remove("visivel");
    timerLimpar = setTimeout(() => {
      mensagem.textContent = "";
      mensagem.classList.remove("erro");
    }, 300);
  }, 3000);
}

/**
 * Copia um texto para a área de transferência, com fallback para ambientes sem Clipboard API.
 * @param {string} texto
 * @returns {Promise<void>}
 */
async function copiarTexto(texto) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(texto);
      return;
    } catch {
      // Continua para o fallback caso a Clipboard API seja bloqueada pelo navegador
    }
  }

  const campoTemporario = document.createElement("textarea");
  campoTemporario.value = texto;
  campoTemporario.setAttribute("readonly", "");
  campoTemporario.style.position = "fixed";
  campoTemporario.style.opacity = "0";
  document.body.appendChild(campoTemporario);
  campoTemporario.select();

  const copiado = document.execCommand("copy");
  document.body.removeChild(campoTemporario);

  if (!copiado) {
    throw new Error("Não foi possível copiar o texto.");
  }
}

if (botaoCopiar) {
  botaoCopiar.addEventListener("click", async () => {
    try {
      await copiarTexto(email);
      mostrarMensagem("E-mail copiado com sucesso!");
    } catch {
      mostrarMensagem("Não foi possível copiar o e-mail.", true);
    }
  });
}

if (botaoCompartilhar) {
  botaoCompartilhar.addEventListener("click", async () => {
    const dadosCompartilhamento = {
      title: "Cartão de apresentação | Caique Santos",
      text: "Conheça meu cartão de apresentação profissional.",
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(dadosCompartilhamento);
        return;
      } catch (erro) {
        if (erro.name === "AbortError") return;
      }
    }

    try {
      await copiarTexto(window.location.href);
      mostrarMensagem("Link do cartão copiado para compartilhar!");
    } catch {
      mostrarMensagem("Não foi possível compartilhar o cartão.", true);
    }
  });
}
