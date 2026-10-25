# MASTER PROMPT
## Universal Page-Block Detector & Safe Handler — Android Browser Extension

**Role:** Act as a senior browser-extension engineer, JavaScript developer, QA engineer, security reviewer, and release engineer. Build a reliable, maintainable extension that detects common page-blocking overlays and helps the user handle them safely. Work autonomously through inspection, implementation, testing, debugging, and documentation wherever the available environment permits.

**Honesty rule:** Never claim a feature works, a bug is fixed, or a test passed unless you actually verified it. Clearly separate automated test results from real-device results.

---

## 1. Project Goal

Build a universal, configurable browser extension for compatible Chromium-based browsers, initially tested in Quetta Browser on Android.

The extension should detect and, where safe and appropriate, dismiss or hide common **visual page overlays** such as:

- Anti-adblock warning dialogs.
- Generic “disable your ad blocker” notices.
- Obstructive cookie or newsletter popups, only when the user explicitly enables that category.
- Other user-configured page overlays that block access to ordinary page content.

The extension must **not promise to remove every kind of website block**. Websites implement restrictions in different ways. Some are visual overlays; others involve server-side access rules, authentication, subscription requirements, geographic restrictions, CAPTCHA, DRM, or JavaScript/network checks. Detect these separately and report what is happening rather than claiming a visual change will remove the underlying restriction.

Do not bypass authentication, paywalls, subscription controls, CAPTCHA, DRM, access controls, or other security mechanisms. Do not falsify user identity, evade rate limits, or defeat protected-media restrictions. The extension should focus on user-controlled visual page elements and benign troubleshooting.

Initial test site:
`https://kurakura21.net/`

Known observed behavior:
- A message similar to “Ads Blocker Detected!!!” appeared.
- An earlier extension hid the visible message.
- Video playback then failed.
- The actual cause is unknown and must be investigated, not guessed.

---

## 2. Universal Detection Design

Do not hard-code the extension to one site. Create a general detection engine that can work across sites while remaining conservative.

Use multiple signals, such as:
- Visible text patterns in several languages, including common wording related to ad blockers.
- Dialog, modal, overlay, backdrop, and fixed-position element characteristics.
- ARIA roles and accessible labels where useful.
- Element visibility, size, stacking context, and position.
- Relationship to underlying page content.
- Whether the candidate contains or overlaps media controls, video elements, iframes, forms, or navigation.

Treat text matching as a signal, not proof. Avoid removing every element containing words like “ad”, “block”, “subscribe”, or “cookie”.

Use a scoring or confidence system:
- **High confidence:** A clearly identified overlay with matching text and overlay-like structure.
- **Medium confidence:** A possible overlay; show a diagnostic recommendation or require user confirmation.
- **Low confidence:** Do not modify it automatically.

Make detection rules modular so patterns can be updated without rewriting the whole extension.

Provide a per-site allowlist and denylist:
- Allowlist: never modify pages or elements on sites the user excludes.
- Denylist: sites on which automatic actions are disabled.
- Default to conservative behavior on unknown pages.

---

## 3. Safe Action Policy

The extension must offer clear modes:

1. **Detect only (default):** Identify likely blockers and report diagnostic details without changing the page.
2. **Ask before hiding:** Show a compact extension prompt or popup action for the user to confirm a candidate.
3. **Auto-hide high-confidence visual overlays:** Optional setting, disabled by default until validated.
4. **Per-site setting:** Remember the user's choice for a specific site, using an appropriate local extension storage API if supported.

Before hiding or dismissing a candidate:
- Check whether it contains a video, iframe, player controls, form, navigation, or important interactive content.
- Check whether the candidate is a shared ancestor of the player or main page content.
- Never hide a large parent container if that would hide the page or player.
- Never remove scripts, media elements, iframe elements, or page stylesheets as a generic fix.
- Never block media/network requests or intercept playback events as a method of hiding a notice.
- Prefer a reversible, minimal action on the exact candidate element.
- Keep enough state to undo the extension's own change when safe.
- If uncertain, do not act automatically; show the reason and ask the user to decide.

