# Voca — Language Translation Tool
CodeAlpha Artificial Intelligence internship — Task 1.

A responsive translation interface with selectable source and target languages, swap, character/UTF-8 byte counter, copy, speech synthesis, and sample prompts. The interface requests actual translations from MyMemory. A Python HTTP server serves the app and provides a validated fallback when a browser cannot connect directly.

## Run
Python 3.10+ (no third-party Python packages).
```sh
python app.py
```
Open http://127.0.0.1:8000 in your browser. Select languages, enter text, and click Translate. Internet is required for different-language translation. The listening feature depends on browser/device voices.

## Architecture
Browser HTML/CSS/JS → validated language pair and UTF-8 input → MyMemory GET API → JSON translation → browser output. If the browser cannot connect directly, POST /api/translate provides a Python transport fallback. Provider error responses and quota failures are not retried. Same-language input is returned unchanged without an API request. MyMemory limits a single segment to 500 UTF-8 bytes. No private text should be entered; text is sent to an external translation service. Service quotas and language support may vary.

Provider reference: https://mymemory.translated.net/doc/spec.php

## Tests
```sh
python -m unittest -v
```
Covers URL construction, response decoding, same-language shortcut, empty input, invalid language, multi-byte limits, offline and quota failure. The tests mock the external provider; live provider access must be checked on the user's network before submitting.

## Demo outline
1. Show source and target dropdowns; select English → Tamil.
2. Enter a short phrase and translate it; show the actual returned text.
3. Copy the translation and swap languages.
4. Explain the API request and validation, including the limit and error handling.
5. Show tests and the repository structure.

## Submission
For the December batch, this folder is part of the single `codealpha_tasks` repository. See the repository README for validation notes.
