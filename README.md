# Portfólio de Eduardo Comunale

Site em HTML, CSS e JavaScript puro, sem etapa de montagem.

- `index.html`: página inicial
- `projetos/`: uma página por projeto
- `demos/`: demonstrações fictícias
- `assets/`: estilos, scripts, imagens e fonte

A página inicial é uma gaveta com cinco pastas (`assets/css/inicio.css` e `assets/js/inicio.js`). Cada pasta é uma
`<section>` de `index.html`. As cores das pastas ficam em `assets/css/site.css` (`.p1` a `.p5`).

A página inicial é uma gaveta com cinco pastas (`assets/css/inicio.css` e `assets/js/inicio.js`). Cada pasta é uma
`<section>` de `index.html`. As cores das pastas ficam em `assets/css/site.css` (`.p1` a `.p5`).

## Incluir um projeto

1. Copie uma página de `projetos/`, troque os textos e defina a cor em `assets/css/site.css`.
2. Em `index.html`, inclua um `<article class="projeto">` na pasta Projetos e marque as ferramentas usadas em `data-em`.
3. Marque como "Em desenvolvimento" o que não estiver pronto.

## Versão em inglês

A pasta `en/` tem as mesmas páginas em inglês. Ao mudar um texto em português, mude também a página de lá; ao criar uma
página, crie as duas e aponte o botão de idioma (`.idioma`) de uma para a outra. As imagens, os estilos e os scripts são
os mesmos. Os textos do dashboard ficam em `assets/js/dashboard.js`, nas duas línguas.

A fonte Onest usa a licença OFL 1.1, em `assets/fonts/ONEST-OFL.txt`.

## Demonstrações

- `demos/dashboard-loja.html`: dashboard com dados inventados, gerados em `assets/js/dashboard.js`.
- `demos/oficina-bicicletas.html`: site de uma oficina inventada, com estilo e script próprios (`oficina.css` e `oficina.js`).
  O agendamento é simulado: nada é enviado nem guardado.

## Endereço

O site foi preparado para `https://educomunaledev.github.io/`. Se o endereço mudar, troque-o nas páginas, em `sitemap.xml` e
em `robots.txt`. Ao criar uma página, inclua-a em `sitemap.xml`. As imagens `assets/img/capa-*.jpg` aparecem quando o link
é compartilhado.
