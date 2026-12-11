/* BytePizza — animação 3D do carrossel do Hero (GSAP).
   Só as imagens das pizzas se movem; prato, fundo, navbar, título e decoração ficam parados.
   A profundidade vem do `perspective` aplicado ao container .pizzas (ver style.css). */
(function () {
  const DURATION = 1;   // segundos
  const EASE = 'power3.inOut';
  const ANGLE = 20;       // inclinação lateral (rotateY) nas pontas, em graus — nunca chega perto de 360°
  const DEPTH = -200;     // quanto a pizza "recua" no eixo Z nas pontas (px)
  const SIDE_SCALE = 0.95; // escala nas pontas
  const SPREAD = 1.15;    // deslocamento lateral, em larguras da pizza
  const TILT_X = 10;       // leve inclinação em X durante o percurso (graus)
  const FADE = 0.8;       // fade curto nas pontas

  const RESET = { x: 0, y: -5, z: 0, scale: 1, rotationX: 0, rotationY: 0 };

  window.BytePizzaAnimation = {
    /** Estado inicial: só a pizza ativa visível, centralizada e de frente. */
    init(pizzas, activeIndex) {
      gsap.set(pizzas, { ...RESET, autoAlpha: 0, zIndex: 1 });
      gsap.set(pizzas[activeIndex], { autoAlpha: 1 });
    },

    /**
     * direction:  1 = seta direita  (atual sai pela direita, próxima entra pela esquerda)
     *            -1 = seta esquerda (movimento inverso)
     * A pizza que sai vira para dentro (rotateY negativo p/ a direita) e a que entra vem com o
     * ângulo oposto, de modo que as duas "giram" no mesmo sentido, como num carrossel em perspectiva.
     */
    transition({ current, next, direction: dir, onHalf, onComplete }) {
      const dist = current.offsetWidth * SPREAD * dir;

      gsap.set(next, { x: -dist, z: DEPTH, scale: SIDE_SCALE, rotationX: 0, rotationY: ANGLE * dir, autoAlpha: 0, zIndex: 2 });
      gsap.set(current, { zIndex: 1 });

      const tl = gsap.timeline({
        defaults: { duration: DURATION, ease: EASE },
        onComplete() {
          gsap.set(current, { ...RESET, autoAlpha: 0, zIndex: 1 });
          gsap.set(next, { zIndex: 1 });
          if (onComplete) onComplete();
        }
      });

      // SAÍDA: desloca, recua em profundidade e inclina
      tl.to(current, { x: dist, z: DEPTH, scale: SIDE_SCALE, rotationY: -ANGLE * dir }, 0)
        .to(current, { autoAlpha: 0, duration: FADE, ease: 'power1.in' }, DURATION - FADE)

        // ENTRADA: aproxima, cresce e recupera a orientação frontal, parando exatamente no centro
        .to(next, { x: 0, z: 0, scale: 1, rotationY: 0 }, 0)
        .to(next, { autoAlpha: 1, duration: FADE, ease: 'power1.out' }, 0);

      // pequena variação de rotateX (sobe e volta a 0) para dar sensação de volume
      tl.to([current, next], { rotationX: TILT_X, duration: DURATION / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);

      if (onHalf) tl.call(onHalf, null, DURATION / 2);
      return tl;
    }
  };
})();
