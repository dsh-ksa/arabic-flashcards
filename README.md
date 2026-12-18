# Arabic flashcards

Offline flashcards for Gulf Arabic lessons. Open the GitHub Pages site in Safari on iPhone, tap Share → Add to Home Screen; after the first visit it works with no internet.

- `index.html` – the app (deck is the JSON in `<script id="deck">`)
- `sw.js` – service worker that caches the app for offline use
- `tools/deck.py` – builds the deck JSON into `index.html` (`python3 tools/deck.py index.html`)

Card ids are stable (`p<lesson>-<n>`) because progress is keyed by them; add new words at the end of a lesson.
