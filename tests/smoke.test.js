import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const manifestPath = join(__dirname, '..', 'extension', 'manifest.json');

describe('smoke', () => {
  it('manifest.json exists and is valid JSON', () => {
    const raw = readFileSync(manifestPath, 'utf-8');
    const manifest = JSON.parse(raw);
    assert.ok(manifest, 'manifest should be parseable');
  });

  it('has required permissions', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    for (const p of ['activeTab', 'scripting', 'storage', 'sidePanel']) {
      assert.ok(manifest.permissions?.includes(p), `missing permission: ${p}`);
    }
  });

  it('has host_permissions', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    assert.ok(manifest.host_permissions, 'missing host_permissions');
    assert.ok(manifest.host_permissions.includes('http://127.0.0.1/*'));
    assert.ok(manifest.host_permissions.includes('http://localhost/*'));
  });

  it('has background service_worker', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    assert.ok(manifest.background?.service_worker, 'missing background.service_worker');
  });

  it('has side_panel', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    assert.ok(manifest.side_panel?.default_path, 'missing side_panel.default_path');
  });
});
