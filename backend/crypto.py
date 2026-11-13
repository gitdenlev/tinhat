"""Client-side AES-256-GCM encryption & URL helpers (compatible with src/lib/crypto.js).

Used by the local MCP server and test suite so secrets created from Python or
the browser are 100% interoperable while keeping the decryption key strictly
inside the URL #fragment (never sent to the backend).
"""

from __future__ import annotations

import base64
import os
from urllib.parse import parse_qs, urlparse

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from .config import E2EE_PREFIX

IV_BYTE_LENGTH = 12   # 96-bit IV recommended by NIST SP 800-38D for AES-GCM
KEY_BYTE_LENGTH = 32  # 256-bit AES key


def bytes_to_base64url(data: bytes) -> str:
    """Encode bytes as unpadded URL-safe Base64 (matching bytesToBase64Url in crypto.js)."""
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def base64url_to_bytes(b64url: str) -> bytes:
    """Decode unpadded URL-safe Base64 string to raw bytes."""
    cleaned = (b64url or "").strip()
    if not cleaned:
        raise ValueError("Empty Base64URL string.")
    padding = "=" * ((4 - len(cleaned) % 4) % 4)
    return base64.urlsafe_b64decode((cleaned + padding).encode("ascii"))


def is_encrypted_payload(payload: str) -> bool:
    """Return True if payload starts with the e2ee:v1: prefix."""
    return isinstance(payload, str) and payload.startswith(E2EE_PREFIX)


def has_valid_decryption_key(key_b64: str | None) -> bool:
    """Return True if key_b64 decodes to a 32-byte (256-bit) AES key."""
    clean_key = (key_b64 or "").lstrip("#").strip()
    if not clean_key:
        return False
    try:
        return len(base64url_to_bytes(clean_key)) == KEY_BYTE_LENGTH
    except Exception:
        return False


def encrypt_secret_client(plaintext: str) -> tuple[str, str]:
    """Encrypt plaintext locally using AES-256-GCM.

    Returns (payload, key_b64) where payload is ``e2ee:v1:<iv>.<ciphertext>``
    and ``key_b64`` belongs only in the URL ``#fragment``.
    """
    if not isinstance(plaintext, str) or not plaintext.strip():
        raise ValueError("Secret plaintext cannot be empty.")

    raw_key = os.urandom(KEY_BYTE_LENGTH)
    iv = os.urandom(IV_BYTE_LENGTH)

    aesgcm = AESGCM(raw_key)
    cipher_bytes = aesgcm.encrypt(iv, plaintext.encode("utf-8"), None)

    iv_b64 = bytes_to_base64url(iv)
    ct_b64 = bytes_to_base64url(cipher_bytes)
    key_b64 = bytes_to_base64url(raw_key)

    return f"{E2EE_PREFIX}{iv_b64}.{ct_b64}", key_b64


def decrypt_secret_client(payload: str, key_b64: str | None) -> str:
    """Decrypt an ``e2ee:v1:<iv>.<ciphertext>`` payload using the Base64URL key.

    Plaintext secrets (without the ``e2ee:v1:`` prefix) pass through unchanged.
    """
    if not is_encrypted_payload(payload):
        return payload

    clean_key = (key_b64 or "").lstrip("#").strip()
    if not clean_key:
        raise ValueError("Decryption key is missing from the link.")

    body = payload[len(E2EE_PREFIX) :]
    dot_idx = body.find(".")
    if dot_idx <= 0:
        raise ValueError("Malformed encrypted payload.")

    try:
        iv = base64url_to_bytes(body[:dot_idx])
        ciphertext = base64url_to_bytes(body[dot_idx + 1 :])
        raw_key = base64url_to_bytes(clean_key)
    except Exception as exc:
        raise ValueError("Invalid decryption key or corrupted ciphertext.") from exc

    if len(iv) != IV_BYTE_LENGTH or len(raw_key) != KEY_BYTE_LENGTH:
        raise ValueError("Invalid decryption key or IV length.")

    try:
        plain_bytes = AESGCM(raw_key).decrypt(iv, ciphertext, None)
        return plain_bytes.decode("utf-8")
    except (InvalidTag, UnicodeDecodeError) as exc:
        raise ValueError(
            "Failed to decrypt secret. The link key may be invalid or incomplete."
        ) from exc


def build_secret_url(base_url: str, secret_id: str, key_b64: str | None = None) -> str:
    """Construct the full shareable Tinhat URL with the key in the #fragment."""
    origin = (base_url or "https://tinhat.onrender.com").strip().rstrip("/")
    clean_key = (key_b64 or "").lstrip("#").strip()
    fragment = f"#{clean_key}" if clean_key else ""
    return f"{origin}/accept?s={secret_id}{fragment}"


def parse_secret_reference(
    url_or_id: str, explicit_key: str | None = None
) -> tuple[str, str | None]:
    """Extract (secret_id, key_b64) from a full Tinhat URL, ``id#key``, or raw ID."""
    raw = (url_or_id or "").strip()
    if not raw:
        raise ValueError("Secret URL or ID cannot be empty.")

    key_from_ref: str | None = None

    if "://" in raw or raw.startswith("/") or "?" in raw:
        parsed = urlparse(raw)
        qs = parse_qs(parsed.query)
        secret_id = (qs.get("s") or [""])[0].strip()
        if not secret_id and parsed.path:
            # Fallback if someone passed /api/secrets/<id>
            parts = [p for p in parsed.path.split("/") if p and p not in ("accept", "api", "secrets")]
            if parts:
                secret_id = parts[-1]
        if parsed.fragment:
            key_from_ref = parsed.fragment.strip()
    elif "#" in raw:
        secret_id, _, frag = raw.partition("#")
        secret_id = secret_id.strip()
        key_from_ref = frag.strip() or None
    else:
        secret_id = raw

    if not secret_id:
        raise ValueError("Could not extract secret ID from the provided URL or string.")

    final_key = (explicit_key or "").lstrip("#").strip() or key_from_ref
    return secret_id, final_key
