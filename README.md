<div align="center">

# Preflight

**Find the security mistakes that ship with fast-built apps, before your users do.**

[![CI](https://github.com/erdellll/preflight/actions/workflows/ci.yml/badge.svg)](https://github.com/erdellll/preflight/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/vibe-preflight)](https://www.npmjs.com/package/vibe-preflight)
[![Node 20+](https://img.shields.io/badge/node-%E2%89%A520-blue.svg)](package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**English** · [Español](docs/README.es.md) · [Português (BR)](docs/README.pt-BR.md) · [Français](docs/README.fr.md) · [Deutsch](docs/README.de.md) · [Türkçe](docs/README.tr.md) · [Bahasa Indonesia](docs/README.id.md) · [हिन्दी](docs/README.hi.md) · [简体中文](docs/README.zh-CN.md) · [日本語](docs/README.ja.md) · [한국어](docs/README.ko.md) · [Русский](docs/README.ru.md)

</div>

Preflight is a free, open source command-line scanner for web apps. It looks for leaked keys, open databases, unverified payments and missing launch basics, and gives a fix for every finding.

```bash
npx vibe-preflight
```

It needs Node.js 20 or later and no account. The scan runs on your machine and your code never leaves it.

![Excerpt from a scan of the demo app: score 0 out of 100, grade F, with 6 critical findings, 4 warnings and 4 info items from 23 checks. Each finding shows a file and a fix.](docs/assets/report-card.png)

<div align="center"><sub>Excerpt from a scan of the bundled demo app, which is broken on purpose. Run it yourself with <code>npx vibe-preflight --demo</code>.</sub></div>

## Why it exists

AI tools let people with no security background build and launch an app in a weekend. The mistakes that expose their users are well known and usually quick to fix, but nobody tells them before launch.

- **Open databases.** A March 2025 scan of 1,645 projects showcased by the app builder Lovable found [170 with inadequate Supabase row-level security](https://mattpalmer.io/posts/2025/05/statement-on-CVE-2025-48757/). (Lovable disputes the resulting CVE, saying customers are responsible for protecting their app's data.)
- **Open storage rules.** In 2024, researchers estimated that misconfigured Firebase sites had exposed [about 125 million user records](https://env.fail/posts/firewreck-1/).
- **Leaked keys.** GitGuardian counted [28.65 million new hardcoded secrets](https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/) in public GitHub commits in 2025.

Professional teams have security reviews and paid scanners. Preflight is for everyone else: one command, plain-English explanations, no cost.

## What it checks

23 checks today, in three groups. See [all checks](docs/rules.md).

| Group | Examples | What can go wrong |
|---|---|---|
| **Security** | Secret keys in client code, Supabase tables without row-level security, open Firebase rules, Stripe webhooks without signature checks, SQL built from request data | Strangers read or change user data, spend your money or fake a payment |
| **Reliability** | No rate limit on login routes, `localhost` URLs in production config, no error monitoring, no lockfile | Password guessing, broken releases, crashes nobody hears about |
| **Launch basics** | No privacy policy or terms, missing page title and share image, no 404 page | Rejected app reviews, legal trouble, broken link previews |

## Why you can trust a finding

- **Every check is tested both ways.** It must flag a broken example project and stay silent on a correct one, or it can't be merged.
- **Nothing is hidden.** Each check is one short, readable file in [`src/rules`](src/rules), with no runtime dependencies.
- **Your secrets stay secret.** Reports say which kind of key was found and where, never the key itself.

[How the checks work](docs/how-checks-work.md) covers the method, the matching CWE weakness types and the known limits.

### What it can't do

Preflight matches patterns in source files. It doesn't run your app or look at your live database, so it will miss things, and a clean report is not proof that an app is secure. It is a seatbelt, not a security audit.

## Usage

```bash
npx vibe-preflight [path]              # scan a folder (default: current folder)
npx vibe-preflight --html              # also write a shareable preflight-report.html
npx vibe-preflight --json              # machine-readable output (docs/json.md)
npx vibe-preflight --ignore a,b        # skip checks by id
npx vibe-preflight --fail-on warning   # exit code policy: critical (default) | warning | never
```

Set `NO_COLOR=1` to turn off coloured output.

**Silence a finding** with `// preflight-ignore <check-id>` on the line it points at, or the line above. For a finding about a whole file, put the comment in the file's first five lines. To skip a check across the project, use `--ignore <check-id>`.

### In CI

```yaml
- run: npx vibe-preflight --fail-on critical
```

The command exits with code 1 when a finding reaches the `--fail-on` level, so a leaked key blocks the merge. [docs/ci.md](docs/ci.md) has full examples for GitHub Actions, GitLab, CircleCI and Bitbucket.

### In Claude Code

Preflight is also a Claude Code plugin. Its `/preflight` command runs the scan, explains the results and offers to fix critical issues one at a time, asking before every change.

```text
/plugin marketplace add erdellll/preflight
/plugin install preflight@preflight
```

## Contributing

A new check is one small file and two example folders, with no build step and nothing to install. [CONTRIBUTING.md](CONTRIBUTING.md) walks through it, and issues labelled [`good first issue`](https://github.com/erdellll/preflight/issues?q=is%3Aopen+label%3A%22good+first+issue%22) are written for people making their first open source contribution.

The most useful thing you can report is a [false positive](https://github.com/erdellll/preflight/issues/new?template=false-positive.yml): correct code that Preflight flagged. To report a vulnerability in Preflight itself, see [SECURITY.md](SECURITY.md).

Most of the checks and all of the translations were written by contributors. Thank you.

<a href="https://github.com/erdellll/preflight/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=erdellll/preflight" alt="Preflight contributors" />
</a>

## FAQ

**Does Preflight send my code anywhere?**
No. The scan makes no network calls and collects no telemetry. `npx` contacts the npm registry once, to download Preflight.

**Does 100/100 mean my app is secure?**
No. It means none of these checks found a problem. See [What it can't do](#what-it-cant-do).

**Which stacks does it understand?**
It can scan any project. The checks know most about Next.js, Vite, Expo, Supabase, Firebase, Stripe, Express and plain HTML.

**Why wasn't a symlinked file checked?**
Symbolic links are skipped on purpose: following them can loop forever or read files outside your project. A `.env` that links to a file elsewhere is therefore not reported.

## License

[MIT](LICENSE). Free for any use.
