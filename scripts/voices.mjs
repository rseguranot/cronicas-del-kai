import { execFile } from 'node:child_process';
import { mkdtemp, readFile, unlink, rmdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { demo } from '../src/catalog.js';

const execute = promisify(execFile);
const profile = process.argv[2] || 'personal';
const region = process.argv[3] || 'us-east-1';
const rate = 16000;
const target = new URL('../media/', import.meta.url);
const folder = await mkdtemp(join(tmpdir(), 'senderos-kai-voices-'));
const temporary = [];

function wrapPcm(pcm) {
  const header = Buffer.alloc(44);
  header.write('RIFF');
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

try {
  for (const [name, scene] of [['barranco', demo.scenes.borde], ['refugio', demo.scenes.refugio]]) {
    const parts = [];
    for (const [index, line] of scene.dialogue.entries()) {
      const voice = line.speaker === 'Mara' ? 'Mia' : 'Andres';
      const file = join(folder, `${name}-${index}.pcm`);
      temporary.push(file);
      await execute('aws', ['polly', 'synthesize-speech', '--profile', profile, '--region', region,
        '--engine', 'neural', '--voice-id', voice, '--output-format', 'pcm', '--sample-rate', String(rate),
        '--text', line.text, file, '--no-cli-pager']);
      if (parts.length) parts.push(Buffer.alloc(Math.round(rate * 0.32) * 2));
      parts.push(await readFile(file));
    }
    await writeFile(new URL(`dialogo-${name}.wav`, target), wrapPcm(Buffer.concat(parts)));
    console.log(`Diálogo grabado: ${name}`);
  }
} finally {
  for (const file of temporary) await unlink(file).catch(error => { if (error.code !== 'ENOENT') throw error; });
  await rmdir(folder);
}
