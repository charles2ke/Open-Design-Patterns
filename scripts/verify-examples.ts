/**
 * Compiles every code sample the site and README publish, and also runs the TypeScript and Python
 * pattern examples because the in-browser playground offers to run them.
 *
 * Samples nothing here can check must set `unverified` in the data; the site then labels them.
 *
 * Usage: npx --yes tsx scripts/verify-examples.ts [target ...]
 * Needs `npm ci` in web/ (for TypeScript and the React typings) plus Go 1.23+, Python 3, the
 * .NET SDK, JDK 17+ and rustc on the PATH.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { architecturePatterns } from '../web/src/data/architecture/index.ts';
import { codeSmells } from '../web/src/data/code-smells/index.ts';
import { interviewQuestions } from '../web/src/data/interview-questions.ts';
import { patternExamples, type ExampleLanguage } from '../web/src/data/pattern-examples.ts';
import { refactorings } from '../web/src/data/refactorings/index.ts';
import { systemDesignQuestions } from '../web/src/data/system-design-questions.ts';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outRoot = path.join(repoRoot, 'snippet-tests', 'generated');
const webModules = path.join(repoRoot, 'web', 'node_modules');

interface Sample {
  /** Unique, file-system friendly name such as `chain-of-responsibility`. */
  name: string;
  code: string;
}

interface Target {
  samples: Sample[];
  verify: (samples: Sample[], dir: string) => void;
}

function identifier(name: string): string {
  return name.replaceAll('-', '_');
}

function write(dir: string, file: string, content: string): string {
  const target = path.join(dir, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, content, 'utf8');
  return target;
}

function run(command: string, args: string[], cwd: string): string {
  try {
    return execFileSync(command, args, { cwd, encoding: 'utf8', stdio: 'pipe', timeout: 300_000 });
  } catch (error) {
    const failure = error as { stdout?: string; stderr?: string; message: string };
    const output = `${failure.stdout ?? ''}${failure.stderr ?? ''}`.trim();
    throw new Error(`${command} failed\n${output || failure.message}`, { cause: error });
  }
}

/** Checks every sample and reports all failures together instead of stopping at the first. */
function each(samples: Sample[], check: (sample: Sample) => void): void {
  const failures: string[] = [];
  for (const sample of samples) {
    try {
      check(sample);
    } catch (error) {
      failures.push(`--- ${sample.name}: ${(error as Error).message}`);
    }
  }
  if (failures.length > 0) {
    throw new Error(failures.join('\n'));
  }
}

function patternSamples(language: ExampleLanguage): Sample[] {
  return patternExamples.map(({ slug, snippets }) => ({ name: slug, code: snippets[language] }));
}

function verifyCsharp(samples: Sample[], dir: string): void {
  write(
    dir,
    'Examples.csproj',
    `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Library</OutputType>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
`,
  );
  for (const { name, code } of samples) {
    write(dir, `${name}.cs`, `namespace Examples.${identifier(name)};\n\n${code}\n`);
  }
  run('dotnet', ['build', '--nologo', '-clp:ErrorsOnly'], dir);
}

function verifyJava(samples: Sample[], dir: string): void {
  each(samples, ({ name, code }) => {
    // javac wants each public top-level class in its own file, but published samples keep
    // them together, so the modifier is dropped for the check only.
    const source = code.replace(/^public (?=(final |abstract |sealed )*(class|interface|record|enum) )/gm, '');
    const file = write(dir, `${name}/Example.java`, `${source}\n`);
    run('javac', ['-d', path.join(dir, name, 'out'), file], dir);
  });
}

function verifyGo(samples: Sample[], dir: string): void {
  write(dir, 'go.mod', 'module examples\n\ngo 1.23\n');
  for (const { name, code } of samples) {
    write(dir, `${name}/example.go`, `package ${identifier(name)}\n\n${code}\n`);
  }
  run('go', ['vet', './...'], dir);
}

function verifyRust(samples: Sample[], dir: string): void {
  each(samples, ({ name, code }) => {
    const file = write(dir, `${identifier(name)}.rs`, `#![allow(dead_code)]\n${code}\n`);
    const flags = ['--edition', '2021', '--crate-type', 'lib', '--emit=metadata'];
    run('rustc', [...flags, '--out-dir', dir, file], dir);
  });
}

function verifyPython(samples: Sample[], dir: string): void {
  each(samples, ({ name, code }) => {
    if (run('python3', [write(dir, `${identifier(name)}.py`, `${code}\n`)], dir).trim() === '') {
      throw new Error('printed nothing');
    }
  });
}

