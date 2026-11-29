# 🧠 Moodle Solver AI

### One extension. Two ways to check.

Online AI suggestions when you're connected. Offline matching from your own converted notes when you're not. A compact interface with tiny ✓/× indicators, no giant panel.

**[🌸 Website](https://moodleai.store)** · **[📦 Get the extension](https://moodleai.store/#toolkit)** · **[📚 Convert notes](https://moodleai.store/#toolkit)** · **[👤 Dashboard](https://moodleai.store/dashboard.html)**

> 🧪 **Beta software.** This project is independent and is not affiliated with or endorsed by Moodle Pty Ltd. Responses can be incorrect; not every question type is supported. Using an answer assistant in a test or exam without permission may violate academic rules. Only install extensions on devices where you have permission.

## ✨ At a glance

| Feature | How it works |
|---|---|
| 🧠 **Online AI** | Ask for a suggestion on a supported question. Requires an internet connection and a signed-in account with enabled access. |
| 📚 **Offline notes** | Match supported questions against a converted `.msnotes` pack already imported into the extension. No online answer request is required. |
| ✅ **Tiny indicators** | Hover an answer choice for a small numbered ✓/× hint when a suggestion is available. |
| 👀 **Shift preview** | Hold Shift to show a compact answer/explanation box; release to hide. |
| 👤 **Private dashboard** | See cloud-recorded online AI usage for your signed-in account. Offline matches are local. |

**No answer is guaranteed.** If the extension doesn't have enough support or encounters an unsupported layout, it should abstain rather than claim certainty.

## 📦 Latest beta downloads

| Browser | Current version | Download |
|---|---|---|
| 🌐 Chrome | **0.9.12.14** | [Chrome ZIP](https://moodleai.store/downloads/moodlesolver-chrome-online-offline-v0.9.12.14.zip) |
| 🦊 Firefox | **0.9.12.14** | [Firefox ZIP](https://moodleai.store/downloads/moodlesolver-firefox-online-offline-v0.9.12.14.zip) |
| 🌊 Edge | Planned | Not available yet |

These are **testing packages**, not browser-store releases. **Offline import:** open the extension popup and click **📚 Add or manage offline notes**. Import the website-converted `.msnotes` file in the persistent library tab; the system file picker can no longer close the importer prematurely. **v0.9.12.14 fixes file import** in Chrome and Firefox. The confirmed online-check build v0.9.12.12 remains preserved in the earlier GitHub release. Chrome currently loads unpacked; Firefox currently requires temporary installation. Browser restart removes a temporary Firefox add-on.

## 🚀 Start in three steps

1. **📦 Download** the beta for your browser and follow the [installation instructions](https://moodleai.store/#install).
2. **👤 Sign in** with a verified account to use available online AI checks and view cloud usage.
3. **🧠 Check with Alt+Z** in Online mode—or **📚 convert your documents into `.msnotes`**, click **Add or manage offline notes** in the extension, import the pack in the full tab, then choose Offline mode or press **Alt+O**. Ordinary PDFs/Word files cannot be imported directly.

### ⌨️ Shortcuts

| Keys | Action |
|---|---|
| **Alt+Z** | Check a supported question |
| **Alt+O** | Switch between Online AI 🔴 and Offline notes 🟢 |
| **Hold Shift** | Show the small answer/explanation preview |

<details>
<summary><strong>🛡️ Offline mode and filtered networks</strong></summary>

<br>

Offline notes matching can run without sending an answer request to an online AI service **after** you have installed the extension and imported a supported notes pack. It does not disable network filtering, bypass FortiGuard, or override school device or installation policies. It is limited to what your notes actually support.

</details>

<details>
<summary><strong>💳 Planned subscriptions</strong></summary>

<br>

- **Current beta:** free, subject to access limits and service availability.
- **Founding member proposal:** €4.99/month, if launched, using a privately issued one-time invitation.
- **Standard proposal:** €7.99/month, if launched.
- **Payments are not live.** Website checkout is a demonstration, and no subscriptions are being sold today.

</details>

<details>
<summary><strong>🔐 Privacy and current limitations</strong></summary>

<br>

- The website's notes converter operates in your browser; `.msnotes` files are **not encrypted**.
- Offline checks against imported notes run locally.
- Online requests transmit question text to a connected service. Avoid sharing material you don't have permission to upload.
- Usage statistics are attached to the signed-in account; online checks may be subject to limits. Owner changes to account suspension, plan and quota are read on each fresh online API request: users should not need to reload the extension for the next new check. A previously cached result may remain visible until the tab is refreshed or the mode is switched.
- Some Moodle question layouts, image-heavy questions and unusual formats are not yet fully supported.

Read the [privacy and security page](https://moodleai.store/privacy.html) for more detail.

</details>

## 🔒 Release repository and private API

This public repository is for **browser extension releases, installation instructions and issue reports**. The live account, AI and usage API is maintained separately; **no API keys, server secrets or customer database belong here**. Browser extension code is public and must never be treated as an access control. Access, billing status and monthly limits are checked by the server.

Older experimental Worker files, if present in this repository's history, are **not the production account API**. Never deploy them as an active AI endpoint. Report a security concern privately to the maintainer rather than posting access tokens or personal information in a public issue.

## 🐛 Bug reports

Open a [GitHub issue](https://github.com/alexiscool127-boop/cncaS2/issues) with your **browser**, **extension version**, **question type**, **expected behavior**, and **what happened**. Please never include passwords, access tokens, private questions, or unredacted notes.

---

Made for the Moodle platform, independently. 🧡
