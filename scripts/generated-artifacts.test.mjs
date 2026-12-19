import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { archiveOutputs, copyWorkspace, findOutputs } from './generated-artifacts.mjs';

test('verification does not mutate sources and explicit cleanup preserves local work', (t) => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'piar-worktree-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  const root = path.join(fixture, 'source');
  const copy = path.join(fixture, 'copy');
  const write = (file, value = file) => {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, value);
  };
  const git = (...args) => execFileSync('git', args, { cwd: root });
  write('.gitignore', 'dist/\n.runtime/\nout/\n');
  write(
    'packages/example/package.json',
    JSON.stringify({ main: './dist/index.js', scripts: { build: 'tsc' } }),
  );
  write('packages/example/src/a.ts');
  git('init', '--quiet');
  git('add', '.');
  write('design/out/notes.txt');
  write('packages/example/dist/index.js');
  write('packages/example/dist/personal.txt');
  write('packages/example/src/a.js');
  write('.env.local', 'sensitive');
  write('nested/.env.example');
  copyWorkspace(root, copy);
  assert.ok(fs.existsSync(path.join(copy, 'packages/example/src/a.js')));
  assert.ok(fs.existsSync(path.join(copy, 'nested/.env.example')));
  assert.ok(!fs.existsSync(path.join(copy, '.env.local')));
  assert.ok(!fs.existsSync(path.join(copy, 'packages/example/dist/index.js')));
  assert.deepEqual(findOutputs(root), ['packages/example/dist']);
  const archive = archiveOutputs(root);
  for (const file of ['design/out/notes.txt', 'packages/example/src/a.js']) {
    assert.equal(fs.readFileSync(path.join(root, file), 'utf8'), file);
  }
  assert.ok(fs.existsSync(path.join(archive, 'packages/example/dist/personal.txt')));
  fs.symlinkSync(archive, path.join(root, 'untrusted'));
  assert.throws(() => copyWorkspace(root, path.join(fixture, 'second')), /regular workspace file/);
});