function typeCheck(samples: Sample[], dir: string, extension: string, options: object): void {
  symlinkSync(webModules, path.join(dir, 'node_modules'), 'junction');
  write(dir, 'package.json', '{ "type": "module" }\n');
  write(
    dir,
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: {
        noEmit: true,
        target: 'ES2023',
        lib: ['ES2023', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'Bundler',
        moduleDetection: 'force',
        types: ['node'],
        skipLibCheck: true,
        ...options,
      },
      include: ['*'],
    }),
  );
  for (const { name, code } of samples) {
    write(dir, `${name}.${extension}`, `${code}\n`);
  }
  run(process.execPath, [path.join(webModules, 'typescript', 'bin', 'tsc'), '-p', dir], dir);
}

function verifyTypeScript(samples: Sample[], dir: string): void {
  typeCheck(samples, dir, 'ts', { strict: true });
}

/** Type-checks the samples, then runs each one with Node's built-in type stripping. */
function verifyRunnableTypeScript(samples: Sample[], dir: string): void {
  verifyTypeScript(samples, dir);
  each(samples, ({ name }) => {
    if (run(process.execPath, [`${name}.ts`], dir).trim() === '') {
      throw new Error('printed nothing');
    }
  });
}

function verifyReact(samples: Sample[], dir: string): void {
  // The proxy example lazy-loads this file; the examples are plain JavaScript, so types are
  // inferred and checked without demanding annotations.
  write(dir, 'RevenueChart.jsx', 'export default function RevenueChart() { return null; }\n');
  typeCheck(samples, dir, 'jsx', { jsx: 'react-jsx', allowJs: true, checkJs: true, strict: false });
}

const checkedInterviewSamples = interviewQuestions.filter(({ code }) => !code.unverified);

const targets: Record<string, Target> = {
  csharp: { samples: patternSamples('csharp'), verify: verifyCsharp },
  java: {
    samples: [
      ...patternSamples('java'),
      ...checkedInterviewSamples
        .filter(({ code }) => code.label.startsWith('Java:'))
        .map(({ slug, code }) => ({ name: `interview-${slug}`, code: code.code })),
    ],
    verify: verifyJava,
  },
  react: { samples: patternSamples('react'), verify: verifyReact },
  typescript: { samples: patternSamples('typescript'), verify: verifyRunnableTypeScript },
  python: { samples: patternSamples('python'), verify: verifyPython },
  go: { samples: patternSamples('go'), verify: verifyGo },
  rust: { samples: patternSamples('rust'), verify: verifyRust },
  architecture: {
    samples: architecturePatterns.map(({ slug, typescript }) => ({ name: slug, code: typescript })),
    verify: verifyRunnableTypeScript,
  },
  'smells-and-refactorings': {
    samples: [...codeSmells, ...refactorings].flatMap(({ slug, before, after }) => [
      { name: `${slug}-before`, code: before },
      { name: `${slug}-after`, code: after },
    ]),
    verify: verifyTypeScript,
  },
  'site-typescript': {
    samples: [
      ...checkedInterviewSamples
        .filter(({ code }) => code.label.startsWith('TypeScript:'))
        .map(({ slug, code }) => ({ name: `interview-${slug}`, code: code.code })),
      ...systemDesignQuestions.map(({ slug, code }) => ({
        name: `system-design-${slug}`,
        code: code.code,
      })),
    ],
    verify: verifyTypeScript,
  },
};

const requested = process.argv.slice(2);
for (const name of requested) {
  if (!(name in targets)) {
    throw new Error(`Unknown target "${name}". Expected: ${Object.keys(targets).join(', ')}`);
  }
}

const unmatched = checkedInterviewSamples.filter(({ code }) => !/^(Java|TypeScript):/.test(code.label));
if (unmatched.length > 0) {
  throw new Error(`No check exists for: ${unmatched.map(({ slug }) => slug).join(', ')}`);
}

for (const [name, { samples, verify }] of Object.entries(targets)) {
  if (requested.length > 0 && !requested.includes(name)) {
    continue;
  }
  const dir = path.join(outRoot, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  try {
    verify(samples, dir);
    console.log(`${name}: ${samples.length} samples verified`);
  } catch (error) {
    console.error(`${name}: FAILED\n${(error as Error).message}`);
    process.exitCode = 1;
  }
}
