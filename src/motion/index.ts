// @refy-design/web/motion: movimento expressivo opcional do refy (revelar, texto por partes, FLIP,
// magnético, inclinação, contador, faixa em loop, troca de tela). Sem dependência: Web Animations API
// e CSS. Os componentes do pacote principal continuam com o movimento funcional (tokens --motion-*),
// e nada aqui entra no bundle de quem não importa este caminho.
// Estilos: import "@refy-design/web/motion.css" (tokens de mola, faixa em loop, view transitions).
export * from "./spring";
export * from "./tokens";
export * from "./core";
export * from "./react";
