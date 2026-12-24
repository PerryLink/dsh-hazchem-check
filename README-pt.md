# dsh-hazchem-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

> **Aviso regulatório P0 (2026-05-01)**: A *Lei de Segurança de Produtos Químicos Perigosos da RPC* (Ordem Presidencial n.º 64) entrou em vigor em 2026-05-01, e o antigo *Regulamento de Gestão de Segurança de Produtos Químicos Perigosos* (Decreto do Conselho de Estado n.º 591) foi revogado em 2026-11-05. Verifique o texto legal literal antes de atualizar as regras.

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,700** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hazchem-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-hazchem-check` é um plugin offline e somente leitura para DeepSeek Harness (DSH) voltado a profissionais de EHS e coordenadores de produtos químicos perigosos. Ele lê um inventário químico e registro de identificação de perigo maior em JSON ou YAML (cabeçalho do local mais uma linha por substância) e o verifica frente a `rules/hazchem-check.yaml` (`HZ-001`–`HZ-008`) quanto a nomes e classes de perigo, quantidades armazenadas analisáveis, quantidades limite, consistência do veredito de perigo maior, base de avaliação declarada, IDs de SDS, unicidade de números CAS e strings de marcador de posição.

![dsh-hazchem-check tool card screenshot](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

2. Ative-o no patch do seu perfil (usa `rules/hazchem-check.yaml` automaticamente):

```yaml
- insert:
    - id: dsh-hazchem-check
      name: dsh-hazchem-check
```

3. Verifique o registro e execute o exemplo incluído (execute `pnpm run build` primeiro para gerar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hazchem-check'
node samples/quickstart/run.mjs --json
```

Resumo de saída esperado: `{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}` (conforme `samples/quickstart/expected/result.json`). Desinstale com `dsh plugin --profile <name> remove dsh-hazchem-check`.

## Principais recursos

- **Oito regras para completude e aritmética do registro**: Verifica nome químico e classe de perigo (`HZ-001`), quantidade numérica armazenada (`HZ-002`), consistência entre quantidade, limite e veredito (`HZ-003`), presença de quantidade limite (`HZ-004`), base de avaliação no cabeçalho (`HZ-005`), IDs de SDS para itens em estoque (`HZ-006`), unicidade de número CAS (`HZ-007`) e termos de marcador de posição (`HZ-008`).
- **Análise flexível de colunas e unidades**: Reconhece cabeçalhos sem diferenciar maiúsculas/minúsculas ignorando espaços, sublinhados e hífens, e extrai números de strings com unidades como `1,500 kg`.
- **Omissões explícitas e guardas de citação**: Colunas ausentes (como número CAS) registram regras em `skipped` em vez de passar silenciosamente; como tabelas de limite não são incluídas, as severidades ficam limitadas a `warn` ou `info`.
- **Saída somente leitura e não adjudicativa**: Nunca altera arquivos de entrada e combina resultados estruturados `issues`/`skipped` com `warnings` não fatais de análise.

## Como funciona

O pipeline de material (JSON/YAML → `parseTable` → `rows[]`) e o pipeline de regras (`rules/hazchem-check.yaml` → `loadRulesetFile`) se unem em `runTableCheck` para avaliação determinística em memória, emitindo `issues[]` e `skipped[]`.

![dsh-hazchem-check architecture flow](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## Comandos, ferramentas e UI

- **Ferramenta**: `hazchem_check` (aceita caminhos de arquivos JSON/YAML ou material inline; referência completa de parâmetros e regras em [docs/configuration.md](docs/configuration.md)).
- **UI**: Renderiza diretamente pelo cartão de ferramenta do host DSH sem slots de cliente ou comandos slash adicionais.

## Configuração

As opções principais incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; as opções por regra personalizam vocabulários/colunas/tolerância de veredito em `HZ-003` (`overValues`, `atMostValues`) e termos de marcador de posição em `HZ-008` (`terms`). Consulte [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hazchem-check
      name: dsh-hazchem-check
      config:
        disabledRules: [HZ-007]
        timeoutMs: 180000
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin ESM puramente local e somente leitura (`network: false`, `writes: []`), sem tráfego de rede, chamadas a modelos ou gravação de arquivos.
- **Quatro erros fora de escopo**: Não inclui limites da Tabela 1/Tabela 2 da GB 18218—2018, portanto não captura consultas de limite incorretas, regras de limite mínimo para múltiplos perigos, soma por unidade de múltiplas substâncias (`S = Σ q_i/Q_i ≥ 1`) nem divergências entre máximo de projeto e estoque real.
- **Escopo regulatório**: Exclui transporte externo, instalações nucleares/militares, mineração (exceto processamento/armazenamento) e extração offshore de petróleo/gás. Os achados nunca constituem determinações legais de perigo maior.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` e `pnpm@11.7.0`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Conjuntos de regras e vocabulários personalizados**: Copie `rules/hazchem-check.yaml` para personalizar `overValues`/`atMostValues` de `HZ-003` ou `terms` de `HZ-008`, e aponte `rulesFile` para seu YAML personalizado.
- **Inventários multiarmazém**: Quando o mesmo número CAS aparece legitimamente em vários armazéns, registre locais distintos ou desative `HZ-007` via `disabledRules`.

## Perguntas frequentes

**Ele detecta uma linha marcada como 「No」 quando a quantidade armazenada excede o limite listado?**
Sim. `HZ-003` compara a quantidade armazenada da própria linha com o limite listado e aponta contradições com o veredito registrado, sem verificar se o valor do limite em si está correto.

**Ele calcula razões de múltiplas substâncias por unidade (`S = q1/Q1 + q2/Q2`)?**
Não. A soma por unidade exige agrupar por unidade de produção/armazenamento e consultar as tabelas legais completas, o que permanece tarefa de avaliação de segurança qualificada.

**Por que o mesmo número CAS em dois armazéns aciona `HZ-007`?**
Números CAS duplicados trazem risco de contagem dupla do armazenamento total. Revise manualmente os locais ou desative `HZ-007` se entradas multiarmazém forem esperadas.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness de [PerryLink](https://github.com/PerryLink), combinando com `dsh-hazplan-check`, `dsh-hidden-risk-map` e `dsh-guard-plan-qc`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes Vitest, guardas de citação (`check:citations`), sincronização de README, verificação autocontida e checagem de lockfile. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
