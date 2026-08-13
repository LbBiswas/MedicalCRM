# Security Policy

## Supported Versions

Security support applies to the currently approved production release and active release candidates.

| Version                    | Supported    |
| -------------------------- | ------------ |
| Current production release | Yes          |
| Active release candidate   | Yes          |
| Older releases             | Case by case |

## Reporting Vulnerabilities

Report suspected vulnerabilities through the approved private security reporting channel for this repository.

Repository maintainers must replace `<SECURITY_CONTACT_PLACEHOLDER>` with the approved organization security contact before public release.

Do not open public issues for vulnerabilities involving authentication, authorization, tenant isolation, protected medical data, secrets, dependency compromise, or infrastructure exposure.

## Responsible Disclosure

When reporting a vulnerability, include:

- Affected component or workflow
- Reproduction steps
- Potential impact
- Relevant logs or request identifiers
- Suggested remediation when available

Do not include secrets, patient data, protected health information, or credentials in the report.

## Response Timeline

Target response expectations:

- Initial acknowledgement: within 2 business days
- Triage and severity classification: within 5 business days
- Remediation plan for confirmed critical issues: within 7 business days
- Status updates: at least weekly until resolution

Actual timelines may vary based on severity, exploitability, and release risk.

## Security Best Practices

- Never commit secrets.
- Never disable authentication, tenant validation, permission checks, audit logging, validation, or rate limiting without approval.
- Use Prisma for persistence.
- Do not use raw SQL unless explicitly approved.
- Validate every request with Zod.
- Keep dependencies current through reviewed dependency updates.
- Run `npm run verify` in `/backend` before opening a pull request.
- Report suspected security regressions through the private security reporting channel.
