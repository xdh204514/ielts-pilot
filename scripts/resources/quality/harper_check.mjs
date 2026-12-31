#!/usr/bin/env node
/**
 * Run Automattic Harper (Apache-2.0, via local harper.js) over a JSON list of English text segments.
 *
 * Input (stdin): JSON array of { id: string, text: string }
 * Output (stdout): JSON { engine, dialect, checkedCount, totalIssues, rawIssues, exemptedCount, issues: [...] }
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const candidateToolsRoots = [
  path.resolve(__dirname, '../fetch/tools/node_modules/harper.js/dist'),
  path.resolve(__dirname, '../../../web/node_modules/harper.js/dist'),
];
const toolsRoot = candidateToolsRoots.find((dir) =>
  fs.existsSync(path.join(dir, 'index.js'))
);
if (!toolsRoot) {
  throw new Error(
    `harper.js/dist not found in any candidate path: ${candidateToolsRoots.join(', ')}`
  );
}
const exemptionsPath = path.resolve(__dirname, 'harper_exemptions.json');

const { LocalLinter, Dialect } = await import(pathToFileURL(path.join(toolsRoot, 'index.js')).href);
const { binaryInlined } = await import(pathToFileURL(path.join(toolsRoot, 'binaryInlined.js')).href);

const args = process.argv.slice(2);
const dialectArg = args.includes('--us') ? 'American' : 'British';
const dialect = Dialect[dialectArg];

const exemptionsData = fs.existsSync(exemptionsPath)
  ? JSON.parse(fs.readFileSync(exemptionsPath, 'utf8'))
  : { exemptions: [] };
const exemptions = (exemptionsData.exemptions || []).filter((e) => e.approvedBy === 'native_editor');

function isExempt(issue) {
  return exemptions.some((ex) => {
    if (ex.kind && ex.kind !== issue.kind) return false;
    if (ex.problemText && ex.problemText.toLowerCase() !== issue.problemText.toLowerCase()) return false;
    if (ex.regex && !new RegExp(ex.regex, 'i').test(issue.problemText)) return false;
    if (ex.itemId && ex.itemId !== issue.id) return false;
    return true;
  });
}

const rawInput = fs.readFileSync(0, 'utf8');
const records = JSON.parse(rawInput);

const linter = new LocalLinter({ binary: binaryInlined, dialect });
const issues = [];
let rawIssues = 0;
let exemptedCount = 0;

for (const rec of records) {
  const text = (rec.text || '').trim();
  if (!text) continue;
  const lints = await linter.lint(text);
  for (const lint of lints) {
    rawIssues += 1;
    const item = {
      id: rec.id,
      kind: lint.lint_kind(),
      kindPretty: lint.lint_kind_pretty(),
      problemText: lint.get_problem_text(),
      message: lint.message(),
      suggestions: lint.suggestions().slice(0, 3).map((s) => s.get_replacement_text()),
      snippet: text.slice(0, 140),
    };
    if (isExempt(item)) {
      exemptedCount += 1;
    } else {
      issues.push(item);
    }
  }
}

process.stdout.write(
  JSON.stringify({
    engine: 'harper.js@3.2.0',
    dialect: dialectArg,
    checkedCount: records.length,
    rawIssues,
    exemptedCount,
    totalIssues: issues.length,
    issues,
  })
);
