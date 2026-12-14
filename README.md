# Anti-Adblock Cleaner 2.0 (Universal Edition)

<p align="center">
  <img src="icons/icon128.png" alt="Anti-Adblock Cleaner Logo" width="96" height="96" />
</p>

<p align="center">
  <strong>Universal Surgical Anti-Adblock Cleaner, Smart Ad Shield (Brave-Grade Shield) & Error 232001 Bypass for Android Tablets & PC</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.4.0-blue.svg?style=flat-square" alt="Version 2.4.0" />
  <img src="https://img.shields.io/badge/Manifest-V3-success.svg?style=flat-square" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Tests-15%2F15%20Passing-brightgreen.svg?style=flat-square" alt="Tests 15/15 Passing" />
  <img src="https://img.shields.io/badge/Platform-Quetta%20Browser%20%7C%20Brave%20%7C%20Chrome%20%7C%20Edge-orange.svg?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/License-MIT-purple.svg?style=flat-square" alt="License MIT" />
</p>

---

## 📑 Table of Contents

- [Introduction](#-introduction)
- [Key Features](#-key-features)
- [Performance Comparison](#-performance-comparison)
- [Universal Detection & Player Protection](#-universal-detection--player-protection)
- [Project Structure](#-project-structure)
- [Installation Guide for Tablet (Quetta Browser)](#-installation-guide-for-tablet-quetta-browser)
- [Installation Guide for PC (Brave / Chrome / Edge)](#-installation-guide-for-pc-brave--chrome--edge)
- [Automated Test Suite (15 Tests)](#-automated-test-suite-15-tests)
- [Troubleshooting (Error 232001)](#-troubleshooting-error-232001)
- [Changelog](#-changelog)
- [License & Copyright](#-license--copyright)

---

## 📖 Introduction

**Anti-Adblock Cleaner 2.0** is a **Manifest V3** browser extension designed as a universal solution to eliminate stubborn anti-adblock warnings, aggressive popup redirects, and video playback restrictions without breaking **video player integrity**.

On Android browsers such as **Quetta Browser** (especially in **Private Space** mode), as well as standard desktop browsers, web streaming and embedded media are frequently disrupted by two major issues:
1. **Player Error `232001` (*This video file cannot be played*):** Occurs when browser sandboxing blocks third-party HLS media streams (*cross-origin iframe subresource isolation*).
2. **Ad Floods & Popups / Popunders:** Clicking the *Play* button triggers dozens of aggressive ad tabs and invisible overlay click-traps (*clickjacking layers*).

This extension resolves both issues automatically — delivering a **clean, smooth, and ad-free viewing experience comparable to Brave Browser on PC**.

---

## 🌟 Key Features

### 🛡️ 1. Smart Ad & Popup Shield (Brave-Grade Shield)
* **`window.open` Interception:** Blocks scripts from forcefully opening ad tabs or popunders while interacting with video areas or page controls.
* **Invisible Click Protection (`Clickjacking Prevention`):** Filters automated redirects (`HTMLAnchorElement.prototype.click`) that attempt to send users to unwanted external pages or ad networks.
* **Cosmetic Hiding:** Removes intrusive overlay ad banners around video players without disturbing the player's DOM structure.

### ⚡ 2. Error 232001 Bypass (Smart Direct Player Toolbar)
* Across video streaming pages with restricted embedded players, AAC injects a smart control bar above the player:  
  **`⚡ Direct Play (Bypass 232001)`**
* Loads the video stream in a first-party context, achieving a 100% bypass of strict iframe sandboxing restrictions.

### 🔄 3. In-Player Automatic Error Recovery Card
* If an embedded JW Player or HTML5 player encounters a browser-blocking error (Error 232001), the black error box is instantly replaced with an interactive recovery card:  
  **`▶️ Play Video in Clean Mode`**

### ⬅️ 4. Floating Glassmorphic Navigation
* When playing a video in direct clean stream view, a modern floating **`⬅️ Back to Original Page`** button appears in the top-left corner so you can return to the previous gallery or page in a single click.

### 🎯 5. Universal Surgical Anti-Adblock Detection
* Universally identifies common anti-adblock modals, bait scripts, and fixed full-screen overlays (such as *CHP Ads Block Detector* and *Adblock Bait* overlays) by analyzing modal signatures, z-index overlay structures, and detector patterns.
* Preserves legitimate articles, normal text, and core page content without false positives.

### 🔒 6. 100% Local Privacy & Full CSP Compliance
* Never uses `unsafe-inline` scripts that violate Content Security Policy (CSP) rules.
* Injects cleanly into the main window context via `web_accessible_resources` (`injected.js`).
* Zero tracking, zero external telemetry, and zero third-party proxy servers.

---

## 📊 Performance Comparison

| Feature / Scenario | Standard Browser (Chrome/Edge) | Quetta Browser (Without AAC) | Quetta + AAC 2.0 (v2.4.0) | Brave Browser (PC) |
| :--- | :---: | :---: | :---: | :---: |
| **Anti-Adblock Notice Neutralization** | ❌ Blocked | ❌ Blocked | ✅ **100% Clean** | ✅ Clean |
| **Popup Blocking on Play Click** | ❌ Opens Popups | ❌ Opens Popups | ✅ **Brave-Grade Shield** | ✅ Blocked |
| **Video Player Stability (Error-Free)** | ⚠️ Sometimes Broken | ❌ Error 232001 | ✅ **Smooth & Normal** | ✅ Normal |
| **Iframe Sandboxing Bypass (Private Space)** | ❌ None | ❌ Fails | ✅ **Smart 232001 Toolbar** | ✅ Unaffected |
| **CPU / Battery Resource Usage** | High (Heavy Ads) | High | ⚡ **Ultra Low (~5ms)** | Low |

---

## 🌐 Universal Detection & Player Protection

Anti-Adblock Cleaner 2.0 uses universal pattern matching and DOM-level protection across common anti-adblock frameworks and embedded video players:

| Detected Blocking System | Protected Player Components | Status |
| :--- | :--- | :---: |
| **CHP Ads Block Detector (WordPress / CMS)** | `#muvipro_player_content_id`, `#timeloading`, `#p1`, `#p2` | ✅ Supported |
| **Adblock Bait & Overlay Gates** | `.player-shell`, `.player-box`, `.player-frame`, episode navigation | ✅ Supported |
| **Modal Gates, Curious Content Gates & Age Overlays** | `.player-shell`, cross-origin / OOPIF iframes | ✅ Supported |
| **Embedded Player Ad Overlays (`cRAds`, `xRds`, `#adbd`, `.a469545`, `.video_ad`)** | `#vplayer`, `.jwplayer`, `.jw-wrapper`, `.jw-media` | ✅ Supported |
| **Popup & Clickjacking Scripts (`window.open`, hidden anchors)** | Universal DOM & main-world event protection | ✅ Supported |

---

## 📁 Project Structure

```text
Anti-Adblock-Cleaner/
├── manifest.json               # Manifest V3 configuration & Web Accessible Resources
├── content.js                  # Surgical detection, player shield & bypass toolbar
├── injected.js                 # Main-world script (Brave-Grade Shield & CSP-safe injection)
├── popup.html                  # Touch-friendly popup interface for Android & Desktop
├── popup.css                   # Modern dark mode & glassmorphism styling
├── popup.js                    # Popup logic controller & extension status toggle
├── background.js               # Storage & background messaging service worker
├── package.json                # Project metadata & npm test scripts
├── anti-adblock-cleaner-2.0.zip# Ready-to-install archive package for Android browsers
├── icons/                      # Extension icons in multiple resolutions
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── tests/                      # Automated test suite (Node.js Native Test Runner)
│   ├── synthetic_dom.js        # Dependency-free DOM simulator
│   ├── test_cases.test.js      # 15 comprehensive mandatory test scenarios
│   └── run_all_tests.js        # Fast CLI test runner script
├── README.md                   # Official project documentation (English)
├── CHANGELOG.md                # Version history and update logs
└── LICENSE                     # MIT License
```

---

## 📲 Installation Guide for Tablet (Quetta Browser)

Quetta Browser on Android allows installing Chrome extensions directly from a `.zip` package or an unpacked folder.

### Method 1: Using the ZIP File (Recommended)
1. Download **`anti-adblock-cleaner-2.0.zip`** to your tablet (usually saved in the `Download` folder).
2. Open **Quetta Browser** on your tablet.
3. Open the Browser Menu (three-dot / menu icon) ➔ select **Extensions**.
4. If an older version is installed, tap **Remove Extension** (red trash icon).
5. Tap the **`+`** (Add Extension) button and select **`anti-adblock-cleaner-2.0.zip`**.
6. Make sure both the **`On`** toggle and **`Run In Private Space`** toggle are enabled.

### Method 2: Using the Unpacked Extension Folder (Developer Mode)
1. Copy the project folder to your tablet (e.g., `/sdcard/Download/Anti-Adblock-Cleaner/`).
2. In Quetta Browser, navigate to: `chrome://extensions`.
3. Enable **Developer mode** at the top.
4. Tap **Load unpacked** and select the folder containing `manifest.json`.

---

## 💻 Installation Guide for PC (Brave / Chrome / Edge)

1. Download or clone this repository:
   ```bash
   git clone https://github.com/khightfox/Anti-Adblock-Cleaner.git
   ```
2. Open your browser and go to the extensions management page:
   * **Brave:** `brave://extensions`
   * **Chrome:** `chrome://extensions`
   * **Edge:** `edge://extensions`
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked**.
5. Select the `Anti-Adblock-Cleaner` project folder.
6. The extension is now active and protects your browsing automatically.

---

## 🧪 Automated Test Suite (15 Tests)

This project includes a built-in verification suite powered by the **Node.js Native Test Runner**, requiring no `jest` or external dependencies:

```bash
# Run the full test suite via npm:
npm test

# Or run the test runner directly:
node tests/run_all_tests.js
```

### Mandatory 15-Test Checklist:
* ✅ **Test 1:** `manifest.json` validity (structure, required fields & referenced files).
* ✅ **Test 2:** Articles & normal text elements are never hidden by mistake.
* ✅ **Test 3:** Genuine anti-adblock notices (*CHP Plugin*) are accurately detected.
* ✅ **Test 4:** Absolute protection of video player integrity & sharing containers.
* ✅ **Test 5:** Detection of dynamically injected modal notifications.
* ✅ **Test 6:** Repeated DOM mutation guard (*Infinite Loop Guard*).
* ✅ **Test 7:** Master ON/OFF switch control & instant restoration of original styles.
* ✅ **Test 8:** Zero errors / zero modifications on pages without anti-adblock notices.
* ✅ **Test 9:** Zero errors on pages without video player components.
* ✅ **Test 10:** Resilience against malformed DOM nodes / non-standard markup.
* ✅ **Test 11:** Complete cleanup (*unmounting*) when the extension is toggled off.
* ✅ **Test 12:** Speed & processing performance benchmark (< 50ms, recorded average: ~5ms).
* ✅ **Test 13:** Neutralization of overlay anti-adblock bait scripts & iframe protection.
* ✅ **Test 14:** Embedded video player / JW Player protection & internal adblock bypass.
* ✅ **Test 15:** Smart ad shield activation & popup interception (Brave-Grade Shield).

---

## 🛠️ Troubleshooting (Error 232001)

### ❓ Why Does JW Player Show "Error Code: 232001"?

```text
This video file cannot be played.
(Error Code: 232001)
```

1. **Cause 1 — Cross-Iframe Isolation in Quetta Browser Private Space:**
   * Inside strict privacy modes, embedded cross-origin video iframes are heavily sandboxed. When the player requests `.m3u8` media segments from an external CDN, the browser may block the connection until it times out (10-second timeout).
   * **AAC 2.0 Solution:**  
     Click **`⚡ Direct Play (Bypass 232001)`** on the toolbar above the player, or click **`▶️ Play Video in Clean Mode`** on the in-player recovery card. The stream will load in an unrestricted clean view with full ad shield protection.

2. **Cause 2 — Overly Strict Ad-Blocking Private DNS:**
   * Certain aggressive DNS blocklists filter out third-party video CDN hosts at the network level (`0.0.0.0`), preventing media streams from loading altogether.
   * **Solution:**  
     Switch your Android Private DNS setting to a neutral resolver such as Cloudflare:  
     `1dot1dot1dot1.cloudflare-dns.com`  
     *(Android Settings ➔ Network & Internet ➔ Private DNS ➔ Enter the hostname above)*.

3. **Cause 3 — "Click To Play" Overlay on Embedded Player Themes:**
   * On multi-server video themes, the player requires an initial user click to initialize a stream server (*Server 1 / Server 2*). Click **"Click To Play"** to start playback.

---

## 📜 Changelog

### [2.4.0] — October 25, 2026
* **Error 232001 Bypass Toolbar:** Added the *AAC Player Shield* toolbar above video containers to launch streams directly without iframe restrictions.
* **Automatic Player Recovery Card:** Error 232001 black boxes are automatically replaced with an interactive *Play Video in Clean Mode* button.
* **Floating Glassmorphic Navigation:** Added a `⬅️ Back to Original Page` button when watching a stream in direct clean mode.
* **Full CSP Compliance:** Eliminated inline script violations by routing main-world protection through `injected.js` in `web_accessible_resources`.

### [2.3.0] — October 25, 2026
* **Brave-Grade Ad Shield:** Intercepts `window.open` popups and filters automated clicks on external ad links.
* **Incognito / Private Tab Support:** Added `"incognito": "spanning"` in the manifest.

### [2.2.0] — October 24, 2026
* **Cross-Iframe Support:** Configured `"all_frames": true` to protect embedded video players and JW Player instances across frames.

---

## 📄 License & Copyright

Licensed under the terms of the [MIT License](LICENSE).

Copyright (c) 2026 **Knight Fox**. Free to use, modify, and distribute.