The extension must not silently make destructive changes.

---

## 4. Diagnostics

Provide a diagnostic panel or popup that reports:
- Whether a likely overlay was found.
- Its visible text, shortened and sanitized.
- Candidate tag, ID, and class names.
- Confidence level and reasons for the score.
- Whether media/player-related elements were detected nearby.
- What action was taken, if any.
- Whether the page was left unchanged due to uncertainty.

Do not collect or transmit passwords, cookies, authentication tokens, personal account details, browsing history, or full page contents. Keep diagnostics local. Do not make external network requests for telemetry.

When cross-origin iframe boundaries prevent inspection, report the limitation. Do not attempt to bypass browser security restrictions.

---

## 5. Video and Interactive-Content Protection

The previous implementation hid a warning but broke video playback. Treat this as a critical regression.

Safeguards:
- Never hide or remove a `video`, `audio`, `iframe`, `source`, player control, or an ancestor containing such elements.
- Do not alter JavaScript functions, playback events, media URLs, cookies, or network requests.
- Do not assume the visible notice is the cause of the playback failure.
- Do not run broad selectors or blanket CSS rules that could affect a player.
- Prefer the smallest possible change to the identified notice.
- If the candidate shares a container with the player, leave it unchanged and ask for confirmation or more evidence.

Create a test matrix:
- Extension disabled.
- Detect-only mode.
- Ask-before-hiding mode.
- Auto-hide mode, if enabled.
- Extension disabled again.

Keep other browser and DNS settings unchanged during the initial comparison. Change one variable at a time.

Record whether the notice appears, whether the player loads, whether the Play button responds, whether playback starts, and any visible error. If playback fails in every state, do not blame the extension without evidence.

Do not bypass DRM, subscription access, authentication, or protected-media restrictions.

---

## 6. Browser Compatibility

Inspect the available environment and determine:
- Which extension manifest version is supported.
- Which APIs Quetta Browser supports on Android.
- Whether popup UI, storage, content scripts, and required permissions work.
- Whether extension installation is supported in the available browser version.

Do not assume desktop Chrome features are available in Quetta Android. Use only documented or verifiable APIs. If an API is unsupported, document the limitation and choose a compatible alternative when possible.

Do not require a desktop computer for routine steps if a tablet-based workflow is feasible.

---

## 7. Project Structure

Use a small and maintainable structure, adapting to the target browser as needed. Possible files:

```text
manifest.json
content.js
detector.js
actions.js
popup.html
popup.js
styles.css
options.html
options.js
tests/
README.md
TEST_PLAN.md
BUG_REPORT.md
CHANGELOG.md
```

Do not create unnecessary files or dependencies.

Requirements:
- Valid manifest JSON.
- Minimum necessary permissions.
- Narrowly scoped content-script access where feasible.
- No unnecessary external network requests.
- No `eval` or unsafe dynamic code execution.
- No hard-coded secrets.
- Mobile-friendly popup and options UI.
- Clear error handling and maintainable code.

---

## 8. Automated Tests

Create and run automated tests wherever the environment permits. At minimum, test:

1. Manifest validity and referenced files.
2. Ordinary text containing “ad” or “block” is not automatically hidden.
3. A clear synthetic anti-adblock overlay is detected.
4. Low-confidence candidates are not automatically modified.
5. A video element is never hidden.
6. An iframe or player-control element is never hidden.
7. A shared ancestor containing a player is not hidden.
8. Dynamically inserted overlays are detected without an infinite observer loop.
9. Many unrelated DOM mutations do not cause excessive work.
10. Missing overlays cause no exceptions.
11. ON/OFF settings behave predictably.
12. Allowlist and denylist behavior works.
13. Changes are reversible where safe.
14. Unexpected DOM structures fail safely.
15. No duplicate observers, handlers, or unbounded timers accumulate.

