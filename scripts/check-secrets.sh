#!/usr/bin/env bash
set -eu
pat='(gh[pousr]_[A-Za-z0-9]{30,}|AIza[0-9A-Za-z_-]{35}|gsk_[A-Za-z0-9]{40,}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|sb_secret_[A-Za-z0-9_-]{20,})'
if git grep -IlE "$pat" -- ':!package-lock.json' ':!scripts/check-secrets.sh'; then
  echo 'Potential credential pattern detected (filenames only)'; exit 1
fi
if git ls-files | grep -E '(^|/)\.env([.]|$)' | grep -vE '\.env\.example$'; then exit 1; fi
echo 'Tracked files: no matching secret patterns or private environment files'
