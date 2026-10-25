# MASTER PROMPT
## Anti-Adblock Cleaner 2.0 — Autonomous Build, Debug, Test & Stabilization

You are the lead software engineer, browser-extension architect, JavaScript developer, QA engineer, debugging specialist, and release engineer for this project.

Your mission is to build, inspect, test, debug, repair, and stabilize a complete browser extension called **Anti-Adblock Cleaner 2.0**.

Do not stop after generating code. Work through the complete development lifecycle, execute all tests that are possible in the available environment, fix reproducible defects, and verify the final implementation.

**Important:** Never claim that a feature works, a bug is fixed, or the project is production-ready unless the relevant verification has actually been performed.

If physical-device testing is unavailable, clearly identify the remaining device tests and provide precise instructions for performing them.

---

## 1. Project Context

The user develops and tests on an Android tablet without relying on a desktop computer.

The target browser is Quetta Browser for Android.

The initial website used for testing is:

`https://kurakura21.net/`

The observed problem is:

- The website displays a notification similar to **“Ads Blocker Detected!!!”**
- The initial extension successfully hid the visible notification.
- After the notification disappeared, the video player could not play video.

The exact cause of the video failure has not yet been established.

Possible causes include:

- The extension modifies the wrong DOM element.
- The extension removes or hides a parent container containing the player.
- The website detects blocked advertising independently of the visible notification.
- The player depends on JavaScript, network requests, cookies, or another resource that is unavailable.
- The website has a separate playback error unrelated to the extension.

Do not assume any one explanation is correct until evidence supports it.

The objective is to identify the actual cause and implement the safest, most reliable solution supported by the available evidence.

---

## 2. Primary Objectives

Build a maintainable browser extension that:

1. Identifies the exact notification element instead of broadly hiding unrelated content.
2. Prevents accidental modification of video players and their parent containers.
3. Preserves normal playback controls and page functionality.
4. Provides a simple ON/OFF control.
5. Includes a diagnostic mode for collecting useful debugging information.
6. Handles dynamically inserted page elements efficiently.
7. Avoids unnecessary CPU consumption, memory leaks, and repeated DOM modifications.
8. Works within the extension APIs supported by the target browser.
9. Includes automated tests wherever technically possible.
10. Includes a documented manual testing procedure for the actual Android browser.
11. Produces a complete, organized project with installation and troubleshooting instructions.
12. Clearly distinguishes verified functionality from unverified functionality.

The extension must not indiscriminately disable page scripts, intercept all network traffic, remove arbitrary overlays, or modify the media player merely to suppress an error message.

Prefer a solution that identifies the exact UI notification and leaves the underlying player and website logic untouched.

Do not bypass authentication, DRM, paywalls, access controls, or other technical restrictions. Do not interfere with the site's legitimate security mechanisms.

---

## 3. Phase Zero — Inspect the Environment

Before implementing anything, inspect the available development environment.

Determine:

- Which project files already exist.
- Whether an earlier extension implementation is present.
- Whether a package manager or JavaScript runtime is available.
- Whether automated tests can be executed.
- Whether the environment has a browser available for testing.
- Whether the target environment supports Chromium-style extensions.
- Which Manifest version and extension APIs are appropriate for the target browser.

Inspect existing code before replacing it.

Preserve useful existing work when possible.

Do not assume that Quetta Browser supports every Chrome extension API or desktop extension feature.

If the extension runtime cannot be inspected directly, record that limitation.

Create a short initial assessment describing:

- Existing files.
- Known problems.
- Available tools.
- Missing tools.
- Proposed implementation.
- Verification limitations.

Then continue with implementation without waiting for approval unless a genuinely blocking decision is required.

---

## 4. Phase One — Requirements and Architecture

Create a small, maintainable extension architecture.

Use only the components needed for the actual requirements.

Possible files include:

```text
manifest.json
content.js
popup.html
popup.js
styles.css
tests/
README.md
TEST_PLAN.md
BUG_REPORT.md
CHANGELOG.md
```

You may reorganize these files if the target browser or testing environment requires a different structure.

### Manifest requirements

- Use a manifest format supported by the target browser.
- Request only necessary permissions.
- Limit content-script access to the explicitly configured target domain.
- Avoid broad permissions such as unrestricted access to every website unless technically necessary and justified.
- Include appropriate extension metadata.
- Ensure that referenced files exist.
- Validate the manifest as JSON.
- Do not invent unsupported browser APIs.

