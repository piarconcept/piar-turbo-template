import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function files(root, options = []) {
  return execFileSync('git', ['ls-files', '-z', '--cached', ...options], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
    .split('\0')
    .filter(Boolean);
}

function regularSource(root, file) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) return false;
  if (fs.realpathSync(full) !== full || !fs.lstatSync(full).isFile()) {
    throw new Error('Expected a regular workspace file at ' + file);
  }
  return true;
}

export function copyWorkspace(source, destination) {
  const root = fs.realpathSync(source);
  for (const file of files(root, ['--others', '--exclude-standard'])) {
    const name = path.basename(file);
    if (/^\.env(?:\.|$)/.test(name) && name !== '.env.example') continue;
    if (!regularSource(root, file)) continue;
    const target = path.join(destination, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(root, file), target, fs.constants.COPYFILE_EXCL);
  }
}

// Only consider package outputs with a known build marker. Never infer ownership from a sibling source file.
export function findOutputs(source) {
  const root = fs.realpathSync(source);
  const tracked = files(root);
  const results = [];
  for (const file of tracked.filter((file) => /^(apps|packages)\/.+\/package\.json$/.test(file))) {
    if (!regularSource(root, file)) continue;
    const directory = path.dirname(file);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
    if (!manifest.scripts?.build) continue;
    const marker =
      manifest.main === './dist/index.js'
        ? 'dist/index.js'
        : manifest.scripts.build.includes('next build')
          ? '.next/BUILD_ID'
          : manifest.scripts.build.includes('nest build')
            ? 'dist/main.js'
            : undefined;
    if (!marker || !regularSource(root, path.join(directory, marker))) continue;
    const output = path.join(directory, path.dirname(marker));
    if (!tracked.some((entry) => entry.startsWith(output + '/'))) results.push(output);
  }
  return results;
}

export function archiveOutputs(source) {
  const root = fs.realpathSync(source);
  const outputs = findOutputs(root);
  if (!outputs.length) return;
  const parent = path.join(root, '.runtime');
  fs.mkdirSync(parent, { recursive: true });
  if (fs.realpathSync(parent) !== parent) throw new Error('Unexpected symlink for .runtime');
  const archive = fs.mkdtempSync(path.join(parent, 'artifacts-'));
  console.log('Recover archived outputs from', archive);
  for (const output of outputs) {
    const target = path.join(archive, output);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.renameSync(path.join(root, output), target);
  }
  return archive;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = process.cwd();
  switch (process.argv[2]) {
    case 'check':
      console.log(findOutputs(root).join('\n') || 'No recognized build outputs.');
      break;
    case 'clean':
      archiveOutputs(root);
      break;
    case 'copy':
      copyWorkspace(root, process.argv[3]);
      break;
    default:
      throw new Error('Expected check, clean or copy');
  }
}
