# dsh-hazchem-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> **Aviso regulatorio P0 (2026-05-01)**: La *Ley de Seguridad de Productos Químicos Peligrosos de la RPC* (Orden Presidencial n.º 64) entró en vigor el 2026-05-01, y el antiguo *Reglamento de Gestión de Seguridad de Productos Químicos Peligrosos* (Decreto n.º 591) fue derogado el 2026-11-05. Verifica el texto legal literal antes de actualizar las reglas.

## Descripción general

`dsh-hazchem-check` es un complemento sin conexión y de solo lectura de DeepSeek Harness (DSH) para responsables de EHS y gestión de químicos peligrosos. Evalúa registros JSON/YAML de inventario e identificación de peligros mayores frente a `rules/hazchem-check.yaml` (`HZ-001`–`HZ-008`) revisando nombres y clases de peligro, cantidades almacenadas, umbrales, coherencia del dictamen, base de evaluación, códigos SDS, unicidad de números CAS y textos de marcador de posición.

![Tarjeta de herramienta dsh-hazchem-check](docs/assets/dsh-hazchem-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instalar el complemento:

```sh
dsh plugin --profile <name> add dsh-hazchem-check
```

2. Probar en el chat con el ejemplo incluido (`samples/quickstart/input/HZ-001-unsafe.json`):

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

3. O compilar y ejecutar el script sin conexión:

```sh
pnpm run build
node samples/quickstart/run.mjs --json
```

Resumen esperado: `{"tool":"hazchem_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":0}`.

## Capacidades principales

- **Ocho reglas de integridad y aritmética (`HZ-001`–`HZ-008`)**: Comprueba nombre/clase, cantidad numérica, coherencia entre cantidad, umbral y dictamen, presencia del umbral, base de evaluación, SDS, unicidad de CAS y marcadores residuales.
- **Análisis flexible de columnas y unidades**: Empareja nombres de columna sin distinguir mayúsculas ni signos y extrae números de valores como `1,500 kg`.
- **Omissiones explícitas y guardias de citas**: Las columnas faltantes se reportan en `skipped`; al no incluir las tablas oficiales de GB 18218—2018, la severidad se limita a `warn` o `info`.
- **Salida de solo lectura**: Nunca modifica los archivos originales y acompaña el reporte con `warnings` no fatales.

## Cómo funciona

El canal de datos (JSON/YAML → `parseTable` → `rows[]`) y el de reglas (`rules/hazchem-check.yaml` → `loadRulesetFile`) convergen en `runTableCheck` para ejecutar una evaluación determinista en memoria y emitir `issues[]` y `skipped[]`.

![Flujo de dsh-hazchem-check](docs/assets/dsh-hazchem-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `hazchem_check` (acepta rutas JSON/YAML o contenido en línea; referencia completa en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se muestra directamente mediante la tarjeta de herramienta de DSH.

## Configuración

Las opciones de nivel de complemento son `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`. Las opciones por regla (`HZ-003` y `HZ-008`) están documentadas en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: ESM local de solo lectura (`network: false`, `writes: []`) sin red, modelos externos ni escritura en disco.
- **Cuatro errores fuera de alcance**: No incluye las tablas 1/2 de GB 18218—2018, por lo que no detecta errores en el valor del umbral consultado, reglas de umbral mínimo multipeligro, suma multisustancia por unidad (`S = Σ q_i/Q_i ≥ 1`) ni diferencias entre capacidad máxima de diseño y stock real.
- **Alcance regulatorio**: Excluye transporte externo, instalaciones nucleares/militares, minería y extracción costa afuera; no constituye un dictamen legal de peligro mayor.

## Compatibilidad

- **Host y entorno**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC predeterminado en `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Reglas y vocabularios propios**: Copia `rules/hazchem-check.yaml`, ajusta `overValues`/`atMostValues` en `HZ-003` o `terms` en `HZ-008`, y apúntalo con `rulesFile`.
- **Inventarios multialmacén**: Si un mismo CAS aparece legítimamente en varios almacenes, desactiva `HZ-007` mediante `disabledRules: [HZ-007]`.

## Preguntas frecuentes

**¿Detecta una fila marcada como «No» cuando la cantidad supera el umbral escrito al lado?**
Sí. `HZ-003` compara la cantidad y el umbral de la propia fila contra su dictamen, sin validar si el número de umbral en sí es correcto.

**¿Calcula la suma multisustancia `S = q1/Q1 + q2/Q2` por unidad?**
No. Esa suma exige agrupar por unidad y consultar tablas legales completas, labor propia de una evaluación de seguridad cualificada.

**¿Por qué el mismo número CAS en dos almacenes activa `HZ-007`?**
Porque los CAS duplicados pueden provocar doble conteo; revisa las ubicaciones o desactiva `HZ-007` si es intencional.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DSH de PerryLink junto con `dsh-hazplan-check`, `dsh-hidden-risk-map` y `dsh-guard-plan-qc`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta comprobación de tipos, pruebas, `check:citations`, sincronización de README, verificación autocontenida y lockfile. Licenciado bajo [Apache-2.0](LICENSE).