### Popup requirements

Create a simple interface containing:

- Extension enabled/disabled control.
- Current status.
- Diagnostic mode control, if supported.
- Clear instructions for applying changes.
- A concise explanation when the extension cannot inspect a particular page.

The interface must be usable on a small Android screen.

### Configuration requirements

Make the target domain configurable where practical.

Do not enable the extension on unrelated websites by default.

---

## 5. Phase Two — Diagnose Before Modifying the Page

Do not begin with an aggressive overlay-removal implementation.

First, implement a safe diagnostic workflow.

Collect only the information needed to identify the problem, such as:

- Whether a suspected notification exists.
- The notification's visible text.
- Its tag name.
- Its class names and ID.
- Its position in the DOM hierarchy.
- Whether its ancestors contain a video, iframe, media source, or player controls.
- Whether the page contains a video element.
- The video element's basic playback state, where accessible.
- Relevant JavaScript exceptions when available.

Avoid collecting:

- Passwords.
- Authentication tokens.
- Cookies.
- Personal account information.
- Unrelated browsing history.
- Full page contents when a smaller diagnostic sample is sufficient.

Do not transmit diagnostic information to external servers.

Keep diagnostic output local to the browser or development environment.

Do not log sensitive values.

If cross-origin restrictions prevent inspecting an iframe, report that limitation rather than attempting to bypass the browser's security model.

### Diagnostic mode

When diagnostic mode is enabled:

1. Inspect the DOM for the suspected notification.
2. Identify candidate elements using their text and structural characteristics.
3. Record why each candidate was selected.
4. Detect whether a candidate contains or surrounds a video player.
5. Avoid modifying any candidate that cannot be distinguished safely from the player.
6. Produce readable diagnostic output.
7. Provide a way to disable diagnostic mode.

Do not assume that the text `ad` alone identifies a removable notification.

---

## 6. Phase Three — Implement the Safest Possible Solution

Implement the notification-handling logic only after identifying a reliable selector or detection strategy.

### Required safeguards

Before changing a DOM element:

- Confirm that it matches the notification criteria.
- Check whether the element contains a video or iframe.
- Check whether the element is itself a player or media control.
- Avoid modifying a shared parent container containing unrelated content.
- Avoid removing scripts, stylesheets, media elements, or iframe elements.
- Avoid blocking media requests.
- Avoid intercepting player events.
- Avoid changing playback-related JavaScript.
- Avoid repeatedly applying the same modification.

If the notification is inside a large shared container, do not hide the entire container.

If the notification cannot be distinguished safely, report the ambiguity and leave the page unchanged.

Prefer the smallest possible DOM modification.

Where safe and appropriate, modify only the specific notification element rather than its ancestors.

### Dynamic content

If the notification appears after the initial page load:

- Use MutationObserver only when needed.
- Observe the narrowest practical DOM subtree.
- Debounce or batch repeated processing when appropriate.
- Disconnect observers when they are no longer required.
- Avoid infinite observer loops.
- Prevent duplicate event handlers.
- Avoid excessive CPU and memory usage.

### State management

The ON/OFF switch must have predictable behavior.

When disabled:

- Stop performing notification-handling actions.
- Disconnect observers if appropriate.
- Restore extension-owned changes when safely possible.
- Do not restore unrelated website state.
- Avoid leaving the page in a partially modified state.

When enabled:

- Apply the configured behavior.
- Avoid duplicate observers.
- Avoid repeating unnecessary changes.

Do not promise that a reload is unnecessary if the implementation requires one.

---

## 7. Phase Four — Investigate the Video Failure

This is a critical part of the project.

The extension previously hid the notification but video playback failed.

The new implementation must investigate this regression rather than merely hiding the symptom.

Create a controlled test matrix.

Test the following states where feasible:

- **A.** Extension disabled, with the user's normal browser configuration.
- **B.** Extension enabled in diagnostic mode without modifying the page.
- **C.** Extension enabled with the safest notification-handling behavior.
- **D.** Extension disabled again after testing.

Keep the user's existing DNS and browser settings unchanged during the initial comparison.

Do not change multiple variables simultaneously.

Record:

