# Security Policy

## Reporting a vulnerability

Report security issues privately to **security@qeet.in**. Do not open a public
GitHub issue for vulnerabilities. We aim to acknowledge reports within two business
days.

## Handling credentials in the browser

- The query API authenticates with `X-Qeet-Api-Key`. Supply a **narrowly-scoped**
  (`logs:read`) tenant key via `apiKey`, treat it as a secret, and rotate it. A
  Qeet ID Bearer JWT (`token`/`getToken`) is accepted as a fallback.
- An API key grants whatever scopes it carries — **never ship a broadly-scoped or
  admin key to the browser.** Prefer a dedicated read-only key.
- The live-tail WebSocket carries the credential in the URL (`api_key`, or
  `access_token` for a Bearer token), because the browser can't set WS request
  headers; ensure your deployment does not log full URLs.

## Supported versions

Pre-1.0: the latest minor release receives security fixes. Pin a version and watch
releases.
