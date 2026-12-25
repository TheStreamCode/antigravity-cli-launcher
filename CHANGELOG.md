# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.11] - 2026-08-08

### Changed

- Clarified the README with a concise product overview, quick-start and download paths, and trust-focused highlights

## [0.1.10] - 2026-08-08

### Security

- Refreshed locked transitive development dependencies to resolve high-severity advisories in `fast-uri`, `js-yaml` and `undici`. The published extension continues to ship without runtime dependencies.

## [0.1.9] - 2026-08-01

### Fixed

- Launch listeners are now released as soon as a launch finishes or its terminal is closed, instead of staying registered for the lifetime of the window. Repeated launches no longer accumulate terminal shell-integration and shell-execution subscriptions.

## [0.1.8] - 2026-08-01

### Fixed

- Improved the reliability of VS Code integration tests on macOS by isolating test user data and extensions in short-lived temporary directories.

## [0.1.7] - 2026-08-01

### Changed

- Bounded terminal shell-output capture to prevent long-running Antigravity sessions from growing extension memory without limit.
- Losslessly reduced the toolbar SVG size while preserving pixel-identical rendering and leaving the Marketplace icon unchanged.
- Replaced legacy issue templates with validated GitHub issue forms and expanded contribution and pull-request guidance.

### Security

- Resolved the high-severity `brace-expansion` development dependency advisory.
- Added private vulnerability reporting guidance and a dependency-audit command.

## [0.1.6] - 2026-07-13

### Changed

- Replaced guided installation with a link to the authoritative Google Antigravity CLI installation guide.
- Removed obsolete automatic-install settings and documented user-directed installation.

### Security

- Removed all installer downloads, remote script execution, temporary installer generation, PATH updates, shell profile edits and automatic launch-command rewrites.

## [0.1.5] - 2026-07-13

### Changed

- Clarified trademark notices, third-party terms references and product metadata

## [0.1.4] - 2026-07-10

### Changed

- Upgraded TypeScript from `^6.0.0` to `^7.0.0` (resolved 7.0.2). No source or configuration changes were required.
- Raised the minimum required VS Code version to `^1.103.0` and aligned `@types/vscode` to match, so `vsce` validation passes against the declared engine floor.

### Security

- Resolved npm audit vulnerabilities in transitive dependencies (`form-data`, `js-yaml`, `tmp`, `undici`) via `npm audit fix`.

## [0.1.3] - 2026-06-19

### Changed

- Raised the minimum required VS Code version to `^1.93.0`, the actual floor for the terminal shell integration APIs the launcher uses. Earlier manifests declared `^1.86.0`, where those APIs are unavailable.

## [0.1.2] - 2026-06-12

### Changed

- Unified the `LICENSE` copyright holder to **Michael Gasperini (Mikesoft)**. No functional changes.

## [0.1.1] - 2026-06-12

### Changed

- Improved Marketplace discoverability with the **AI** and **Chat** categories, a more descriptive title and summary, and reordered keywords.
- Added Marketplace, Open VSX, CI and GitHub Sponsors badges, a `sponsor` link and a pointer to **Super CLI** (the all-in-one launcher) to the README. No functional changes.

## [0.1.0] - 2026-05-25

### Added

- Added Antigravity CLI launcher command for opening Antigravity CLI in a side terminal from the editor toolbar.
- Added consent-based guided install flow that uses the official Google installer only after explicit confirmation.
- Added Windows, macOS and Linux PATH handling for the guided install flow.
- Added absolute installed path fallback so the launcher can work before VS Code reloads updated PATH values.
- Added configurable command, terminal name, guided install and absolute path preferences.
- Added Workspace Trust gating and machine-scoped launch command configuration to avoid workspace-controlled command execution.
- Added unit tests, VS Code integration smoke tests, metadata checks, package inspection and CI coverage.
- Added legal, support, security and trademark documentation for a public repository.

[Unreleased]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.11...HEAD
[0.1.11]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.10...v0.1.11
[0.1.10]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.9...v0.1.10
[0.1.9]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.8...v0.1.9
[0.1.8]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.7...v0.1.8
[0.1.7]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.6...v0.1.7
[0.1.6]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.3...v0.1.6
[0.1.3]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/TheStreamCode/antigravity-cli-launcher/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/TheStreamCode/antigravity-cli-launcher/releases/tag/v0.1.0
