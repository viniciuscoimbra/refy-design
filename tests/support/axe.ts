import { readFileSync } from "node:fs";

// O axe lê a cor calculada na hora em que roda. Se uma transição de cor ainda está no meio
// (troca de tema, hover, foco, seleção de dia), ele mede um quadro intermediário e o contraste
// reprova sem que a interface tenha problema. Com a máquina ocupada a janela cresce, e cada
// rodada longa da suíte reprovava um teste diferente (Calendar depois de selecionar dias,
// roadmap-01 logo depois de virar o tema escuro).
// Este código, colado depois do axe, faz cada axe.run esperar as animações finitas da página
// terminarem (no máximo 3 s). Animação infinita (spinner, pulso) não é esperada.
const settleBeforeRun = `(() => {
  const axe = window.axe;
  if (!axe || axe.__refySettled) return;
  const run = axe.run.bind(axe);
  axe.run = async (...args) => {
    const finite = document.getAnimations().filter((animation) => {
      if (animation.playState !== "running" || !animation.effect) return false;
      return Number.isFinite(animation.effect.getComputedTiming().endTime);
    });
    await Promise.race([
      Promise.all(finite.map((animation) => animation.finished.catch(() => undefined))),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
    return run(...args);
  };
  axe.__refySettled = true;
})();`;

/** Fonte do axe-core pronta para `addScriptTag({ content })`, com a espera pelas animações. */
export const axeSource = `${readFileSync("node_modules/axe-core/axe.min.js", "utf8")}\n${settleBeforeRun}`;
