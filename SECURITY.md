# Security policy

The public Kingsmen application is static, with no Python service or account backend. The Personal Atlas journal uses browser-local encryption. Its passphrase and site data are both needed to reopen it. Weekly drafts, lesson exercises and bookmarks use unencrypted localStorage. Avoid confidential content on shared devices. Do not clear site data as a recovery step. Never commit private messages, raw transcripts, personal records, credentials or databases. The private Living Word edition is outside this repository and must not be deployed as part of the public build. Report security issues privately to the repository owner; do not disclose sensitive details in issues. Include a redacted reproduction and affected commit.

The separate Leadership Companion uses a server API. Wait for confirmed sign-out before handing over a shared device. The local lock does not revoke a server session. Keep service credentials and contact data outside the static site. Report access problems privately with redacted details.

## Release checks

Review the generated worker asset list and run `npm run test:assets` after building. Use isolated profiles for upgrade, rollback and shared-device tests. A simulated session and a 405 response cannot establish live account permissions. See the [release runbook](dev_notes/DEVELOPMENT_GUIDE.md).
