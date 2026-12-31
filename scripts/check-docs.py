"""Check the docs: every link leads somewhere, and every id is unique and exists.

  python3 scripts/check-docs.py
"""
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
ID = r"(?:PRD|UI|LIB|HW|P|Q|W)-\d+"
FENCE = re.compile(r"^```.*?^```", re.MULTILINE | re.DOTALL)
CODE = re.compile(r"`[^`\n]*`")
LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
HEADING = re.compile(r"^#{1,6} (.+)$", re.MULTILINE)
DEFINED_ID = re.compile(rf"^#{{2,3}} ({ID}) ", re.MULTILINE)
RETIRED_ID = re.compile(rf"^- \*\*({ID})\*\*", re.MULTILINE)
MENTIONED_ID = re.compile(rf"\b{ID}\b")
WEB = ("http://", "https://", "mailto:")


def markdown_files() -> list[Path]:
    listed = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "*.md"],
        cwd=ROOT, capture_output=True, text=True, check=True,
    ).stdout.splitlines()
    return [ROOT / name for name in listed if (ROOT / name).exists()]


def prose(path: Path) -> str:
    return FENCE.sub("", path.read_text())


def anchors(path: Path) -> set[str]:
    """Heading anchors the way GitHub makes them."""
    seen: Counter[str] = Counter()
    found = set()
    for heading in HEADING.findall(prose(path)):
        text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", heading).strip().lower()
        slug = re.sub(r"[^\w\- ]", "", text).replace(" ", "-")
        found.add(f"{slug}-{seen[slug]}" if seen[slug] else slug)
        seen[slug] += 1
    return found


def link_problem(source: Path, link: str) -> str | None:
    if link.startswith(WEB):
        return None
    address, _, anchor = link.partition("#")
    target = (source.parent / unquote(address)).resolve() if address else source
    if not target.exists():
        return "no such file"
    if anchor and target.suffix == ".md" and anchor not in anchors(target):
        return "no such heading"
    return None


def main() -> int:
    files = markdown_files()
    problems = []
    defined: Counter[str] = Counter()
    for path in files:
        defined.update(DEFINED_ID.findall(prose(path)) + RETIRED_ID.findall(prose(path)))
    problems += [f"{name} is defined {count} times" for name, count in defined.items() if count > 1]
    links = 0
    for path in files:
        name = path.relative_to(ROOT)
        text = prose(path)
        for link in LINK.findall(text):
            links += 1
            problem = link_problem(path, link)
            if problem:
                problems.append(f"{name}: {link}: {problem}")
        problems += [
            f"{name}: {mention} isn't defined anywhere"
            for mention in sorted(set(MENTIONED_ID.findall(CODE.sub("", text))) - set(defined))
        ]
    print("\n".join(problems) or f"{len(files)} files, {links} links and {len(defined)} ids, all good")
    return int(bool(problems))


if __name__ == "__main__":
    sys.exit(main())
