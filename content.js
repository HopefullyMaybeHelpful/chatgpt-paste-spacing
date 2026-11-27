(() => {
  "use strict";

  if (globalThis.chatgptPasteSpacingActive) return;
  globalThis.chatgptPasteSpacingActive = true;

  const composerSelector = [
    '#prompt-textarea[contenteditable="true"]',
    '.ProseMirror[data-composer-markdown][contenteditable="true"]',
    'textarea[data-mobile-composer-prompt]',
    'textarea[name="prompt-textarea"]'
  ].join(", ");
  const paddingAttribute = "data-chatgpt-paste-spacing-padding";
  let pendingPaste;

  function snapshot(composer) {
    if (document.activeElement !== composer) return null;
    if (composer instanceof HTMLTextAreaElement) {
      return {
        content: composer.value,
        node: composer,
        offset: composer.selectionStart,
        collapsed: composer.selectionStart === composer.selectionEnd
      };
    }

    const selection = window.getSelection();
    if (!selection.rangeCount || !composer.contains(selection.anchorNode) ||
        !composer.contains(selection.focusNode)) return null;

    const range = selection.getRangeAt(0);
    return {
      content: composer.wrappedJSObject?.pmViewDesc?.node ?? composer.innerHTML,
      node: range.startContainer,
      offset: range.startOffset,
      collapsed: range.collapsed
    };
  }

  function insertSpacing(composer, caret) {
    if (!composer.matches(".ProseMirror")) {
      document.execCommand("insertText", false, "\n\n");
      return;
    }

    const element = caret.node instanceof Element ? caret.node : caret.node.parentElement;
    if (element?.closest("pre")) {
      // Code blocks store line breaks as text.
      const selection = window.getSelection();
      const spacing = document.createTextNode("\n\n");
      selection.getRangeAt(0).insertNode(spacing);
      selection.collapse(spacing, spacing.length);
      return;
    }

    // ProseMirror's Gecko observer discards one break when it sees exactly two
    // added BRs. Remove the temporary third BR before it parses the batch.
    document.execCommand("insertHTML", false, `<br><br><br ${paddingAttribute}="">`);
    composer.querySelector(`br[${paddingAttribute}]`)?.remove();
  }

  function revealCaret(composer) {
    if (document.activeElement !== composer) return;
    if (composer instanceof HTMLTextAreaElement) {
      if (composer.selectionEnd === composer.value.length) composer.scrollTop = composer.scrollHeight;
      return;
    }

    const selection = window.getSelection();
    if (!selection.rangeCount || !selection.isCollapsed || !composer.contains(selection.focusNode)) return;
    const range = selection.getRangeAt(0).cloneRange();
    let rect = range.getBoundingClientRect();

    // At a block boundary Gecko can report an empty rectangle for a caret.
    const next = range.startContainer.childNodes[range.startOffset];
    if (!rect.height && next) {
      range.selectNode(next);
      rect = range.getClientRects()[0] ?? rect;
    }
    if (!rect.height) return;

    for (let box = composer; box && box !== document.body; box = box.parentElement) {
      if (box.scrollHeight <= box.clientHeight || !/^(auto|scroll)$/.test(getComputedStyle(box).overflowY)) continue;
      const top = box.getBoundingClientRect().top + box.clientTop;
      const bottom = top + box.clientHeight;
      const scrollBy = rect.bottom > bottom ? Math.ceil(rect.bottom - bottom) : Math.min(0, Math.floor(rect.top - top));
      box.scrollTop += scrollBy;
      return;
    }
  }

  window.addEventListener("input", (event) => {
    if (pendingPaste && event.isTrusted && event.inputType === "insertFromPaste" &&
        event.target === pendingPaste.composer) pendingPaste.nativeInput = true;
  }, true);

  window.addEventListener("paste", (event) => {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const composer = event.target.closest(composerSelector);
    if (!composer) return;
    pendingPaste = null;

    const clipboard = event.clipboardData;
    if (!clipboard?.types.includes("text/plain") || clipboard.files.length ||
        clipboard.types.includes("Files")) return;

    const before = snapshot(composer);
    if (!before) return;
    const paste = { composer, nativeInput: false };
    pendingPaste = paste;

    // Let the page and the browser finish the original paste first.
    setTimeout(() => {
      if (pendingPaste !== paste) return;
      pendingPaste = null;

      const after = snapshot(composer);
      if (!after?.collapsed || (after.node === before.node && after.offset <= before.offset) ||
          (after.content === before.content && (before.collapsed || !paste.nativeInput))) return;

      insertSpacing(composer, after);
      requestAnimationFrame(() => revealCaret(composer));
    }, 0);
  }, true);
})();
