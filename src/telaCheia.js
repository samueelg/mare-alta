// Tela cheia: entra ao começar a partida e só sai com F (ou com o botão do canto).
//
// Em tela cheia o navegador usa o Esc para sair. A trava de teclado (navigator.keyboard.lock) entrega
// o Esc ao jogo, mas só existe no Chrome e no Edge, e só em endereço seguro (https ou localhost).
// Onde ela não existe (Firefox, Safari), o Esc ainda sai da tela cheia: nesse caso avisamos quem
// registrou aoPerder() para o jogo pausar, e restaurar() volta à tela cheia ao continuar.
// Segurar o Esc por uns 2 segundos sempre sai: é uma segurança do navegador que não dá para desligar.

let querida = null; // null = o jogador ainda não escolheu · true = quer · false = saiu com F
let avisarPerda = () => {};

export const emTelaCheia = () => Boolean(document.fullscreenElement);

async function entrar() {
  querida = true;
  try {
    await document.documentElement.requestFullscreen();
  } catch {
    // o navegador recusou (sem gesto do jogador ou sem suporte): o jogo segue na janela
  }
}

// F e o botão do canto
export function alternar() {
  if (!emTelaCheia()) return entrar();
  querida = false;
  return document.exitFullscreen();
}

// Ao começar ou continuar: volta à tela cheia, a menos que o jogador tenha saído dela com F
export function restaurar() {
  if (querida !== false && !emTelaCheia()) entrar();
}

// fn roda quando a tela cheia acaba sem o jogador ter pedido
export function aoPerder(fn) {
  avisarPerda = fn;
}

document.addEventListener('fullscreenchange', () => {
  if (emTelaCheia()) {
    navigator.keyboard?.lock?.(['Escape'])?.catch(() => {});
    return;
  }
  navigator.keyboard?.unlock?.();
  if (querida) avisarPerda();
});
