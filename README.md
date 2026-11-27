# ChatGPT Paste Spacing

After you paste text into ChatGPT, you may want to add instructions on a separate line. ChatGPT Paste Spacing adds two line breaks after the pasted text and scrolls the composer to the new caret. It works with Ctrl+V and the browser's Paste menu, including in the middle of a draft.

Without the extension (the `|` marks the caret)

```text
Text to review.|
```

With the extension

```text
Text to review.

|
```

## Browser compatibility

- **Waterfox desktop.** Tested on Waterfox 153.8.0 on Fedora 43 with X11, including a persistent install and browser restart. The maintainer also confirmed normal use in Waterfox.
- **Firefox desktop.** Tested as a temporary add-on on Firefox 161.0 on Fedora 43 with X11. Firefox rejected persistent installation of the unsigned XPI with its default settings and requires a Mozilla signature. [Mozilla signing documentation](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/)

## Install

### Persistent Waterfox installation

1. Download the unsigned `chatgpt-paste-spacing-1.0.0.xpi` from the [GitHub release](https://github.com/HopefullyMaybeHelpful/chatgpt-paste-spacing/releases/tag/v1.0.0).
2. Open `about:addons` in Waterfox, open the gear menu, and choose **Install Add-on From File**.
3. Select the XPI, approve the prompt, and reload open ChatGPT tabs.

Waterfox 153.8.0 accepted the unsigned XPI with its default settings. For Firefox or a Waterfox build that enforces signing, use a Mozilla-signed XPI for persistent installation. This release contains an unsigned build. [Waterfox add-on documentation](https://www.waterfox.com/support/unsigned-addons/)

### Temporary installation in Waterfox or Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Select **Load Temporary Add-on** and open `manifest.json` from the source checkout, or select the XPI.
3. Reload open ChatGPT tabs. The temporary add-on expires when the browser exits. [Mozilla temporary installation documentation](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/)

## Package from source

Run these commands from a Git clone. The archive contains the exact tagged files. The extension has no build dependencies.

```sh
git archive --format=zip --output=chatgpt-paste-spacing-1.0.0.xpi v1.0.0 LICENSE content.js manifest.json
sha256sum chatgpt-paste-spacing-1.0.0.xpi
```

Compare the result with the SHA-256 file on the release page.

## Privacy and permissions

The extension runs only on `https://chatgpt.com/` and acts only on recognized composer fields. It checks the types on the browser's paste event and adds spacing after ChatGPT and the browser finish inserting text. The extension uses no clipboard-read permission, persistent data storage, network requests, or background process. It never submits messages.

## Limitations

Changes to ChatGPT's editor could require an update. The browser and ChatGPT control how the original paste is formatted and when large pastes become attachments. Live testing covered the signed-out ChatGPT composer. Rich text, image and file handling, and composer replacement were tested in a local ProseMirror fixture. Live chat switching and automatic attachment conversion were outside that test coverage.

A textarea can take two undo steps to remove the spacing and original paste. The ProseMirror fixture grouped both edits into one undo step.

This is a personal utility shared as-is, without guaranteed support or future updates.

Licensed under the [MIT License](LICENSE).
