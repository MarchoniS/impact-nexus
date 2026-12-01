"""Check committed documentation links and machine-readable evidence."""

import json
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[2]
LINK = re.compile(r"\]\((<[^>\n]+>|[^)\s]+)\)")


def main() -> int:
    documents = sorted(
        [ROOT / name for name in ("AGENTS.md", "DEVELOPMENT_STATUS.md", "README.md")]
        + [path for directory in ("docs", "evidence") for path in (ROOT / directory).rglob("*.md")]
    )
    errors = []
    for document in documents:
        for match in LINK.finditer(document.read_text(encoding="utf-8-sig")):
            link = urlsplit(match.group(1).strip("<>"))
            if link.scheme or link.netloc or not link.path:
                continue
            target = (document.parent / unquote(link.path)).resolve()
            if not target.is_relative_to(ROOT) or not target.exists():
                errors.append(f"{document.relative_to(ROOT)}: missing local target {link.path}")

    receipts = sorted((ROOT / "evidence" / "test-results").glob("*.json"))
    if not receipts:
        errors.append("evidence/test-results: no JSON receipts found")
    for receipt in receipts:
        try:
            json.loads(receipt.read_text(encoding="utf-8-sig"))
        except (ValueError, OSError) as error:
            errors.append(f"{receipt.relative_to(ROOT)}: {error}")

    if errors:
        print("\n".join(errors))
        return 1
    print(f"Checked links in {len(documents)} Markdown files and parsed {len(receipts)} JSON receipts.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
