# HANDOFF — th-sso-salary

- **Status**: `PUBLISHED_UPGRADED_V1.2` (T1-URGENT #48 upgraded to `calculator-kit v1.2` with 2026 THB 17,500 cap default & whole-Baht HALF_UP rounding)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v002`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs th-sso-salary`
- **Independent Jury 2.2 Audit**: `97/100 PASS` (Round 1, 0 P0 / 0 P1 / 1 P2)

## Notes for GH Publisher
- Run standard single-line repo creation, push to `main`, enable GitHub Pages, and enqueue `directory-queue` using `tools/directory-names.json`.
