"""Check the contrast of every text and background pair in the six themes.

Glass counts too, with the page or dense text blurred behind it. Run: python3 tests/contrast.py
"""
import re
import sys
from pathlib import Path

TOKENS_CSS = Path(__file__).resolve().parent.parent / "src" / "shared" / "tokens.css"

# WCAG 2 contrast: AA for normal text, AAA for the high contrast themes.
NEEDED = 4.5
NEEDED_HIGH_CONTRAST = 7
FLARE = 0.05
CHANNEL_MAX = 255
CHANNEL_WEIGHTS = (0.2126, 0.7152, 0.0722)
HEX_CHANNEL_STARTS = (1, 3, 5)

# Match --glass and --band in tokens.css. Blurred text at its densest is about this much ink.
GLASS_OPACITY = 0.82
BAND_OPACITY = 0.84
DENSE_INK = 0.4

HIGH_CONTRAST_PREFIX = "contrast"
FIRST_THEME = "data-theme=light"

Colour = tuple[float, float, float]


def from_hex(text: str) -> Colour:
    return tuple(int(text[start : start + 2], 16) for start in HEX_CHANNEL_STARTS)


def linear(channel: float) -> float:
    """The sRGB curve, as WCAG defines it."""
    share = channel / CHANNEL_MAX
    return share / 12.92 if share <= 0.04045 else ((share + 0.055) / 1.055) ** 2.4


def luminance(colour: Colour) -> float:
    return sum(weight * linear(channel) for weight, channel in zip(CHANNEL_WEIGHTS, colour))


def contrast(first: Colour, second: Colour) -> float:
    darker, lighter = sorted((luminance(first), luminance(second)))
    return (lighter + FLARE) / (darker + FLARE)


def mix(top: Colour, bottom: Colour, opacity: float) -> Colour:
    return tuple(a * opacity + b * (1 - opacity) for a, b in zip(top, bottom))


def text_pairs(colours: dict[str, Colour], pane: Colour, is_flat: bool) -> list[tuple[str, Colour, Colour]]:
    page, ink, muted = colours["bg"], colours["ink"], colours["mute"]
    dense = mix(ink, page, DENSE_INK)
    glass = [colours["solid"]]
    header = [page]
    if not is_flat:
        glass += [mix(pane, page, GLASS_OPACITY), mix(pane, dense, GLASS_OPACITY)]
        header += [mix(page, dense, BAND_OPACITY)]
    return [
        ("ink on page", ink, page),
        ("muted on page", muted, page),
        ("accent on page", colours["acc"], page),
        ("warning on page", colours["warn"], page),
        ("accent on pill", colours["acc"], colours["solid"]),
        ("ink on tint", ink, colours["tint"]),
        ("muted on tint", muted, colours["tint"]),
        ("accent button", colours["acc-ink"], colours["acc"]),
        ("ink on highlight", ink, colours["mark"]),
        ("chosen chip", page, ink),
        ("cross on green", colours["aid-ink"], colours["aid"]),
        *(("ink on glass", ink, back) for back in glass),
        *(("muted on glass", muted, back) for back in glass),
        *(("ink on header", ink, back) for back in header),
    ]


def main() -> int:
    css = TOKENS_CSS.read_text()
    shared = dict(re.findall(r"--(aid|aid-ink): (#\w+)", css[: css.index(FIRST_THEME)]))
    failed = False
    for name, body in re.findall(r":root\[data-theme=([\w-]+)\] \{ color-scheme(.*?)\}", css):
        tokens = {**shared, **dict(re.findall(r"--([\w-]+): (#\w{6})", body))}
        colours = {token: from_hex(value) for token, value in tokens.items()}
        pane = tuple(map(int, re.search(r"--pane: (\d+) (\d+) (\d+)", body).groups()))
        is_flat = name.startswith(HIGH_CONTRAST_PREFIX)
        needed = NEEDED_HIGH_CONTRAST if is_flat else NEEDED
        results = sorted((contrast(front, back), label) for label, front, back in text_pairs(colours, pane, is_flat))
        lowest, label = results[0]
        verdict = "pass" if lowest >= needed else "FAIL"
        failed = failed or lowest < needed
        print(f"{verdict}  {name}: lowest {lowest:.2f} ({label}), needs {needed}")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
