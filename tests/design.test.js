import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const manifest = JSON.parse(readFileSync(new URL('../docs/original-design-manifest.json', import.meta.url), 'utf8'));
for (const kind of ['original-stylesheet', 'original-component', 'original-brand-asset']) {
  test(`Retains byte-identical ${kind} files from the supplied cape.zip`, () => {
    const files = manifest.files.filter(f => f.kind === kind);
    assert.ok(files.length > 0);
    if (kind === 'original-stylesheet') assert.equal(files.length, 23);
    for (const f of files) {
      const bytes = readFileSync(new URL('../' + f.path, import.meta.url));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), f.sha256, f.path);
    }
  });
}
