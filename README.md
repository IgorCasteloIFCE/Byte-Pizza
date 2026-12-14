# 🍕 BytePizza — Sabor que conquista!

Landing page de uma pizzaria, feita com **HTML, CSS e JavaScript puro**, com um carrossel 3D animado por **GSAP** no Hero e um montador de pedidos que envia o pedido pronto pelo WhatsApp.

- Site de página única (*one-page*) com 4 seções: **Início**, **Sobre**, **Cardápio** e **Contato**.
- 100% responsivo: celular, tablet, desktop e telas grandes.
- Sem build, sem framework e sem dependências para instalar. A única biblioteca externa é o GSAP, carregado por CDN.

---

## Sumário

1. [Estrutura de pastas](#1-estrutura-de-pastas)
2. [Como rodar](#2-como-rodar)
3. [Design](#3-design)
4. [Estrutura do HTML](#4-estrutura-do-html)
5. [Estrutura do CSS](#5-estrutura-do-css)
6. [JavaScript — `script.js`](#6-javascript--scriptjs)
7. [Animação GSAP — `animation.js`](#7-animação-gsap--animationjs)
8. [Responsividade](#8-responsividade)
9. [Acessibilidade](#9-acessibilidade)
10. [Como personalizar](#10-como-personalizar)
11. [Pontos de atenção](#11-pontos-de-atenção)
12. [Ideias para os próximos passos](#12-ideias-para-os-próximos-passos)

---

## 1. Estrutura de pastas

```
BytePizza/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── assets/
│       ├── hero/
│       │   ├── hero-details.png      ← overlay decorativo (tomates, manjericão, queijo, molho)
│       │   ├── prato_madeira.png     ← prato de madeira
│       │   ├── pizza_calabresa.png   ← pizza de pepperoni
│       │   ├── pizza_frango.png
│       │   └── pizza_mussarela.png
│       ├── about/     (vazia, reservada)
│       ├── contato/   (vazia, reservada)
│       ├── menu/      (vazia, reservada)
│       └── pizzas/    (vazia, reservada)
└── js/
    ├── animation.js   ← animação 3D do carrossel (GSAP)
    └── script.js      ← estado do carrossel, navegação, menu mobile, formulário
```

> Os caminhos das imagens no HTML são relativos ao `index.html` (`./css/assets/hero/...`).

**Ordem de carregamento dos scripts** (final do `<body>`):

1. GSAP 3.12.5 (CDN cdnjs)
2. `animation.js` (cria `window.BytePizzaAnimation`)
3. `script.js` (usa `BytePizzaAnimation`, por isso vem depois)

---

## 2. Como rodar

Não há instalação. Abra o `index.html` no navegador.

Para um ambiente de desenvolvimento com recarga automática, use qualquer servidor estático, por exemplo:

```bash
npx serve .
# ou
python3 -m http.server 8000
```

Requer internet para carregar o GSAP e as fontes do Google Fonts.

---

## 3. Design

### 3.1 Conceito

Visual **quente e apetitoso**: fundo creme, vermelho de molho de tomate, marrom de madeira e dourado de queijo. Os elementos do Hero (tomate, manjericão, queijo, ondas de molho, prato de madeira) vêm do universo da própria pizza, em vez de formas genéricas.

### 3.2 Paleta de cores

Definida em variáveis CSS no `:root`:

| Variável | Valor | Uso |
|---|---|---|
| `--cream` | `#fde2c0` | Fundo principal |
| `--cream-light` | `#fee6cb` | Cards, navbar mobile, seção Sobre, indicador |
| `--red` | `#960f06` | Vermelho escuro: hover, bordas, links ativos |
| `--red-bright` | `#c4160c` | Vermelho vivo: destaques, botões, preços |
| `--brown` | `#351407` | Texto, seção Contato |
| `--orange` | `#b75d18` | Detalhes (contorno da fatia do logo) |
| `--gold` | `#ebc692` | Rótulos sobre fundo escuro (Contato) |

### 3.3 Tipografia

| Papel | Fonte | Uso |
|---|---|---|
| Display | **Playfair Display** (900 itálico) | Logo, títulos, nomes das pizzas, letras P/M/G |
| Texto | **Nunito** (500–800) | Menu, parágrafos, botões, formulário |

Os tamanhos usam `clamp()` e unidades de viewport para escalar de forma fluida, sem depender só de breakpoints.

### 3.4 Elementos visuais recorrentes

- **Ornamento da fatia:** linha + fatia de pizza em SVG + linha, no topo dos títulos. A fatia fica em um `<symbol id="slice">` e é reaproveitada com `<use href="#slice">` nas seções novas.
- **Bordas vermelhas:** um filete de 2px (`--red`) separa o Hero, o Sobre e o Cardápio, e a navbar tem uma borda inferior vermelha translúcida.
- **Botões em pílula** (`border-radius: 999px`) vermelhos com sombra suave, que sobem 2px no hover.
- **Cards arredondados** (28px) com borda vermelha translúcida.
- **Chips de seleção** (formulário): vermelho quando marcados.
- **Alternância de fundos:** creme claro (Sobre) → creme (Cardápio) → marrom (Contato), o que marca bem o ritmo da rolagem.
- **Navbar com vidro fosco:** `backdrop-filter: blur(10px)` sobre fundo branco a 15%.

### 3.5 Movimento

- **Carrossel 3D do Hero** (GSAP): é a animação principal.
- **Revelação ao rolar:** as seções entram com fade + subida de 24px (CSS + IntersectionObserver).
- **Microinterações:** hover dos botões, dos cards (a pizza gira −6° e cresce 5%), da navbar (sublinhado) e das setas.
- **Menu mobile:** o painel desliza de cima e o hambúrguer vira "X".
- Tudo respeita `prefers-reduced-motion` (veja [Acessibilidade](#9-acessibilidade)).

---

## 4. Estrutura do HTML

### 4.1 Navbar (`<header class="navbar">`)

- Posição fixa no topo, com `z-index: 999`.
- Logo (SVG + texto "Byte**Pizza**"), `<nav class="menu" id="menu">` com 4 links âncora e o botão hambúrguer `#menuToggle`, visível só no celular.

### 4.2 Hero (`#inicio`)

Construído em **camadas** (por isso os comentários "Camada N" no HTML):

| Camada | Elemento | `z-index` | Observação |
|---|---|---|---|
| 1 | Fundo da `.hero` | — | Gradiente radial creme claro sobre creme |
| 2 | `.hero__details` | 1 | Imagem decorativa em tela cheia, com `pointer-events: none` |
| 3 | Navbar | 999 | Fixa, fora do Hero |
| 4 | `.hero__content` | 4 | Ornamento, título, subtítulo |
| 5 | `.plate` / `.plate__img` | 5 | Prato de madeira, **estático** |
| 6 | `.pizzas` > `.pizza` ×3 | 6 | **Únicas imagens animadas** |
| 6+ | `.sparks` | 7 | Riscos decorativos em SVG |
| 7 | `.indicator` | 8 | "Nome · n/3" |
| 7 | `.arrow` (prev/next) | 9 | Únicos elementos clicáveis do palco (`pointer-events: auto`) |

O `.stage` e o `.plate` têm `pointer-events: none` para não bloquear cliques. Só as setas reativam o ponteiro.

### 4.3 Sobre (`#sobre`)

Grid de 2 colunas:
- Esquerda: prato de madeira com a pizza de pepperoni sobreposta (`.about__visual`).
- Direita: ornamento, título, parágrafo, 3 diferenciais (`.features`) e o botão "Ver cardápio".

### 4.4 Cardápio (`#cardapio`)

Cabeçalho centralizado e 3 `<article class="card">` em grid auto-ajustável. Cada card tem imagem, nome, descrição, preço e um botão **Pedir** com `data-pedido="Sabor"`, que o `script.js` usa para pré-selecionar o sabor no formulário.

### 4.5 Contato (`#contato`)

- **Coluna de informações** (`<dl class="info">`): endereço, horário, WhatsApp e Instagram.
- **Formulário** `#pedidoForm`:
  - Nome (obrigatório)
  - Sabor (rádio): Pepperoni, Frango, Mussarela
  - Tamanho (rádio): P, M, G
  - Borda (rádio): Tradicional, Catupiry, Cheddar, Chocolate
  - Adicionais (checkbox): Bacon, Queijo extra, Cebola, Azeitona, Milho
  - Quantidade (− / +)
  - Observações (opcional)
  - **Resumo** com total estimado em tempo real
  - Botão "Enviar pedido pelo WhatsApp"
- **Rodapé** com copyright.

Os chips são `<label class="chip"><input><span>` com o `input` invisível, mas focável e clicável, e o `span` estilizado via `input:checked + span`.

---

## 5. Estrutura do CSS

O `style.css` segue esta ordem:

1. **Variáveis e reset** (`:root`, `*`, `html`, `body`, `img`, `a`)
2. **Navbar** (logo, menu, link ativo com sublinhado animado)
3. **Hero** (camadas 2 a 7, na ordem em que aparecem)
4. **Responsivo do Hero** (≤ 900px e ≤ 560px)
5. **Seções novas**: `.section`, `.wrap`, `.sec-head`, `.sec-title`, `.sec-text`, `.btn`, depois Sobre, Cardápio e Contato
6. **Utilitários de movimento**: `.reveal`, botão hambúrguer
7. **Responsividade global**: telas grandes, tablet, celular, telas baixas
8. **Montador de pedido**: chips, quantidade, resumo
9. **`prefers-reduced-motion`**

### Pontos técnicos importantes

- **`--plate: min(39vw, 66vh)`**: o tamanho do prato (e, por consequência, das pizzas) depende da largura **e** da altura da janela, então o conjunto nunca estoura a tela. Em ≤ 900px vira `min(78vw, 46vh)`.
- **`.hero { height: 100vh; height: 100svh; }`**: `svh` respeita a barra de endereço dos navegadores de celular.
- **`.pizzas`** usa `perspective: 1400px` e `perspective-origin: 50% 40%`. É daí que vem a profundidade 3D que o GSAP aproveita.
- **`.pizza`** fica empilhada no mesmo `grid-area: 1 / 1`. Só a primeira começa visível, e as demais iniciam com `visibility: hidden; opacity: 0` para não piscar antes de o GSAP assumir.
- **`backface-visibility: hidden`** e **`will-change: transform, opacity`** nas pizzas melhoram a suavidade.
- **Setas** posicionadas em `calc(50% ± 26vw)` no desktop e em 8% / 92% no celular.

---

## 6. JavaScript — `script.js`

O arquivo tem **dois blocos `DOMContentLoaded`** independentes.

### 6.1 Bloco 1 — Carrossel e navegação

#### Estado

```js
const total = pizzas.length; // 3
let current = 0;             // índice da pizza ativa
let busy = false;            // true enquanto a animação roda
```

#### Funções

| Função | O que faz |
|---|---|
| `updateIndicator(i)` | Atualiza o nome e o contador (`1/3`) do indicador |
| `setBusy(state)` | Liga/desliga o bloqueio e **desabilita as setas** durante a animação |
| `go(direction)` | Cálculo do próximo índice e disparo da transição |

#### `go(direction)`

1. Se `busy`, retorna. Isso evita cliques repetidos no meio da animação.
2. Marca `busy` como `true`.
3. Calcula o próximo índice de forma **cíclica**: `(current + direction + total) % total`. O `+ total` evita índice negativo quando se volta da primeira pizza.
4. Chama `BytePizzaAnimation.transition(...)` com:
   - `current` e `next` (os elementos `<img>`),
   - `direction` (`1` = seta direita, `-1` = seta esquerda),
   - `onHalf`: no meio da animação, troca o texto do indicador,
   - `onComplete`: confirma `current = nextIndex` e libera o `busy`.

> O índice só é atualizado em `onComplete`. Assim o estado fica coerente mesmo que algo interrompa a animação.

#### Navegação por âncoras

- **`setActive(id)`** marca o link do menu cujo `href` bate com a seção.
- **No clique** do link, ele é marcado na hora.
- **Ao rolar**, um `IntersectionObserver` observa todas as `section[id]`. A opção `rootMargin: '-45% 0px -50% 0px'` cria uma **faixa fina no meio da tela**, e a seção que cruza essa faixa é a ativa. Isso funciona mesmo em seções muito altas no celular, onde o critério "50% visível" nunca seria atingido.

### 6.2 Bloco 2 — Menu mobile, revelação e pedido

#### Menu mobile

`setMenu(open)` alterna a classe `is-open` no menu e atualiza `aria-expanded` e `aria-label` do botão. Ele fecha:
- ao clicar em qualquer link do menu (delegação de evento via `closest('a')`),
- ao apertar **Esc**,
- ao redimensionar a janela para mais de 760px.

#### Revelação ao rolar

Um `IntersectionObserver` (`threshold: 0.12`) adiciona `.is-visible` aos elementos `.reveal` quando entram na tela e depois para de observá-los (`unobserve`), então a animação roda uma única vez.

#### Montador de pedido

**Tabela de preços (exemplo)**, em `[P, M, G]`:

```js
const PRECOS = {
  Pepperoni: [39.9, 49.9, 59.9],
  Frango:    [36.9, 46.9, 56.9],
  Mussarela: [32.9, 42.9, 52.9]
};
```

O preço do tamanho **M** é o mesmo exibido nos cards do cardápio. Os preços de **borda** e **adicionais** ficam no atributo `data-price` de cada opção no HTML.

**Funções**

| Função | O que faz |
|---|---|
| `brl(v)` | Formata em reais com `toLocaleString('pt-BR', {style:'currency', currency:'BRL'})` |
| `pedido()` | Lê o formulário e devolve `{sabor, tam, borda, extras, unit, total}` |
| `linhas(p)` | Gera as linhas de texto do pedido (usadas no resumo e na mensagem) |
| `render()` | Redesenha quantidade, lista do resumo e total |

**Cálculo**

```
unit  = preço do sabor no tamanho ('PMG'.indexOf(tam)) + borda + soma dos adicionais
total = unit × quantidade
```

**Eventos**
- `form 'change'` → `render()` (qualquer rádio ou checkbox recalcula).
- Botões `−` / `+` → quantidade entre 1 e 20.
- Botões **Pedir** do cardápio (`[data-pedido]`) → marcam o sabor correspondente e recalculam.
- `submit` → valida o nome, monta a mensagem e abre `wa.me/<número>?text=<mensagem>` com `encodeURIComponent`, em nova aba e com `noopener`.

**Exemplo de mensagem enviada**

```
Olá, sou Maria. Quero fazer um pedido:
2× Pizza de Frango (G)
Borda: Catupiry
Adicionais: Bacon, Cebola
Obs.: entregar no portão
Total estimado: R$ 140,80
```

O resumo é montado com `textContent` e `createElement` (nunca `innerHTML` com dados do usuário), o que evita injeção de HTML.

---

## 7. Animação GSAP — `animation.js`

Biblioteca: **GSAP 3.12.5** (só o núcleo, sem plugins). O arquivo é uma IIFE que expõe um único objeto global:

```js
window.BytePizzaAnimation = { init(pizzas, activeIndex), transition({...}) }
```

A separação é intencional: `animation.js` cuida só do *como se move*, e `script.js` cuida só do *quando e do estado*.

### 7.1 Constantes de ajuste

| Constante | Valor | Efeito |
|---|---|---|
| `DURATION` | `1` | Duração da transição (s) |
| `EASE` | `'power3.inOut'` | Aceleração e desaceleração fortes, com movimento suave nas pontas |
| `ANGLE` | `20` | Inclinação lateral (`rotateY`) nas pontas, em graus |
| `DEPTH` | `-200` | Recuo no eixo Z nas pontas (px) |
| `SIDE_SCALE` | `0.95` | Escala da pizza quando está na lateral |
| `SPREAD` | `1.15` | Deslocamento lateral, em larguras da pizza |
| `TILT_X` | `10` | Inclinação em X durante o percurso (graus) |
| `FADE` | `0.8` | Duração dos fades de entrada e saída (s) |

Basta mudar esses valores para alterar o "jeito" da animação. Nenhuma outra linha precisa ser tocada.

### 7.2 Estado base

```js
const RESET = { x: 0, y: -5, z: 0, scale: 1, rotationX: 0, rotationY: 0 };
```

É a pose "de frente, centralizada". O `y: -5` dá um leve ajuste vertical para a pizza assentar no prato.

### 7.3 `init(pizzas, activeIndex)`

```js
gsap.set(pizzas, { ...RESET, autoAlpha: 0, zIndex: 1 });
gsap.set(pizzas[activeIndex], { autoAlpha: 1 });
```

Coloca todas as pizzas na pose base e invisíveis, e revela só a ativa. `autoAlpha` combina `opacity` e `visibility`, o que também remove o elemento da interação quando está em 0.

### 7.4 `transition({ current, next, direction, onHalf, onComplete })`

**Direção**
- `direction = 1` (seta direita): a atual **sai pela direita** e a próxima **entra pela esquerda**.
- `direction = -1` (seta esquerda): movimento inverso.

**Preparação**

```js
const dist = current.offsetWidth * SPREAD * dir;

gsap.set(next, { x: -dist, z: DEPTH, scale: SIDE_SCALE,
                 rotationX: 0, rotationY: ANGLE * dir, autoAlpha: 0, zIndex: 2 });
gsap.set(current, { zIndex: 1 });
```

A próxima pizza é posicionada fora do centro, recuada, inclinada e invisível. Ela recebe `zIndex: 2` para ficar **por cima** da que está saindo.

**Timeline** (`defaults: { duration: 1, ease: 'power3.inOut' }`), com tudo começando no instante `0`:

| Parte | Tween | O que faz |
|---|---|---|
| Saída | `to(current, { x: dist, z: DEPTH, scale, rotationY: -ANGLE*dir })` | Desloca, recua em profundidade e inclina |
| Saída (fade) | `to(current, { autoAlpha: 0, duration: 0.8, ease: 'power1.in' }, DURATION - FADE)` | Some **no final** do percurso (a partir de 0,2s) |
| Entrada | `to(next, { x: 0, z: 0, scale: 1, rotationY: 0 })` | Chega ao centro, de frente |
| Entrada (fade) | `to(next, { autoAlpha: 1, duration: 0.8, ease: 'power1.out' }, 0)` | Aparece **logo no início** |
| Volume | `to([current, next], { rotationX: 10, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0)` | Sobe 10° e volta a 0°, dando sensação de volume |
| Meio | `tl.call(onHalf, null, 0.5)` | Dispara a troca do texto do indicador |

**Por que as duas giram no mesmo sentido?** A que sai vai para `-ANGLE*dir` e a que entra parte de `+ANGLE*dir`. Os sinais opostos fazem as duas parecerem presas ao mesmo carrossel em perspectiva.

**Ao terminar (`onComplete`)**

```js
gsap.set(current, { ...RESET, autoAlpha: 0, zIndex: 1 }); // devolve a pose base, invisível
gsap.set(next, { zIndex: 1 });
if (onComplete) onComplete();                            // avisa o script.js
```

Assim, na próxima vez que a pizza for usada, ela já está pronta no estado inicial.

### 7.5 Por que funciona em 3D

A profundidade vem do CSS, não do GSAP: o container `.pizzas` define `perspective: 1400px` e `transform-style: preserve-3d`. O GSAP anima `z`, `rotationX` e `rotationY`, e a perspectiva faz o resto. A inclinação máxima é de 20°, bem longe de uma volta de 360°. Por isso `backface-visibility: hidden` quase não importa, mas ajuda caso o ângulo seja aumentado.

---

## 8. Responsividade

Abordagem **fluida primeiro** (`clamp()`, `min()`, `vw`/`vh`, `auto-fit`), com breakpoints só onde o layout precisa mudar de forma.

| Breakpoint | O que muda |
|---|---|
| `≥ 2200px` | `html { font-size: 125% }` e `.wrap` até 1700px |
| `≥ 1600px` | `.wrap` até 1400px e mais respiro vertical |
| `≤ 1024px` (tablet) | Sobre e Contato viram 1 coluna centralizada (máx. 640px) |
| `≤ 900px` | Prato maior (`78vw / 46vh`), setas mais para dentro, título do Hero ajustado |
| `≤ 760px` (celular) | **Menu hambúrguer**, navbar com logo à esquerda e botão à direita |
| `≤ 560px` | Ajustes finos do Hero, cards e chips (o P/M/G fica lado a lado) |
| `≤ 360px` | Botões em largura total, logo menor, rodapé do card empilhado |
| `max-height: 520px` + paisagem | Hero com altura mínima e subtítulo oculto |

Outros detalhes:
- O grid de cards usa `repeat(auto-fit, minmax(min(100%, 260px), 1fr))`, então aceita qualquer largura sem breakpoint próprio.
- `scroll-margin-top: 70px` nas seções evita que a navbar fixa cubra o título ao navegar pelos links.
- `html { scroll-behavior: smooth }` dá a rolagem suave entre âncoras.

---

## 9. Acessibilidade

- HTML semântico: `header`, `nav`, `section` com `aria-labelledby`, `article`, `fieldset`/`legend`, `dl`.
- Imagens decorativas com `alt=""` e `aria-hidden="true"`.
- Botões com `aria-label` (setas, hambúrguer, quantidade); `aria-expanded` no menu.
- Indicador do carrossel e resumo do pedido com `aria-live="polite"`.
- Mensagem de erro do formulário com `role="alert"`.
- Foco visível em tudo (`:focus-visible` com contorno vermelho), inclusive nos chips.
- Alvos de toque com pelo menos 44px nos controles do formulário.
- `prefers-reduced-motion`: desativa a rolagem suave e as animações de revelação e hover do CSS.
  - **Atenção:** o carrossel GSAP ainda anima nesse modo (veja [Pontos de atenção](#11-pontos-de-atenção)).

---

## 10. Como personalizar

| Quero mudar... | Onde |
|---|---|
| Cores | Variáveis no `:root` do `style.css` |
| Velocidade/estilo do carrossel | Constantes no topo do `animation.js` |
| Preços das pizzas | Objeto `PRECOS` no `script.js` e o `.card__price` de cada card no `index.html` |
| Preço de borda e adicionais | `data-price` de cada opção no formulário (`index.html`) |
| Número do WhatsApp | Link em `.info` do `index.html` **e** a URL `wa.me/...` no `submit` do `script.js` |
| Endereço, horário e Instagram | Bloco `<dl class="info">` no `index.html` |
| Textos da seção Sobre | `.about__body` no `index.html` |
| Máximo de unidades por pedido | `Math.min(20, ...)` no `script.js` |

### Adicionar um novo sabor

O sabor aparece em **4 lugares**, que precisam ficar em sincronia:

1. **Hero:** nova `<img class="pizza" data-name="..." style="--w:...%">` dentro de `#pizzas`. O contador `n/total` se ajusta sozinho.
2. **Cardápio:** novo `<article class="card">`, com `data-pedido="NomeDoSabor"` no botão.
3. **Formulário:** novo chip de rádio em `name="sabor"` com o mesmo `value`.
4. **Preços:** nova entrada em `PRECOS` com a mesma chave (`[P, M, G]`).

> O `--w` (largura da pizza em relação ao prato) varia por imagem, porque cada foto tem margens diferentes. Ajuste olhando o resultado.

---

## 11. Pontos de atenção

Itens que notei ao revisar o código atual:

1. **Dois números de WhatsApp diferentes.** O link da seção Contato usa `5585984742277`, mas o envio do pedido em `script.js` ainda usa `5585900000000`. Os pedidos estão indo para o número de exemplo. Troque no `script.js` (linha do `window.open`). Uma melhoria é guardar o número em uma única constante no topo do arquivo.
2. **Tamanho fixo do título do Hero.** No `style_1.css`, `.hero__title` está com `font-size: min(100px)`, que equivale a um valor fixo de 100px. Isso tira a fluidez e pode estourar em telas pequenas. A versão anterior era `min(7vw, 12vh)`.
3. **Largura do traço do ornamento.** `width: clamp(100px, 4vw, 64px)` tem o mínimo maior que o máximo, então o CSS sempre resolve para 100px. Se a intenção era a faixa de 30px a 64px, use `clamp(30px, 4vw, 64px)`.
4. **Ornamentos com `position: absolute`.** As regras `.wrap .hero__ornament` e `.about .hero__ornament` (com `top` negativo) tiram o ornamento do fluxo. Vale testar em tablet e celular, porque o `top` em valor fixo pode invadir a seção anterior ou sobrepor o título.
5. **Movimento reduzido e GSAP.** O `prefers-reduced-motion` do CSS não afeta o GSAP. Uma opção é, no `animation.js`, usar `window.matchMedia('(prefers-reduced-motion: reduce)').matches` para reduzir `DURATION` para quase zero.
6. **Sem plano B se o GSAP não carregar.** Sem internet ou com o CDN bloqueado, `window.BytePizzaAnimation` fica quebrado (o `animation.js` chama `gsap` direto) e o carrossel para. As pizzas 2 e 3 ficam ocultas pelo CSS.
7. **Restos de edição no CSS:** um bloco `.hero__title { }` com linhas em branco, o comentário "Camada 3: navbar" sem estilos e `grid-template-columns` dentro do `.navbar` (que é flex e ignora essa propriedade).
8. **Pastas vazias:** `about`, `contato`, `menu` e `pizzas` ainda não têm imagens. A seção Sobre e o Cardápio reaproveitam as imagens do Hero.
9. **Dados de exemplo:** preços, endereço, horário, Instagram e textos institucionais são provisórios.
10. **Sem back-end:** o pedido não é registrado em lugar nenhum, só é enviado pelo WhatsApp. O total é uma **estimativa** calculada no navegador.

---

## 12. Ideias para os próximos passos

- Carrinho com várias pizzas por pedido ("Adicionar outra pizza").
- Mais categorias no cardápio (bebidas, sobremesas, pizzas doces) com filtro.
- Fotos reais nas pastas `about/` e `contato/`, e um mapa na seção Contato.
- Carrossel com gesto de arrastar (swipe) no celular e navegação pelas setas do teclado.
- Autoplay opcional do carrossel, com pausa ao passar o mouse ou focar.
- Imagens em WebP e `srcset` para carregar mais rápido no celular.
- Metadados Open Graph e dados estruturados (`schema.org/Restaurant`) para compartilhamento e SEO.
- Salvar o último pedido no navegador para repetir com um clique.

---

© 2026 BytePizza. Sabor que conquista!