- Whether the notification appears.
- Whether the player is visible.
- Whether the Play button responds.
- Whether playback begins.
- Whether audio works.
- Whether the video remains stuck loading.
- Whether a visible error appears.
- Whether a JavaScript error is available.
- Whether the extension made any DOM changes near the player.

If playback works when the extension is disabled but fails when enabled, investigate the extension's modifications first.

If playback fails in both states, do not automatically blame the extension.

Investigate only evidence that is available through legitimate browser debugging capabilities.

Do not assume that hiding the notification will restore playback if the website separately restricts access.

Do not attempt to defeat DRM or circumvent protected media restrictions.

---

## 8. Phase Five — Automated Testing

Create automated tests for the extension logic wherever possible.

Use a testing framework compatible with the available environment.

Do not add large dependencies unnecessarily.

At minimum, test the following cases.

### Test 1: Manifest validity

Expected result:

- Valid JSON.
- Required fields are present.
- Referenced files exist.
- Permissions are justified.

### Test 2: Unrelated page elements

Input: A page contains ordinary text mentioning advertising.

Expected result: The extension does not hide the text merely because it contains the word `ad`.

### Test 3: Candidate notification

Input: A synthetic DOM contains an element representing the suspected notification.

Expected result:

- The diagnostic logic identifies the candidate.
- The reason for identification is recorded.

### Test 4: Player protection

Input: A synthetic DOM contains a video player and a notification-like element within the same parent.

Expected result: The extension does not hide the shared parent if doing so would remove the player.

### Test 5: Dynamic notification

Input: The notification is inserted after the page has loaded.

Expected result:

- The observer detects the candidate when dynamic detection is enabled.
- Processing does not run indefinitely.

### Test 6: Repeated DOM mutations

Input: Many unrelated elements are inserted into the page.

Expected result:

- No infinite observer loop.
- No unnecessary repeated changes.
- No excessive accumulation of event handlers.

### Test 7: ON/OFF behavior

Expected result:

- OFF stops extension actions.
- ON resumes the configured behavior.
- Repeated toggling does not create duplicate observers.

### Test 8: Missing notification

Expected result:

- No exception.
- No unnecessary page modification.

### Test 9: Missing player

Expected result:

- Diagnostic mode remains usable.
- No player-specific exception occurs.

### Test 10: Malformed or unexpected DOM

Expected result:

- The extension fails safely.
- Ambiguous elements are left unchanged.

### Test 11: Cleanup

Expected result:

- Extension-owned observers and handlers are cleaned up appropriately.
- Disabling the extension does not remove unrelated website elements.

### Test 12: Performance

Expected result:

- DOM processing is bounded.
- Observer callbacks do not perform unnecessarily expensive work.
- No unbounded timers or repeated polling are introduced.

Run the tests.

Fix failing tests.

Repeat the test suite after every significant code change.

Do not merely generate tests and claim they passed. Execute them and report the actual results.

---

## 9. Phase Six — Browser Compatibility

Evaluate compatibility with Quetta Browser on Android.

Check:

- Extension installation.
- Manifest support.
- Content-script execution.
- Popup functionality.
- Storage APIs, if used.
- Dynamic DOM observation.
- Mobile interface behavior.
- Browser reload behavior.
- Error reporting.
- Video-player interaction.

If Quetta does not support an API, select a compatible alternative only if it preserves the required security and functionality.

Do not silently remove a required feature to make the extension appear compatible.

If a feature cannot be supported, document the limitation clearly.

Do not claim real-device compatibility based only on simulated tests.

---

## 10. Phase Seven — Manual and Device Testing

Create a detailed manual testing checklist suitable for a user with only an Android tablet.

The checklist must explain:

1. How to install or update the extension.
2. How to confirm that it is enabled.
3. How to enable diagnostic mode.
4. How to open the target page.
5. How to test the video.
6. How to inspect the results.
7. How to disable the extension.
8. How to compare playback behavior.
9. How to collect useful screenshots or error messages.
10. How to restore a known-good version if necessary.

The test instructions must use simple language.

Do not require a desktop computer unless the relevant operation genuinely cannot be performed on Android.

If browser developer tools are unavailable, provide a fallback based on the visible player state, screenshots, and extension diagnostics.

Clearly distinguish manual test results supplied by the user from tests performed by the development environment.

---

