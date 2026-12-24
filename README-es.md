# dsh-hazchem-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

> **Aviso normativo P0 (2026-05-01)**: La *Ley de Seguridad de Productos Químicos Peligrosos de la RPC* (Orden Presidencial n.º 64) entró en vigor el 2026-05-01, y el antiguo *Reglamento de Gestión de Seguridad de Productos Químicos Peligrosos* (Decreto del Consejo de Estado n.º 591) fue derogado el 2026-11-05. Verifica el texto legal literal antes de actualizar las reglas.

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,700** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hazchem-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-hazchem-check` es un complemento de solo lectura y sin conexión para DeepSeek Harness (DSH) dirigido a responsables de EHS y coordinadores de sustancias químicas peligrosas. Lee un inventario de sustancias químicas peligrosas y registro de identificación de peligros mayores en JSON o YAML (encabezado del sitio más una fila por sustancia) y lo verifica con `rules/hazchem-check.yaml` (`HZ-001`–`HZ-008`) para comprobar nombres y clases de peligro, cantidades almacenadas analizables, cantidades umbral, coherencia del veredicto de peligro mayor, base de evaluación declarada, identificadores SDS, unicidad de números CAS y cadenas de marcador de posición.

![dsh-hazchem-check tool card screenshot](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

2. Habilítalo en tu parche de perfil (usa `rules/hazchem-check.yaml` automáticamente):

```yaml
- insert:
    - id: dsh-hazchem-check
      name: dsh-hazchem-check
```

3. Verifica el registro y ejecuta el ejemplo incluido (ejecuta primero `pnpm run build` para generar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hazchem-check'
node samples/quickstart/run.mjs --json
```

Resumen de salida esperado: `{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}` (según `samples/quickstart/expected/result.json`). Para desinstalar, usa `dsh plugin --profile <name> remove dsh-hazchem-check`.

## Capacidades principales

- **Ocho reglas de integridad y aritmética del registro**: Comprueba nombre químico y clase de peligro (`HZ-001`), cantidad numérica almacenada (`HZ-002`), coherencia entre cantidad, umbral y veredicto (`HZ-003`), presencia de cantidad umbral (`HZ-004`), base de evaluación en el encabezado (`HZ-005`), IDs de SDS para artículos en existencia (`HZ-006`), unicidad de número CAS (`HZ-007`) y términos de marcador de posición (`HZ-008`).
- **Análisis flexible de columnas y unidades**: Reconoce encabezados sin distinguir mayúsculas/minúsculas e ignorando espacios, guiones bajos y guiones, y extrae números de cadenas con unidades como `1,500 kg`.
- **Omisiones explícitas y controles de citas**: Las columnas ausentes (como el número CAS) registran las reglas en `skipped` en lugar de aprobarse en silencio; como no se incluyen tablas de umbrales, la severidad se limita a `warn` o `info`.
- **Salida de solo lectura y no vinculante**: Nunca altera los archivos de entrada y acompaña los resultados estructurados `issues`/`skipped` con `warnings` no fatales de análisis.

## Cómo funciona

El flujo de material (JSON/YAML → `parseTable` → `rows[]`) y el flujo de reglas (`rules/hazchem-check.yaml` → `loadRulesetFile`) se combinan dentro de `runTableCheck` para una evaluación determinista en memoria que emite `issues[]` y `skipped[]`.

![dsh-hazchem-check architecture flow](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `hazchem_check` (acepta rutas de archivos JSON/YAML o material en línea; referencia completa de parámetros y reglas en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se renderiza directamente mediante la tarjeta de herramienta del host DSH sin ranuras de cliente ni comandos de barra adicionales.

## Configuración

Las opciones principales incluyen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; las opciones de regla permiten personalizar vocabularios/columnas/tolerancia de veredicto en `HZ-003` (`overValues`, `atMostValues`) y términos de marcador de posición en `HZ-008` (`terms`). Consulta [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-hazchem-check
      name: dsh-hazchem-check
      config:
        disabledRules: [HZ-007]
        timeoutMs: 180000
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Complemento ESM puramente local y de solo lectura (`network: false`, `writes: []`) sin tráfico de red, llamadas a modelos ni escritura de archivos.
- **Cuatro errores fuera de alcance**: No incluye los umbrales de la Tabla 1/Tabla 2 de GB 18218—2018, por lo que no detecta búsquedas erróneas de umbral, reglas de umbral mínimo para peligros múltiples, suma por unidad de múltiples sustancias (`S = Σ q_i/Q_i ≥ 1`) ni discrepancias entre máximo de diseño y stock real.
- **Alcance normativo**: Excluye transporte fuera del sitio, instalaciones nucleares/militares, minería (salvo procesamiento/almacenamiento) y extracción de petróleo/gas en alta mar. Los hallazgos nunca constituyen determinaciones legales de peligro mayor.

## Compatibilidad

- **Host y entorno de ejecución**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` y `pnpm@11.7.0`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Conjuntos de reglas y vocabularios personalizados**: Copia `rules/hazchem-check.yaml` para personalizar `overValues`/`atMostValues` de `HZ-003` o `terms` de `HZ-008`, y apunta `rulesFile` a tu archivo YAML personalizado.
- **Inventarios multialmacén**: Cuando el mismo número CAS aparece legítimamente en varios almacenes, registra ubicaciones distintas o desactiva `HZ-007` mediante `disabledRules`.

## Preguntas frecuentes

**¿Puede detectar una fila marcada como 「No」 cuando su cantidad almacenada supera el umbral listado?**
Sí. `HZ-003` compara la cantidad almacenada de la propia fila con su umbral listado y señala contradicciones con el veredicto registrado, sin verificar si la cifra del umbral en sí es correcta.

**¿Calcula proporciones de múltiples sustancias por unidad (`S = q1/Q1 + q2/Q2`)?**
No. La suma por unidad requiere agrupar por unidad de producción/almacenamiento y consultar las tablas normativas completas, tarea que corresponde a una evaluación de seguridad cualificada.

**¿Por qué el mismo número CAS en dos almacenes activa `HZ-007`?**
Los números CAS duplicados pueden duplicar el conteo del almacenamiento total. Revisa manualmente las ubicaciones o desactiva `HZ-007` si se esperan entradas multialmacén.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DeepSeek Harness de [PerryLink](https://github.com/PerryLink) y se combina con `dsh-hazplan-check`, `dsh-hidden-risk-map` y `dsh-guard-plan-qc`. Explora los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta verificación de tipos, pruebas Vitest, controles de citas (`check:citations`), sincronización de README, verificación autocontenida y control del archivo lock. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
