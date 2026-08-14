# Busca de Padrão — Força Bruta vs KMP

Aplicação web acadêmica e interativa que compara matematicamente e empiricamente a busca de padrões por **Força Bruta** e **Knuth–Morris–Pratt (KMP)**. O foco é evidenciar como a tabela LPS permite ao KMP reaproveitar comparações anteriores sem fazer o índice do texto retroceder.

Projeto desenvolvido para a disciplina **Técnicas de Programação Avançadas**.

## Sobre o projeto

O PatternLab combina três perspectivas complementares:

- execução manual e instrumentada dos algoritmos;
- animação passo a passo das comparações;
- benchmarks reais com análise de crescimento.

Todos os resultados apresentados pela interface são calculados no navegador. Os gráficos iniciam vazios e só recebem dados depois da execução de um benchmark. As implementações principais não usam `indexOf`, `includes`, expressões regulares, `search` ou outra função pronta de busca de substring.

## Algoritmos

### Força Bruta

A busca testa cada um dos `n - m + 1` alinhamentos possíveis. Em um alinhamento, compara o padrão da esquerda para a direita e, ao encontrar um mismatch, desloca o padrão uma posição e reinicia em `j = 0`.

- pior caso: `Θ(nm)`;
- expressão do pior caso: `(n - m + 1)m`;
- espaço auxiliar: `Θ(1)`.

### KMP

O KMP primeiro constrói a tabela **LPS — Longest Proper Prefix which is also Suffix**. Em um mismatch, a LPS informa qual prefixo já conhecido ainda pode ser aproveitado.

- construção da LPS: `Θ(m)`;
- busca: `Θ(n)`;
- tempo total: `Θ(n + m)`;
- espaço auxiliar: `Θ(m)`.

## Funcionalidades

- arquitetura multipágina com início, comparador, experimentos e teoria;
- comparador com texto, padrão e seleção de algoritmo;
- presets clássico, sobreposto, inexistente, desfavorável e aleatório reprodutível;
- ocorrências sobrepostas, como `AAAAA / AAA → [0, 1, 2]`;
- contagem de comparações, alinhamentos e atualizações via LPS;
- tempo de preparação, busca e total do KMP exibidos separadamente;
- animação com avanço, retrocesso, reprodução, pausa, reinício e velocidade;
- construção da LPS em uma etapa visual própria;
- comparação lado a lado de Força Bruta e KMP;
- benchmarks com `m` fixo ou proporcional a `n`;
- entradas aleatórias com semente fixa, periódicas e repetitivas desfavoráveis;
- tabela experimental e exportação CSV;
- quatro gráficos responsivos alimentados apenas por dados medidos;
- alternância entre escala normal e log-log;
- fatores previstos, medidos e erro percentual;
- matriz de validação executável no navegador;
- testes automatizados com Node.js.

## Como executar

Requisitos: [Node.js](https://nodejs.org/) 20 ou mais recente e npm.

```bash
npm install
npm run dev
```

Abra o endereço local exibido pelo Vite.

Para validar e gerar a versão de produção:

```bash
npm test
npm run build
npm run preview
```

O conteúdo pronto para publicação será criado em `dist/`.

## Estrutura do projeto

```text
/
├── .github/workflows/pages.yml       # publicação manual no GitHub Pages
├── css/styles.css                    # design e responsividade
├── js/
│   ├── algorithms/
│   │   ├── bruteForce.js             # busca e trace da Força Bruta
│   │   ├── kmp.js                    # busca e trace do KMP
│   │   └── lps.js                    # construção e trace da LPS
│   ├── benchmark/
│   │   ├── benchmark.js              # protocolo de medição
│   │   ├── generators.js             # entradas reproduzíveis
│   │   └── statistics.js             # média, mediana e desvio-padrão
│   ├── charts/charts.js              # gráficos Chart.js
│   ├── ui/                           # interface e controladores
│   ├── visualization/                # renderizadores passo a passo
│   ├── home.js                       # inicialização da página inicial
│   ├── comparador.js                 # integração do comparador
│   ├── experimentos.js               # integração dos benchmarks
│   └── teoria.js                     # validação na página teórica
├── public/og.png                     # cartão social do projeto
├── tests/algorithms.test.js          # testes automatizados
├── index.html                        # página inicial
├── comparador.html                   # busca e animações
├── experimentos.html                 # benchmarks e gráficos
├── teoria.html                       # análise matemática
├── package.json
└── vite.config.js
```

## Metodologia experimental

Para cada combinação de `n`, `m` e cenário, o programa:

1. gera a entrada fora do intervalo cronometrado;
2. executa três rodadas de aquecimento;
3. realiza 10 execuções medidas por padrão;
4. armazena todos os tempos com `performance.now()`;
5. remove uma amostra mínima e uma máxima;
6. calcula a média das oito amostras restantes;
7. também calcula mediana e desvio-padrão;
8. valida se os dois algoritmos encontraram as mesmas posições.

Para o KMP, preparação da LPS e busca são medidas separadamente. Geração de strings, DOM, animação e atualização de gráficos não entram no tempo do algoritmo.

O speedup `tempo BF / tempo KMP total` só é mostrado quando os dois tempos médios superam o limiar interno de confiabilidade de `0,05 ms`. Para entradas potencialmente caras, a interface limita configurações cuja estimativa de pior caso ultrapasse 25 milhões de comparações por execução.

## Experimentos recomendados

### Experimento A — `m` fixo

Mantenha `m = 16` e aumente `n`. Mesmo com limite `O(nm)`, a Força Bruta tende a parecer linear em função de `n`, pois `m` é constante.

### Experimento B — `m` proporcional a `n`

Use `m = n / 10` no cenário repetitivo desfavorável. Nesse caso, `(n - m + 1)m` cresce próximo de `n²`, enquanto o KMP permanece linear em `n + m`.

## Resultados

O repositório não contém resultados experimentais fictícios. Para gerar resultados no seu computador:

1. abra a seção **Análise Empírica**;
2. escolha o experimento e o cenário;
3. execute o benchmark;
4. analise tabela, gráficos e fatores de crescimento;
5. use **Exportar CSV** se quiser preservar a execução.

Os tempos variam entre navegadores, sistemas e equipamentos. Os contadores de operações são determinísticos para a mesma entrada e oferecem uma comparação menos sensível ao hardware.

## Testes

A suíte cobre:

- padrão no início, meio e final;
- padrão inexistente;
- múltiplas ocorrências e sobreposições;
- padrão maior que o texto;
- texto ou padrão com um caractere;
- texto vazio com padrão válido;
- strings repetitivas;
- tabela LPS do exemplo clássico;
- rejeição de padrão vazio;
- reprodutibilidade dos geradores;
- descarte dos extremos estatísticos;
- execução real do benchmark;
- igualdade entre os resultados dos algoritmos.

Execute com `npm test`.

## Publicação no GitHub Pages

O projeto usa caminhos relativos no build. O workflow **Publicar no GitHub Pages** é manual: no GitHub, abra **Actions**, selecione o workflow e clique em **Run workflow**. Antes da primeira publicação, configure **Settings → Pages → Source** como **GitHub Actions**.

## Autores

- Nome: ____________________________________
- Matrícula: ________________________________

## Disciplina

**Técnicas de Programação Avançadas**
