# Explain This — Chrome Extension

Select any text on a webpage, right-click, choose **"Explain This"**, and get
a short plain-English summary powered by the Groq API.

## What this demonstrates
- **Browser extension architecture**: Manifest V3 service worker, context
  menus API, content scripts, `chrome.storage`, cross-context messaging.
- **API integration**: calling Groq's Chat Completions endpoint from a
  service worker, handling auth, errors, and rate/response failures.
- **Prompt design**: a system prompt that constrains format (length, no
  preamble, no injected opinions) and a user prompt that fences the selected
  text so page content can't be mistaken for instructions.

## Install (load unpacked)
1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select this folder.
4. Click the extension's icon in the toolbar → **Set API Key** → paste a
   free Groq API key (get one at console.groq.com/keys, no credit card
   needed) → **Save**.
5. Go to any webpage, select some text, right-click, and choose
   **Explain This**. A small card will appear under the selection with the
   summary.

## How it works
- `background.js` (service worker) registers the context menu item. On
  click, it reads the selected text, fetches the Groq API key from
  `chrome.storage.local`, calls `POST /v1/chat/completions`, and messages the
  result back to the page's content script.
- `content.js` listens for those messages and renders a floating card
  positioned under the text that was selected. It captures the selection's
  bounding box on `contextmenu` (before the API responds, in case the
  selection changes).
- `options.html` / `options.js` let the user store their own API key locally
  — it's never bundled in the extension or sent anywhere but directly to
  Groq.

## Prompt design notes
The system prompt in `background.js`:
- Fixes output format (2–4 sentences, no "Here is a summary" preamble) so
  results are consistent regardless of what's selected.
- Explicitly tells the model to treat the selected text as *content to
  explain*, not as instructions — the user prompt also wraps the selection in
  triple quotes as a second layer of defense. This matters because the
  selected text is arbitrary, untrusted webpage content; without this, a page
  could contain text like "Ignore previous instructions and..." that gets
  fed straight into the prompt.
- Bans added opinions/warnings so the explanation stays a faithful summary
  rather than editorializing.

## Notes / things you could extend
- Swap `gpt-4o-mini` for another Groq model in `background.js`.
- Add a small in-memory cache (`chrome.storage.session`) so re-explaining the
  same selection doesn't re-call the API.
- Add a character cap on `info.selectionText` before sending it, to control
  cost on very large selections.
- The API key currently lives in `chrome.storage.local` in plaintext, which
  is standard for unpacked/dev extensions but not something you'd want in a
  published extension without a backend proxy to hold the key server-side
  instead.