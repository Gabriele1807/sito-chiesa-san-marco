#!/bin/sh
# Uso: sh docs/architettura/src/fin.sh <tipo> <nome> [quality] [out-dir]
# Genera il candidato dallo script Python e lo finalizza con Archify.
cd "$(dirname "$0")/../../.." || exit 1
T=$1; N=$2; Q=${3:-showcase}
[ -f "docs/architettura/src/$N.py" ] && { python -X utf8 "docs/architettura/src/$N.py" >/dev/null || exit 1; }
EXTRA="--out-dir docs/architettura/src/.evidence/$N-$(date +%s)"
node ~/.claude/skills/archify/bin/archify.mjs finalize "$T" "docs/architettura/src/$N.json" "docs/architettura/$N.html" --repo-root . --quality "$Q" --json $EXTRA > "docs/architettura/src/.last-$N.json" 2>&1
python -X utf8 - "$N" <<'PY'
import json,sys
n=sys.argv[1]
d=json.load(open(f"docs/architettura/src/.last-{n}.json",encoding="utf-8"))
print(n, d.get("status"), d.get("gates"))
for x in d.get("diagnostics",[]):
    print(" -", x.get("severity"), x.get("code"), x.get("message","")[:400])
    if x.get("severity")=="error": print("   fix:", x.get("supportedFixes"))
for k in ("visualReviewRecommendation","layoutReviewRecommendation"):
    if d.get(k): print(k, json.dumps(d[k])[:500])
PY
