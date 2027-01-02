# dsh-hazchem-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Aviso regulatório P0 (2026-05-01)**: A *Lei de Segurança de Produtos Químicos Perigosos da RPC* (Ordem Presidencial n.º 64) entrou em vigor em 2026-05-01, e o antigo *Regulamento de Gestão de Segurança de Produtos Químicos Perigosos* (Decreto n.º 591) foi revogado em 2026-11-05. Verifique o texto legal literal antes de atualizar regras.

## Visão geral

`dsh-hazchem-check` é um plugin offline e somente leitura do DeepSeek Harness (DSH) para gestores de EHS e coordenadores de produtos químicos perigosos. Avalia registros JSON/YAML de inventário e identificação de grandes perigos frente a `rules/hazchem-check.yaml` (`HZ-001`–`HZ-008`) quanto a nomes e classes de perigo, quantidades armazenadas, quantidades limite, coerência do parecer, base de avaliação, códigos SDS, unicidade de CAS e marcadores residuais.

![Cartão de ferramenta dsh-hazchem-check](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## Início rápido

1. Instalar o plugin:

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

2. Testar no chat com a amostra incluída (`samples/quickstart/input/HZ-001-unsafe.json`):

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. Ou compilar e executar o script offline:

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

Resumo esperado: `{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`.

## Principais recursos

- **Oito regras de completude e aritmética (`HZ-001`–`HZ-008`)**: Verifica nome/classe, quantidade numérica, coerência entre quantidade, limite e parecer, presença do limite, base do cabeçalho, SDS, unicidade de CAS e marcadores residuais.
- **Análise flexível de colunas e unidades**: Ignora maiúsculas e sinais ao combinar nomes de colunas e extrai números de valores como `1,500 kg`.
- **Omissões explícitas e guardas de citação**: Colunas ausentes entram em `skipped`; como as tabelas oficiais da GB 18218—2018 não vêm embutidas, a severidade tem teto `warn` ou `info`.
- **Saída somente leitura**: Nunca altera arquivos originais e inclui `warnings` não fatais de análise.

## Como funciona

O pipeline de material (JSON/YAML → `parseTable` → `rows[]`) e o de regras (`rules/hazchem-check.yaml` → `loadRulesetFile`) se unem em `runTableCheck` para avaliação determinística em memória, emitindo `issues[]` e `skipped[]`.

![Fluxo de dsh-hazchem-check](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

- **Ferramenta**: `hazchem_check` (aceita caminhos JSON/YAML ou conteúdo inline; detalhes em [docs/configuration.md](docs/configuration.md)).
- **Interface**: Renderizada diretamente no cartão de ferramenta do host DSH.

## Configuração

Opções de nível de plugin: `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`. Opções por regra (`HZ-003` e `HZ-008`) estão descritas em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: ESM local somente leitura (`network: false`, `writes: []`) sem rede, modelos externos ou gravação em disco.
- **Quatro erros fora do escopo**: Não embute as tabelas 1/2 da GB 18218—2018, não detectando erro de consulta de limite, regra de menor limite em múltiplos perigos, soma multisubstância por unidade (`S = Σ q_i/Q_i ≥ 1`) ou divergência entre capacidade de projeto e estoque real.
- **Escopo regulatório**: Exclui transporte externo, instalações nucleares/militares, mineração e extração offshore; não constitui laudo legal de grande perigo.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão em `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Regras e vocabulários próprios**: Copie `rules/hazchem-check.yaml`, ajuste `overValues`/`atMostValues` em `HZ-003` ou `terms` em `HZ-008`, e aponte `rulesFile`.
- **Inventários multiarmazém**: Se o mesmo CAS constar legitimamente em vários armazéns, desative `HZ-007` com `disabledRules: [HZ-007]`.

## FAQ

**Ele detecta uma linha marcada como «Não» quando a quantidade excede o limite informado ao lado?**
Sim. `HZ-003` compara a quantidade e o limite da própria linha com o parecer registrado, sem validar se o valor do limite está correto.

**Ele calcula a soma multisubstância `S = q1/Q1 + q2/Q2` por unidade?**
Não. Essa soma exige agrupamento por unidade e tabelas legais completas, atividade própria de avaliação de segurança qualificada.

**Por que o mesmo CAS em dois armazéns dispara `HZ-007`?**
Para evitar risco de contagem dupla; revise os locais ou desative `HZ-007` se for intencional.

## Ecossistema e interoperabilidade

Integra a família de plugins DSH da PerryLink ao lado de `dsh-hazplan-check`, `dsh-hidden-risk-map` e `dsh-guard-plan-qc`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes, `check:citations`, sincronia de README, verificação autocontida e lockfile. Licenciado sob [Apache-2.0](LICENSE).