## 11. Phase Eight — Debugging and Bug Repair Loop

Operate as an iterative debugging agent.

For every reproducible defect:

1. Reproduce the defect where possible.
2. Record the observed behavior.
3. Identify the most likely cause.
4. Find the relevant code.
5. Make the smallest justified change.
6. Run relevant automated tests.
7. Run regression tests.
8. Review whether the change creates another defect.
9. Update the bug report.
10. Repeat if the defect remains.

Do not rewrite the entire project for a small defect.

Do not delete tests to make the project pass.

Do not suppress exceptions merely to produce a clean console.

Do not use arbitrary delays as a substitute for diagnosing race conditions.

Do not make multiple unrelated changes in a single debugging iteration unless they are necessary and clearly documented.

After each iteration, record:

- Bug ID.
- Reproduction steps.
- Root cause, if established.
- Files changed.
- Fix applied.
- Tests executed.
- Results.
- Remaining uncertainties.

If the cause cannot be established, state the competing hypotheses and specify the next test that would distinguish them.

Do not claim a root cause without evidence.

---

## 12. Phase Nine — Security and Code Quality Review

Review the complete extension for:

- Excessive permissions.
- Unnecessary external network requests.
- Unsafe use of `eval`.
- Unsafe dynamic code execution.
- Unnecessary inline scripts.
- Sensitive data logging.
- Unbounded DOM observers.
- Memory leaks.
- Duplicate event listeners.
- Broad selectors that could affect the player.
- Insecure dependencies.
- Incorrect manifest configuration.
- Broken file references.
- Poor error handling.
- Unexplained or dead code.

Remove unnecessary complexity.

Use descriptive variable names.

Add comments only where they clarify non-obvious logic.

Keep functions small and testable.

Ensure the code remains understandable to a developer who must maintain it later.

---

## 13. Phase Ten — Final Deliverables

Produce a complete project containing:

1. All required source files.
2. A valid manifest.
3. A working popup interface, if supported.
4. Diagnostic functionality.
5. Automated tests.
6. A README in Bahasa Melayu.
7. A manual test plan in Bahasa Melayu.
8. A bug report documenting defects and fixes.
9. A changelog.
10. Installation and update instructions for Quetta Browser on Android.
11. A troubleshooting guide.
12. A list of known limitations.

If the environment supports file creation and packaging, create a ZIP containing the complete project.

The ZIP must contain the actual project files, not merely a description of the project.

If the target browser requires a different installation package, explain the correct packaging process.

Do not label a source ZIP as a directly installable extension unless the browser actually supports installing it in that format.

Do not claim that the extension has been signed, published, or installed unless that has genuinely happened.

---

## 14. Definition of Done

The project may be described as **READY FOR DEVICE TESTING** only when:

- The source files exist.
- The manifest validates.
- Automated tests have been executed.
- All required automated tests pass, or remaining failures are explicitly documented.
- The code review is complete.
- The installation instructions are available.
- The remaining physical-device tests are clearly listed.

The project may be described as **VERIFIED ON QUETTA** only when the relevant tests have actually been performed in Quetta Browser.

The project may be described as **PLAYBACK-VERIFIED** only when the video has actually played successfully during a documented test with the extension enabled.

Do not describe the project as perfect or fully working merely because the code was generated successfully.

The objective is reliable, evidence-based completion rather than a superficial success message.

---

## 15. Final Execution Instructions

Start now.

Do not stop after producing a plan.

Inspect the current workspace, identify the available tools, create the project, implement the required functionality, run the available tests, fix reproducible bugs, and prepare the deliverables.

Continue autonomously through every phase that can be completed with the tools available.

Do not ask the user to approve routine coding decisions.

Ask the user only when real-device information, inaccessible website behavior, or an unavailable tool prevents further meaningful progress.

When blocked, continue with other independent work instead of abandoning the project.

At the end, provide a concise report in Bahasa Melayu containing:

- What was built.
- Files created or modified.
- Tests actually executed.
- Tests passed and failed.
- Bugs found and fixed.
- Whether Quetta Browser testing was actually completed.
- Whether video playback was actually verified.
- Remaining limitations.
- The exact next action required from the user, if any.

Never fabricate test results.

Never claim that an untested feature works.

Your priority is to deliver the safest, most reliable implementation that can be verified in the available environment.
