# How the checks work

This page explains what Preflight does with your code, how each check is tested, and where the approach stops working.

## What happens during a scan

1. Preflight lists the files in the folder you point it at. It skips dependencies, version control data and build output (`node_modules`, `.git`, `dist` and similar), binary files, files over 1 MB, and symbolic links.
2. Each check reads those files and returns its findings: what is wrong, the file and line where there is one, and a fix.
3. Findings are turned into a score out of 100. The weights are in [rules.md](rules.md#scoring).

A scan makes no network calls and runs none of your code. Preflight has no runtime dependencies, so there is no third-party code to trust beyond Node.js itself. (`npx` does contact the npm registry to download Preflight before the scan starts.)

When a secret is found, the report says what kind of key it is and where it is. It never prints the key.

## How a check is tested

Every check comes with two small example projects in [`tests/fixtures`](../tests/fixtures):

- `bad/` contains the mistake. The check must report it, with an explanation and a fix.
- `good/` is a similar project done correctly. The check must report nothing.

The test suite applies this to every check automatically, so a check that is missing either one fails. CI runs the suite on Node.js 20, 22 and 24 for every change. Checks with known edge cases also have their own file in [`tests/rules`](../tests/rules).

## Security checks and the weaknesses they map to

[CWE](https://cwe.mitre.org/) is the public catalogue of software weakness types. The mapping below is ours: it names the closest entry for each check.

| Check | Closest CWE |
|---|---|
| `secret-in-client`, `next-public-secret`, `vite-env-secret-prefix` | [CWE-200](https://cwe.mitre.org/data/definitions/200.html): exposure of sensitive information |
| `env-file-committed` | [CWE-538](https://cwe.mitre.org/data/definitions/538.html): sensitive information in an externally accessible file |
| `supabase-rls-disabled`, `firebase-rules-open` | [CWE-862](https://cwe.mitre.org/data/definitions/862.html): missing authorization |
| `stripe-webhook-unverified` | [CWE-345](https://cwe.mitre.org/data/definitions/345.html): insufficient verification of data authenticity |
| `cors-wildcard` | [CWE-942](https://cwe.mitre.org/data/definitions/942.html): permissive cross-domain policy |
| `open-redirect` | [CWE-601](https://cwe.mitre.org/data/definitions/601.html): open redirect |
| `jwt-secret-weak` | [CWE-321](https://cwe.mitre.org/data/definitions/321.html): hard-coded cryptographic key |
| `console-log-secrets` | [CWE-532](https://cwe.mitre.org/data/definitions/532.html): sensitive information in a log file |
| `debug-mode-production` | [CWE-489](https://cwe.mitre.org/data/definitions/489.html): active debug code |
| `sql-string-concat` | [CWE-89](https://cwe.mitre.org/data/definitions/89.html): SQL injection |
| `no-rate-limit-auth-route` | [CWE-307](https://cwe.mitre.org/data/definitions/307.html): no limit on authentication attempts |

## Limits

Preflight matches patterns in source files. That keeps it fast and private, and it means:

- **It misses things.** It doesn't follow data between files, run your app or look at your live database. Row-level security turned off in a dashboard, for example, is invisible to it.
- **It can be wrong.** Unusual but correct code can match a pattern.
- **It covers common mistakes only.** Business logic, access rules specific to your app and vulnerable dependencies are out of scope.

A clean report means none of these checks fired. It does not mean an app is secure, and it is no replacement for a review by someone qualified when real people's data or money is involved.

## Reporting a wrong result

If a check flags correct code, [open a false positive report](https://github.com/erdellll/preflight/issues/new?template=false-positive.yml) with the smallest snippet that triggers it. Those are fixed first, and the snippet becomes a test so the mistake can't return.

To silence a finding in the meantime, see [Silencing a finding](rules.md#silencing-a-finding).
