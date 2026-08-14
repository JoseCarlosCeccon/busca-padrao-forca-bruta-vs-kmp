export function setupSiteShell(activePage) {
  const header = document.querySelector('#site-header');
  const footer = document.querySelector('#site-footer');

  if (header) {
    header.innerHTML = `
      <a class="skip-link" href="#main-content">Ir para o conteúdo</a>
      <header class="site-header">
        <a class="brand" href="./index.html" aria-label="PatternLab, início">
          <span class="brand-mark" aria-hidden="true">PL</span>
          <span>PATTERN<span>LAB</span></span>
        </a>
        <nav class="desktop-nav" aria-label="Navegação principal">
          ${navLink('home', './index.html', 'INÍCIO')}
          ${navLink('comparator', './comparador.html', 'COMPARADOR')}
          ${navLink('experiments', './experimentos.html', 'EXPERIMENTOS')}
          ${navLink('theory', './teoria.html', 'TEORIA')}
        </nav>
        <a class="header-cta" href="./experimentos.html">EXECUTAR BENCHMARK <span>→</span></a>
      </header>`;
  }

  if (footer) {
    footer.innerHTML = `
      <footer>
        <div class="footer-main shell">
          <a class="brand footer-brand" href="./index.html"><span class="brand-mark">PL</span><span>PATTERN<span>LAB</span></span></a>
          <p>Laboratório acadêmico interativo para compreender por que algoritmos melhores evitam trabalho redundante.</p>
          <a class="button primary" href="./comparador.html">ABRIR COMPARADOR <span>→</span></a>
        </div>
        <div class="footer-bottom shell"><span>TÉCNICAS DE PROGRAMAÇÃO AVANÇADAS</span><span>AUTORES: ____________________</span><span>2026</span></div>
      </footer>`;
  }

  function navLink(page, href, label) {
    const current = page === activePage ? ' class="active" aria-current="page"' : '';
    return `<a${current} href="${href}">${label}</a>`;
  }
}
