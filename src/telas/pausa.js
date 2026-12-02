// Menu de pausa (HTML). Fica numa camada própria, por cima de #tela, para poder abrir também
// sobre o rádio e o relatório da entrega sem apagar o que está neles.
// Só desenha e avisa: quem congela e retoma o jogo é o main.js.

import { controles } from './telas.js';
import { emTelaCheia } from '../telaCheia.js';
import { som } from '../cena/som.js';

const camada = document.getElementById('pausa');

export const aberta = () => !camada.hidden;

function atualizarDica() {
  const dica = camada.querySelector('.dica-f');
  if (dica) dica.innerHTML = `<kbd>F</kbd>para ${emTelaCheia() ? 'sair da' : 'entrar em'} tela cheia`;
}
document.addEventListener('fullscreenchange', atualizarDica);

export function abrir({ aoContinuar, aoSair }) {
  camada.innerHTML = `
    <div class="cartao">
      <div class="capa">
        <h1>PAUSADO</h1>
        ${controles()}
        <div class="botoes-pausa">
          <button class="primario" data-acao="continuar">Continuar</button>
          <button data-acao="sair">Sair para o menu</button>
        </div>
      </div>
    </div>
    <p class="dica-f"></p>`;
  camada.hidden = false;
  document.body.classList.add('pausado');
  atualizarDica();
  som.interacao();

  camada.onclick = (e) => {
    const b = e.target.closest('[data-acao]');
    if (!b) return;
    som.interacao();
    if (b.dataset.acao === 'continuar') return aoContinuar();
    // sair pede um segundo clique: a partida em andamento se perde
    if (!b.dataset.confirmar) {
      b.dataset.confirmar = '1';
      b.textContent = 'Perder a partida e sair?';
      return;
    }
    aoSair();
  };
}

export function fechar() {
  camada.hidden = true;
  camada.innerHTML = '';
  camada.onclick = null;
  document.body.classList.remove('pausado');
}
