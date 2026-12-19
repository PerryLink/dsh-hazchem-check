import { describe, it, expect } from 'vitest';
import { runHazchemCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-hazchem-check v2 compliance', () => {
  it('blocks storage missing SDS or chemical segregation', () => {
    const res = runHazchemCheckV2(
      { docId: 'HZ-1', text: 'Acid/oxidizer bay', fields: { hasCurrentSds: true, incompatibilitySegregated: false } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('HAZCHEM-SDS-01');
  });
});
