"""Draw the Footprint launcher icons and the splash screen.

The web app has an icon already; this draws the same foot for Android, at
every density, plus the round icon, the adaptive icon's foreground layer and
the splash screen.

Run: python tools/make_android_icons.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"

INK = (27, 21, 16, 255)
SOLE = (224, 152, 34, 255)
SOLE_DARK = (176, 116, 18, 255)

# The launcher icon at each density.
LAUNCHER = [("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)]

# The adaptive icon's foreground layer, which is 108 units across with the
# middle third kept clear.
FOREGROUND = [("mdpi", 108), ("hdpi", 162), ("xhdpi", 216), ("xxhdpi", 324), ("xxxhdpi", 432)]


def draw_foot(draw: ImageDraw.ImageDraw, size: int, colour, scale: float = 1.0) -> None:
    """The foot: the ball of the foot, the heel and three toes."""
    unit = size / 100.0

    def pt(v: float) -> float:
        return (50.0 + (v - 50.0) * scale) * unit

    # The ball of the foot and the heel.
    draw.ellipse([pt(36), pt(20), pt(62), pt(64)], fill=colour)
    draw.ellipse([pt(33), pt(60), pt(53), pt(82)], fill=colour)

    # The toes.
    draw.ellipse([pt(55), pt(8), pt(67), pt(20)], fill=colour)
    draw.ellipse([pt(66), pt(14), pt(75), pt(23)], fill=colour)
    draw.ellipse([pt(73), pt(22), pt(80), pt(29)], fill=colour)


def launcher_icon(size: int, round_icon: bool = False) -> Image.Image:
    """The launcher icon: the foot on the dark plate."""
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)

    if round_icon:
        draw.ellipse([0, 0, size - 1, size - 1], fill=INK)
    else:
        radius = int(size * 0.22)
        draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=INK)

    draw_foot(draw, size, SOLE, scale=0.84)
    return image


def foreground_icon(size: int) -> Image.Image:
    """The adaptive icon's foreground padded inside the center safe zone."""
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw_foot(draw, size, SOLE, scale=0.62)
    return image


def splash(width: int, height: int) -> Image.Image:
    """The splash: the dark plate with the foot in the middle."""
    image = Image.new("RGBA", (width, height), INK)
    draw = ImageDraw.Draw(image)
    draw_foot(draw, int(min(width, height) * 0.42), SOLE)
    return image


def main() -> None:
    for density, size in LAUNCHER:
        folder = RES / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)
        launcher_icon(size).save(folder / "ic_launcher.png")
        launcher_icon(size, round_icon=True).save(folder / "ic_launcher_round.png")
        print("wrote", folder / "ic_launcher.png")

    for density, size in FOREGROUND:
        folder = RES / f"mipmap-{density}"
        foreground_icon(size).save(folder / "ic_launcher_foreground.png")
        print("wrote", folder / "ic_launcher_foreground.png")

    (RES / "drawable" / "splash.png").parent.mkdir(parents=True, exist_ok=True)
    splash(1600, 1600).save(RES / "drawable" / "splash.png")
    print("wrote", RES / "drawable" / "splash.png")

    for density in ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]:
        land = RES / f"drawable-land-{density}"
        port = RES / f"drawable-port-{density}"
        land.mkdir(parents=True, exist_ok=True)
        port.mkdir(parents=True, exist_ok=True)
        splash(1600, 1000).save(land / "splash.png")
        splash(1000, 1600).save(port / "splash.png")
        print("wrote the splash for", density)

    # The adaptive icon's background is the dark plate.
    background = RES / "values" / "ic_launcher_background.xml"
    background.write_text(
        '<resources>\n    <color name="ic_launcher_background">#1B1510</color>\n</resources>\n',
        encoding="utf-8",
    )
    print("wrote", background)


if __name__ == "__main__":
    main()
