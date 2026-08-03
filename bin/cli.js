#!/usr/bin/env node
/*
 * ghost-text-reveal CLI
 *
 * Usage:
 *   ghost-text-reveal [options] [text]
 *   echo "some text" | ghost-text-reveal
 *
 * Options:
 *   -c, --clean     Print the cleaned text (hidden chars stripped) to stdout.
 *   -j, --json      Print findings as JSON.
 *   -q, --quiet     No output; exit code only (2 if suspicious, 0 if clean).
 *   -h, --help      Show this help.
 *   -V, --version   Show version.
 *
 * Exit codes: 0 = no hidden characters found, 2 = hidden characters found,
 *             1 = usage / read error.
 */

'use strict';

const { reveal, clean } = require('../src/index.js');

function readStdin() {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

function pkgVersion() {
  try {
    return require('../package.json').version;
  } catch (_e) {
    return '0.0.0';
  }
}

const HELP = `ghost-text-reveal — reveal invisible Unicode hiding in text

Usage:
  ghost-text-reveal [options] [text]
  echo "text" | ghost-text-reveal

Options:
  -c, --clean     Print cleaned text (hidden chars stripped) to stdout
  -j, --json      Print findings as JSON
  -q, --quiet     No output; exit code only
  -h, --help      Show this help
  -V, --version   Show version

Exit codes: 0 = clean, 2 = hidden characters found, 1 = usage/read error`;

async function main() {
  const argv = process.argv.slice(2);
  const opts = { clean: false, json: false, quiet: false };
  const positional = [];

  for (const a of argv) {
    if (a === '-h' || a === '--help') {
      process.stdout.write(HELP + '\n');
      return 0;
    }
    if (a === '-V' || a === '--version') {
      process.stdout.write(pkgVersion() + '\n');
      return 0;
    }
    if (a === '-c' || a === '--clean') opts.clean = true;
    else if (a === '-j' || a === '--json') opts.json = true;
    else if (a === '-q' || a === '--quiet') opts.quiet = true;
    else if (a === '--') continue;
    else if (a.startsWith('-') && a !== '-') {
      process.stderr.write('Unknown option: ' + a + '\n\n' + HELP + '\n');
      return 1;
    } else {
      positional.push(a);
    }
  }

  let text;
  if (positional.length > 0) {
    text = positional.join(' ');
  } else if (!process.stdin.isTTY) {
    text = await readStdin();
  } else {
    process.stderr.write('No input. Provide text as an argument or via stdin.\n\n' + HELP + '\n');
    return 1;
  }

  const findings = reveal(text);

  if (opts.clean) {
    process.stdout.write(clean(text));
    return findings.length ? 2 : 0;
  }

  if (opts.json) {
    process.stdout.write(JSON.stringify(findings, null, 2) + '\n');
    return findings.length ? 2 : 0;
  }

  if (opts.quiet) {
    return findings.length ? 2 : 0;
  }

  // Default: human-readable report.
  if (findings.length === 0) {
    process.stdout.write('No hidden or deceptive Unicode characters found.\n');
    return 0;
  }

  process.stdout.write(
    findings.length + ' hidden/deceptive character' + (findings.length === 1 ? '' : 's') + ' found:\n\n'
  );
  for (const f of findings) {
    let line = '  idx ' + f.index + ' (byte ' + f.byteOffset + ')  ' + f.cp + '  [' + f.category + ']  ' + f.name;
    if (f.note) line += '  — ' + f.note;
    process.stdout.write(line + '\n');
  }
  process.stdout.write('\nCleaned text:\n' + clean(text) + '\n');
  return 2;
}

main()
  .then((code) => process.exit(code))
  .catch((err) => {
    process.stderr.write('Error: ' + (err && err.message ? err.message : String(err)) + '\n');
    process.exit(1);
  });
