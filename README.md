# TH Net Salary & SSO Calc (`th-sso-salary`)

**Live App**: https://peterkuo.github.io/th-sso-salary/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Thailand monthly payroll calculator (`TH` region only). Computes monthly net take-home pay after **Social Security Fund (SSO 5%, capped at 875 THB/mo on 17.5k wage base)**, **Provident Fund (PVD 0%–15%)**, and **PND.1 (ภ.ง.ด.1) monthly withholding tax**.

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Calculations use 2025–2026 Thai statutory payroll constants (SSO Section 33, Revenue Department Section 40(1) 50% expenses capped at 100,000 THB, 60,000 THB personal allowance, and 0%–35% progressive PIT brackets).

## Features

- **Monthly Net Take-Home & Deduction Split**: Enter monthly gross salary (THB), select quick salary presets (`15k–120k`), PVD employee contribution rate (`0%–15%`), and extra annual tax allowances to see instant monthly net pay and visual deduction breakdown (SSO, PVD, PND.1).
- **PND.1 Progressive Bracket Chart**: Pure SVG ladder displaying Thailand's 0%–35% PIT tiers, current taxable income, and headroom to the next bracket.
- **SSO Wage Base Cap Toggle in Help (`?`)**: Defaults to the [2026 cap of ฿17,500 (฿875/month)](https://songkhla.prd.go.th/th/content/category/detail/id/33/iid/477946). Select the 2025 cap of ฿15,000 (฿750/month) for comparison. Saved choices are retained.
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Thai (`th`) and English (`en`) UI per `(A)`-class Thailand-specific configuration (`TH`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/th-sso-salary/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
