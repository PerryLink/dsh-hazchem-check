import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { resolvePackageFile } from '../src/index.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import { loadRuleset } from '../src/shared/ruleset.ts'

const ruleset = loadRuleset(readFileSync(resolvePackageFile('rules/hazchem-check.yaml'), 'utf8'))

const row = (patch: Record<string, unknown> = {}) => ({
  序号: '1',
  化学品名称: '液氨',
  CAS号: '7664-41-7',
  危险性类别: '有毒气体',
  最大储存量: '10',
  计量单位: 't',
  临界量: '10',
  是否重大危险源: '是',
  安全技术说明书编号: 'SDS-001',
  ...patch,
})

const run = (patch: Record<string, unknown> = {}) =>
  runCheck(
    parseMaterial(JSON.stringify({ company: '某某化工有限公司', basis: 'GB 18218—2018', rows: [row(patch)] }), 'inline'),
    ruleset,
    {
      plugin: 'dsh-hazchem-check',
      checkedAt: '2026-12-12T00:00:00.000Z',
      disabledRules: [],
      onlyRules: [],
    },
  )

const hz003 = (patch: Record<string, unknown> = {}) => run(patch).issues.filter((issue) => issue.ruleId === 'HZ-003')

describe('HZ-003 threshold boundary and units', () => {
  it('treats exactly-at-threshold as over, not under', () => {
    expect(hz003({ 是否重大危险源: '是' })).toHaveLength(0)
    expect(hz003({ 是否重大危险源: '否' })).toHaveLength(1)
  })

  it('converts kg to t before comparing', () => {
    // 5000 kg = 5 t, below 10 t: "no" is consistent and must not be reported.
    expect(hz003({ 最大储存量: '5000', 计量单位: 'kg', 是否重大危险源: '否' })).toHaveLength(0)
    // 5000 kg = 5 t, below 10 t: "yes" is wrong and must be reported.
    expect(hz003({ 最大储存量: '5000', 计量单位: 'kg', 是否重大危险源: '是' })).toHaveLength(1)
    // 1500 kg = 1.5 t, below 10 t: "no" must not be reported.
    expect(hz003({ 最大储存量: '1500', 计量单位: 'kg', 是否重大危险源: '否' })).toHaveLength(0)
  })

  it('recognises Chinese and gram unit spellings', () => {
    for (const [unit, amount] of [
      ['千克', '5000'],
      ['公斤', '5000'],
      ['g', '5000000'],
      ['克', '5000000'],
    ] as const) {
      expect(hz003({ 最大储存量: amount, 计量单位: unit, 是否重大危险源: '否' })).toHaveLength(0)
    }
  })

  it('reports a missing unit instead of comparing bare numbers', () => {
    const issues = hz003({ 计量单位: undefined })
    expect(issues).toHaveLength(1)
    expect(issues[0]?.found).toContain('为空')
  })

  it('reports an unknown unit instead of comparing bare numbers', () => {
    const issues = hz003({ 计量单位: '桶' })
    expect(issues).toHaveLength(1)
    expect(issues[0]?.found).toContain('无法换算')
  })
})
