const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const PNG_SIGNATURE_SIZE = 8;

function readText(relativePath) {
  return fs.readFileSync(path.join(rootDir, relativePath), 'utf8');
}

function readPackageJson() {
  return JSON.parse(readText('package.json'));
}

function readIgnoreEntries(relativePath) {
  return readText(relativePath)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function readPngSize(relativePath) {
  const fileBuffer = fs.readFileSync(path.join(rootDir, relativePath));
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  assert.deepEqual(fileBuffer.subarray(0, PNG_SIGNATURE_SIZE), pngSignature);

  return {
    width: fileBuffer.readUInt32BE(16),
    height: fileBuffer.readUInt32BE(20),
  };
}

function stripEmbeddedImagePayloads(svgText) {
  return svgText.replace(/data:image\/[^"'\s>]+;base64,[^"'\s>]+/gi, 'data:image/embedded;base64,');
}

test('package metadata is public-ready and clearly unofficial', () => {
  const packageJson = readPackageJson();

  assert.equal(packageJson.name, 'vscode-antigravity-cli-launcher');
  assert.equal(packageJson.displayName, 'Antigravity CLI Launcher — Run agy in a Side Terminal');
  assert.equal(packageJson.description, 'Launch the Antigravity (agy) AI coding agent in a side terminal from your editor toolbar — one click, fresh terminal, official setup guidance. Unofficial; works in VS Code, Cursor & Windsurf on Windows, macOS & Linux.');
  assert.equal(packageJson.publisher, 'mikesoft');
  assert.equal(packageJson.version, '0.1.11');
  assert.equal(packageJson.private, true);
  assert.equal(packageJson.icon, 'media/icon.png');
  assert.equal(packageJson.license, 'MIT');
  assert.equal(packageJson.repository, 'github:TheStreamCode/antigravity-cli-launcher');
  assert.equal(packageJson.bugs.url, 'https://github.com/TheStreamCode/antigravity-cli-launcher/issues');
  assert.equal(packageJson.homepage, 'https://marketplace.visualstudio.com/items?itemName=mikesoft.vscode-antigravity-cli-launcher');
  assert.equal(packageJson.engines.vscode, '^1.103.0');
  assert.equal(packageJson.engines.node, '>=22');
  assert.equal(packageJson.devDependencies['@types/vscode'], '1.103.0');
  assert.deepEqual(packageJson.capabilities.untrustedWorkspaces.restrictedConfigurations, [
    'antigravityCliLauncher.cliCommand',
  ]);
  assert.ok(packageJson.keywords.includes('antigravity'));
  assert.ok(packageJson.keywords.includes('coding agent'));
});

test('package contributes launcher commands, toolbar item, and machine-scoped command configuration', () => {
  const packageJson = readPackageJson();
  const [openCliCommand, openSettingsCommand] = packageJson.contributes.commands;

  assert.equal(openCliCommand.command, 'antigravityCliLauncher.openCli');
  assert.equal(openCliCommand.title, 'Open Antigravity CLI in Side Terminal');
  assert.equal(openCliCommand.category, 'Antigravity CLI Launcher');
  assert.deepEqual(openCliCommand.icon, {
    light: './media/launcher-mark.svg',
    dark: './media/launcher-mark.svg',
  });
  assert.equal(openSettingsCommand.command, 'antigravityCliLauncher.openSettings');
  assert.equal(packageJson.contributes.menus['editor/title'][0].command, 'antigravityCliLauncher.openCli');
  assert.equal(packageJson.contributes.menus['editor/title'][0].group, 'navigation');

  const settings = packageJson.contributes.configuration.properties;
  assert.equal(settings['antigravityCliLauncher.cliCommand'].default, 'agy');
  assert.equal(settings['antigravityCliLauncher.cliCommand'].scope, 'machine');
  assert.equal(settings['antigravityCliLauncher.terminalName'].default, 'Antigravity');
  assert.equal(settings['antigravityCliLauncher.autoInstall'], undefined);
  assert.equal(settings['antigravityCliLauncher.preferAbsoluteInstalledPath'], undefined);
});

test('extension assets are original packaged assets on expected paths', () => {
  const marketplaceIcon = readPngSize('media/icon.png');
  const socialPreview = readPngSize('.github/social-preview.png');
  const commandIcon = readText('media/launcher-mark.svg');
  const commandIconMarkup = stripEmbeddedImagePayloads(commandIcon);
  const commandIconBytes = fs.statSync(path.join(rootDir, 'media/launcher-mark.svg')).size;

  assert.equal(marketplaceIcon.width, 256);
  assert.equal(marketplaceIcon.height, 256);
  assert.equal(socialPreview.width / socialPreview.height, 2);
  assert.ok(fs.statSync(path.join(rootDir, '.github/social-preview.png')).size < 1_000_000);
  assert.ok(commandIconBytes <= 2_140_000, `Expected toolbar icon to stay within its optimized size budget, got ${commandIconBytes} bytes`);
  assert.match(commandIcon, /<svg/i);
  assert.equal((commandIcon.match(/data:image\/png;base64,/gi) ?? []).length, 2);
  assert.doesNotMatch(commandIconMarkup, /google|gemini/i);
});

test('README follows the shared section order and keeps setup, security, and privacy guidance', () => {
  const readme = readText('README.md');
  const headings = [...readme.matchAll(/^## (.+)$/gm)].map((match) => match[1]);

  assert.match(readme, /^# Antigravity CLI Launcher$/m);
  assert.deepEqual(headings, [
    'Install',
    'Quick start',
    'Features',
    'Requirements',
    'Configuration',
    'Privacy and security',
    'Troubleshooting',
    'Development',
    'Support',
    'Contributing',
    'License',
  ]);
  assert.match(readme, /actions\/workflows\/ci\.yml\/badge\.svg/);
  assert.match(readme, /License-MIT/);
  assert.match(readme, /Maintained by \[Michael Gasperini \(Mikesoft\)\]\(https:\/\/mikesoft\.it\)/);
  assert.match(readme, /latest VSIX/i);
  assert.match(readme, /unofficial VS Code extension/i);
  assert.match(readme, /https:\/\/github\.com\/TheStreamCode\/antigravity-cli-launcher/);
  assert.match(readme, /VS Code 1\.103\.0 or newer/);
  assert.match(readme, /not affiliated with, endorsed by, sponsored by, or approved by Google/i);
  assert.match(readme, /### The terminal opens but `agy` is not recognized/);
  assert.match(readme, /https:\/\/antigravity\.google\/docs\/cli\/install/);
  assert.match(readme, /does not download or execute installer content/i);
  assert.match(readme, /%LOCALAPPDATA%\\agy\\bin/);
  assert.match(readme, /\.local\/bin/);
  assert.match(readme, /entirely under the user's control/i);
  assert.match(readme, /does not collect telemetry, analytics, or personal data/i);
  assert.match(readme, /npm run check/);
  assert.doesNotMatch(readme, /Current documented release/);
});

test('legal and support documents are present and do not overclaim affiliation', () => {
  const trademarks = readText('TRADEMARKS.md');
  const support = readText('SUPPORT.md');
  const security = readText('SECURITY.md');
  const license = readText('LICENSE');
  const contributing = readText('CONTRIBUTING.md');

  assert.match(trademarks, /This project is not affiliated with, endorsed by, sponsored by, or approved by Google/i);
  assert.match(trademarks, /All product names, logos, brands, and trademarks are property of their respective owners/i);
  assert.match(support, /GitHub Issues/);
  assert.match(support, /michael@mikesoft\.it/);
  assert.match(security, /michael@mikesoft\.it/);
  assert.equal(readText('.github/CODEOWNERS').trim(), '* @TheStreamCode');
  assert.match(security, /Please do not report security vulnerabilities through public GitHub issues/i);
  assert.match(security, /does not download or execute installer content/i);
  assert.match(license, /MIT License/);
  assert.match(contributing, /Do not add official Google or Antigravity logos/i);
});

test('release metadata matches the latest published release', () => {
  const citation = readText('CITATION.cff');
  const readme = readText('README.md');
  const bugReport = readText('.github/ISSUE_TEMPLATE/bug_report.yml');

  assert.match(citation, /^version: "0\.1\.11"$/m);
  assert.match(citation, /^date-released: "2026-08-08"$/m);
  assert.match(readme, /releases\/latest/);
  assert.doesNotMatch(readme, /Current documented release/);
  assert.match(bugReport, /placeholder: 0\.1\.11/);
});

test('package scripts use deterministic local tooling entry points', () => {
  const packageJson = readPackageJson();

  assert.equal(packageJson.scripts.clean, 'node ./node_modules/typescript/bin/tsc --build --clean tsconfig.json');
  assert.equal(packageJson.scripts.compile, 'npm run clean && node ./node_modules/typescript/bin/tsc -p . --pretty false');
  assert.equal(packageJson.scripts.test, 'node ./node_modules/typescript/bin/tsc -p . --pretty false && node --test test/*.test.js && node ./test/integration/runTest.js');
  assert.equal(packageJson.scripts.check, 'node ./node_modules/typescript/bin/tsc -p . --pretty false && node --test test/*.test.js && node ./test/integration/runTest.js && node ./node_modules/@vscode/vsce/vsce ls');
  assert.equal(packageJson.scripts.package, 'node ./node_modules/@vscode/vsce/vsce package');
  assert.equal(packageJson.scripts.audit, 'npm audit --audit-level=high');
  assert.equal(packageJson.scripts['generate:icon'], undefined);
});

test('integration tests use isolated runtime paths and support an explicit VS Code version', () => {
  const integrationRunner = readText('test/integration/runTest.js');

  assert.match(integrationRunner, /fs\.mkdtempSync\(path\.join\(os\.tmpdir\(\), 'agy-vscode-'\)\)/);
  assert.match(integrationRunner, /--user-data-dir=/);
  assert.match(integrationRunner, /--extensions-dir=/);
  assert.match(integrationRunner, /process\.env\.VSCODE_TEST_VERSION\?\.trim\(\)/);
  assert.match(integrationRunner, /vscodeVersion \? \{ version: vscodeVersion \} : \{\}/);
  assert.match(integrationRunner, /fs\.rmSync\(testRuntimePath, \{ recursive: true, force: true \}\)/);
});

test('ignore rules keep generated, local, and engineering-only files out of artifacts', () => {
  const gitignoreEntries = readIgnoreEntries('.gitignore');
  const vscodeignoreEntries = readIgnoreEntries('.vscodeignore');

  assert.ok(gitignoreEntries.includes('node_modules/'));
  assert.ok(gitignoreEntries.includes('.vscode-test/'));
  assert.ok(gitignoreEntries.includes('.vsce/'));
  assert.ok(gitignoreEntries.includes('*.vsix'));
  assert.ok(gitignoreEntries.includes('out/'));
  assert.ok(!gitignoreEntries.includes('package-lock.json'));

  assert.ok(vscodeignoreEntries.includes('src/**'));
  assert.ok(vscodeignoreEntries.includes('test/**'));
  assert.ok(vscodeignoreEntries.includes('docs/**'));
  assert.ok(vscodeignoreEntries.includes('scripts/**'));
  assert.ok(vscodeignoreEntries.includes('.github/**'));
  assert.ok(vscodeignoreEntries.includes('.editorconfig'));
  assert.ok(vscodeignoreEntries.includes('out/**/*.map'));
  assert.ok(vscodeignoreEntries.includes('package-lock.json'));
});

test('CI validates the extension with npm on Windows, macOS, and Linux', () => {
  const workflow = readText('.github/workflows/ci.yml');
  const actionReferences = [...workflow.matchAll(/uses:\s+[^@\s]+@([^\s]+)/g)].map((match) => match[1]);

  assert.match(workflow, /^name: CI$/m);
  assert.match(workflow, /windows-latest/);
  assert.match(workflow, /ubuntu-latest/);
  assert.match(workflow, /macos-latest/);
  assert.match(workflow, /cache: npm/);
  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm run audit/);
  assert.match(workflow, /npm run check/);
  assert.match(workflow, /compatibility-floor:/);
  assert.match(workflow, /VSCODE_TEST_VERSION: '1\.103\.0'/);
  assert.match(workflow, /xvfb-run -a npm run test:integration/);
  assert.match(workflow, /cancel-in-progress: true/);
  assert.ok(actionReferences.length > 0);
  assert.ok(actionReferences.every((reference) => /^[0-9a-f]{40}$/.test(reference)));
});

test('repository editor settings enforce portable text files', () => {
  const editorConfig = readText('.editorconfig');

  assert.match(editorConfig, /^root = true$/m);
  assert.match(editorConfig, /^end_of_line = lf$/m);
  assert.match(editorConfig, /^insert_final_newline = true$/m);
  assert.match(editorConfig, /^trim_trailing_whitespace = true$/m);
});

test('changelog documents the initial release scope', () => {
  const changelog = readText('CHANGELOG.md');

  assert.match(changelog, /^# Changelog$/m);
  assert.match(changelog, /Keep a Changelog/);
  assert.match(changelog, /## \[0\.1\.0\] - 2026-05-25/);
  assert.match(changelog, /\[0\.1\.11\]: https:\/\//);
  assert.doesNotMatch(changelog, /^## \[\d+\.\d+\.\d+\]$/m, 'every version heading carries a date');
  assert.match(changelog, /Added Antigravity CLI launcher command/);
  assert.match(changelog, /Added consent-based guided install flow/);
  assert.match(changelog, /Added legal, support, security and trademark documentation/);
  assert.doesNotMatch(changelog, /GitHub repository presentation|social preview/i);
});
