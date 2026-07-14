# Security Policy

## Reporting a vulnerability

Report security issues privately to **security@qeet.in**. Do not open a public
GitHub issue for vulnerabilities. We aim to acknowledge reports within two business
days.

## Handling credentials in the browser

- This SDK runs in the **browser**. Authenticate with a short-lived Qeet ID Bearer
  JWT (`token`/`getToken`) scoped to the user — ideally `logs:read`.
- **Do not embed a long-lived tenant API key (`ql_…`) in browser code.** `apiKey`
  is supported only for trusted internal dashboards; it grants tenant-wide access.
- The live-tail WebSocket relies on the `access_token` query param and/or same-site
  session cookies; ensure your deployment does not log full URLs with tokens.

## Supported versions

Pre-1.0: the latest minor release receives security fixes. Pin a version and watch
releases.
