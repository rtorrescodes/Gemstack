const { test, describe, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { listPresets, getPreset, applyPreset } = require('../src/lib/presets');
const initCommand = require('../src/commands/init');
const doctorCommand = require('../src/commands/doctor');

describe('Gemstack v2.1.0 Stack Presets & Clarify/Analyze Skills', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gemstack-v210-'));
  });

  afterEach(() => {
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch (_) {}
  });

  test('listPresets returns built-in stack presets', () => {
    const presets = listPresets();
    const ids = presets.map(p => p.id);
    assert.ok(ids.includes('nextjs-supabase'));
    assert.ok(ids.includes('node-api'));
    assert.ok(ids.includes('python-fastapi'));
    assert.ok(getPreset('nextjs-supabase').content.includes('Supabase RLS'));
  });

  test('applyPreset rejects unknown presets and respects dryRun', () => {
    assert.throws(() => applyPreset(tempDir, 'unknown-stack'), /Unknown preset/);
    const rel = applyPreset(tempDir, 'node-api', true);
    assert.strictEqual(rel, '.agents/rules/05-stack-preset.md');
    assert.strictEqual(fs.existsSync(path.join(tempDir, rel)), false);
  });

  test('initCommand with --preset installs preset rule and clarify/analyze skills', async () => {
    await initCommand({ target: tempDir, yes: true, preset: 'nextjs-supabase' });

    const presetPath = path.join(tempDir, '.agents', 'rules', '05-stack-preset.md');
    const clarifyPath = path.join(tempDir, '.agents', 'skills', 'gemstack-clarify', 'SKILL.md');
    const analyzePath = path.join(tempDir, '.agents', 'skills', 'gemstack-analyze', 'SKILL.md');

    assert.strictEqual(fs.existsSync(presetPath), true, '05-stack-preset.md must be created');
    assert.strictEqual(fs.existsSync(clarifyPath), true, 'gemstack-clarify skill must be installed');
    assert.strictEqual(fs.existsSync(analyzePath), true, 'gemstack-analyze skill must be installed');
    assert.ok(fs.readFileSync(presetPath, 'utf8').includes('Next.js + Supabase'));

    // Doctor completes cleanly even with external audit/graft advisories
    await doctorCommand({ target: tempDir });
  });
});