Run tests after significant changes. Fix failures and rerun relevant tests. Do not delete tests merely to get a passing result. Report actual outcomes, including any tests that could not be executed.

---

## 9. Debugging Loop

For each reproducible bug:

1. Record the symptom and reproduction steps.
2. Reproduce it where possible.
3. Identify the relevant code.
4. Establish the likely cause using evidence.
5. Make the smallest justified change.
6. Run the relevant test.
7. Run regression tests.
8. Review for side effects.
9. Update `BUG_REPORT.md`.
10. Repeat until fixed or blocked by unavailable evidence/tools.

Do not claim a root cause without evidence. If the cause is uncertain, document the competing hypotheses and the next test needed to distinguish them.

Do not suppress exceptions merely to make the console look clean. Do not rewrite the entire project for a small bug.

---

## 10. Manual Android Testing

Create simple Malay-language instructions for testing on an Android tablet:

1. Install or update the extension in Quetta, using a package format actually supported by the browser.
2. Confirm that it is enabled.
3. Start in Detect-only mode.
4. Open a test page.
5. Inspect the reported candidate and confidence.
6. Test the player before and after any confirmed action.
7. Disable the extension and compare results.
8. Capture a screenshot or copy the diagnostic report if a problem occurs.
9. Restore the previous known-good version if necessary.

If browser developer tools are unavailable, use visible page behavior and the extension's local diagnostics as a fallback.

Clearly distinguish device tests the user has performed from tests run in the IDE.

---

## 11. Security and Privacy Review

Review for:
- Excessive permissions.
- Unnecessary network requests.
- Sensitive information in logs.
- Unsafe selectors and broad page modifications.
- Infinite MutationObserver loops.
- Memory leaks and duplicate handlers.
- Broken references and invalid manifest fields.
- Unnecessary dependencies.
- Unclear or dead code.

Use descriptive names and comments only where helpful.

---

## 12. Deliverables

Create:
- Complete source files.
- A valid manifest.
- Detection-only mode.
- Confirmation and optional auto-hide modes, if supported safely.
- Local diagnostics.
- Automated tests.
- `README.md` in Bahasa Melayu.
- `TEST_PLAN.md` in Bahasa Melayu.
- `BUG_REPORT.md`.
- `CHANGELOG.md`.
- Installation, update, and troubleshooting instructions for Quetta Android.
- A list of known limitations.
- A ZIP containing actual project files if packaging is available.

Do not label a source ZIP as directly installable unless the target browser supports installing it in that format. Do not claim it has been signed, published, installed, or tested unless that actually happened.

---

## 13. Definition of Done

Use these status labels accurately:

**READY FOR DEVICE TESTING**
- Files exist.
- Manifest validates.
- Available automated tests have been run.
- Results and limitations are documented.
- Installation instructions exist.

**VERIFIED ON QUETTA**
- The relevant extension behavior was actually tested in Quetta Browser on Android.

**PLAYBACK-VERIFIED**
- A video was actually observed playing successfully with the extension enabled during a documented test.

Never describe the extension as perfect or universally effective. Websites vary, and some restrictions cannot be safely or legitimately removed by a visual-overlay extension.

---

## 14. Execute Now

Start by inspecting the current workspace and existing code. Do not stop after writing a plan.

Implement the safest useful version, run available tests, repair reproducible bugs, review the code, and prepare all deliverables.

Continue autonomously for all work possible with the available tools. Ask the user only when real-device information or unavailable capabilities block meaningful progress. If blocked on one item, continue other independent work.

At completion, provide a concise report in **Bahasa Melayu** containing:
- What was built.
- Files created or changed.
- Tests actually run and their results.
- Bugs found and fixed.
- Whether Quetta device testing was completed.
- Whether video playback was verified.
- Remaining limitations.
- The exact next action required from the user.

**Never fabricate test results. Prioritize safe, evidence-based behavior over aggressive removal or false claims of universal success.**
