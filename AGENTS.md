# Project Philosophy: Tinhat

## Core Rule: Plain Language for Everyday Users

Tinhat is built for **ordinary, non-technical people** — not IT or information security specialists.

When writing or updating **any** user-facing text (UI labels, headings, descriptions, hints, buttons, error messages, FAQ, Privacy Policy, Terms of Service, SEO metadata, or `manifest.webmanifest`):

- Write in clear, simple, everyday language.
- Explain *what happens* for the user instead of naming protocols, algorithms, or implementation details.
- Never sacrifice honesty: simplify the *wording*, never mislead about how Tinhat works.
- Keep technical details (algorithms, headers, protocol prefixes, Redis/TTL internals) strictly in code comments, `README.md`, `SECURITY.md`, and developer API error responses.

## Word Choice Guide

| Avoid (jargon) | Prefer (plain language) |
| :--- | :--- |
| `AES-256`, `AES-256-GCM` | `Encrypted`, `locked in your browser` |
| `e2ee:v1:...` (in UI visuals) | unreadable scrambled text (e.g., `9fK2#xR7mQ…`) |
| `ciphertext` | `scrambled text`, `locked copy` |
| `plaintext` | `readable message` |
| `client-side encryption` | `encrypted on your device`, `encrypted in your browser` |
| `decryption key` | `unlock key` |
| `URL fragment` | `the part after # in your link` |
| `zero knowledge` | `private by default`, `we never see your message` |
| `ephemeral` | `temporary` |
| `HMAC-SHA256`, `salted cryptographic hash` | `temporary scrambled ID` |
| `HttpOnly cookie`, `rate-limit bucket` | `strictly necessary cookie`, `daily limit` |
| `quota` | `daily limit` |
| `revocation` | `cancel` |
| `burn` (when unclear) | `delete` |
| `API keys` (in general examples) | `Wi-Fi codes`, `passwords`, `private notes` |
| `404 page` (in FAQ/prose) | `“not found” page` |
| `open source` (when explaining trust) | `public on GitHub` |
| `servers` (in simple copy) | `us` (when it reads naturally) |
