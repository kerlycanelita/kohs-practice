"""Draws every item of the kits by code, 24x24, in one hand: dark violet line, light from the top left, a lit rim.
   Nothing here comes from the game's textures. Writes assets/items/<name>.png and js/sprites.js (the ones held in 3D)."""
import json, math, pathlib, random
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets/items'
N = 24
LINE = (24, 10, 40, 255)


def rgb(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)


class Art:
    def __init__(self):
        self.p = {}

    def dot(self, x, y, c):
        if 0 <= x < N and 0 <= y < N:
            self.p[(int(x), int(y))] = c

    def poly(self, pts, shade):
        """Fills a polygon; shade(x, y) gives each pixel's colour."""
        for y in range(N):
            for x in range(N):
                cx, cy, inside = x + .5, y + .5, False
                for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
                    if (y0 > cy) != (y1 > cy) and cx < (x1 - x0) * (cy - y0) / (y1 - y0) + x0:
                        inside = not inside
                if inside:
                    self.dot(x, y, shade(x, y))

    def disc(self, cx, cy, r, shade, ry=None):
        ry = ry or r
        for y in range(N):
            for x in range(N):
                if ((x + .5 - cx) / r) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1:
                    self.dot(x, y, shade(x, y))

    def line(self, x0, y0, x1, y1, w, shade):
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 3) + 1
        for i in range(n + 1):
            t = i / n
            cx, cy = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            for y in range(int(cy - w), int(cy + w) + 1):
                for x in range(int(cx - w), int(cx + w) + 1):
                    if (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= w * w:
                        self.dot(x, y, shade(x, y, t))

    def outline(self, c=LINE):
        edge = set()
        for (x, y) in self.p:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in self.p and 0 <= q[0] < N and 0 <= q[1] < N:
                    edge.add(q)
        for q in edge:
            self.p[q] = c
        return self

    def image(self):
        im = Image.new('RGBA', (N, N))
        for (x, y), c in self.p.items():
            im.putpixel((x, y), c)
        return im


def ramp(*cols):
    cols = [rgb(c) for c in cols]

    def at(t):
        t = max(0, min(.9999, t)) * (len(cols) - 1)
        i = int(t)
        return mix(cols[i], cols[i + 1], round((t - i) * 3) / 3)
    return at


NETH = ramp('#8a7f92', '#5c5064', '#3d3346', '#2a2133')
DIAM = ramp('#d8fffb', '#7ff0e6', '#35cfc8', '#178f97')
WOOD = ramp('#b98a55', '#8a5f35', '#5f3d20')
GOLD = ramp('#fff6b8', '#ffd84d', '#f0a51c', '#b06a10')


def diag(x, y, span=N * 2):
    return (x + y) / span


def sword(metal, gem):
    a = Art()
    a.line(19.6, 4.4, 9.2, 14.8, 2.3, lambda x, y, t: metal(.05 + (x - (N - 1 - y) + 4) * .12 + t * .25))
    a.line(20.6, 3.4, 10.2, 13.8, .7, lambda x, y, t: metal(0))
    a.line(6.2, 11.6, 12.4, 17.8, 1.35, lambda x, y, t: gem(.35 + t * .5))
    a.line(8.2, 15.8, 4.2, 19.8, 1.15, lambda x, y, t: WOOD(.2 + (int(t * 6) % 2) * .5))
    a.disc(3.9, 20.1, 1.9, lambda x, y: gem(.2 + (x + y - 22) * .15))
    return a.outline()


def axe(metal):
    a = Art()
    a.line(17.4, 5.4, 5.0, 19.6, 1.2, lambda x, y, t: WOOD(.1 + t * .7))
    a.poly([(10, 4), (16.5, 2), (20.5, 6), (17.5, 10.8), (14.5, 13), (11.5, 11.5), (13, 8.5)], lambda x, y: metal(diag(x, y) * 1.5 - .3))
    a.line(10.6, 4.2, 12.2, 11.4, .8, lambda x, y, t: metal(0))
    return a.outline()


def pickaxe(metal):
    a = Art()
    a.line(14.8, 8.6, 4.6, 19.4, 1.2, lambda x, y, t: WOOD(.1 + t * .7))
    a.line(6.4, 4.8, 12.5, 4.2, 1.6, lambda x, y, t: metal(.15 + t * .2))
    a.line(12.5, 4.2, 18.8, 9.6, 2.0, lambda x, y, t: metal(.25 + t * .3))
    a.line(18.8, 9.6, 19.6, 17.0, 1.6, lambda x, y, t: metal(.45 + t * .4))
    return a.outline()


def helmet(m):
    a = Art()
    a.poly([(5, 18), (5, 10), (8, 6), (16, 6), (19, 10), (19, 18), (15, 18), (15, 13), (9, 13), (9, 18)], lambda x, y: m(.1 + diag(x, y) * .9 + (.2 if y > 12 else 0)))
    a.line(9, 7.4, 15, 7.4, .7, lambda x, y, t: m(0))
    return a.outline()


def chestplate(m):
    a = Art()
    a.poly([(4, 5), (8.5, 4), (10, 7), (14, 7), (15.5, 4), (20, 5), (21, 11), (18, 12), (17.5, 20), (6.5, 20), (6, 12), (3, 11)], lambda x, y: m(.05 + diag(x, y) * .95))
    a.line(12, 9, 12, 18, .6, lambda x, y, t: m(.85))
    a.line(6, 5.6, 8, 5.2, .7, lambda x, y, t: m(0))
    return a.outline()


def leggings(m):
    a = Art()
    a.poly([(6, 4), (18, 4), (19, 20), (14, 20), (13, 10), (11, 10), (10, 20), (5, 20)], lambda x, y: m(.05 + diag(x, y) * .95))
    a.line(7, 5.4, 17, 5.4, .7, lambda x, y, t: m(0))
    return a.outline()


def boots(m):
    a = Art()
    for s in (0, 1):
        ox = 3 if s == 0 else 13
        a.poly([(ox + 1, 7), (ox + 6, 7), (ox + 6, 13), (ox + 7.5, 17), (ox + 7.5, 19), (ox, 19), (ox + .5, 13)], lambda x, y: m(.1 + diag(x, y) * .85))
    return a.outline()


def potion(body, splash=True, level=True):
    a = Art()
    glass = rgb('#cfe3ff')
    top = 8 if splash else 6
    a.disc(11.5 if splash else 12, 15, 6.4, lambda x, y: glass)
    a.disc(11.5 if splash else 12, 15, 5.2, lambda x, y: body(.05 + ((x - 7) + (y - 9)) * .055))
    if splash:
        a.poly([(12, 9.5), (14, 4.5), (18, 6), (16, 11)], lambda x, y: glass)
        a.poly([(14, 2.6), (19, 4.4), (18, 7), (13.4, 5.2)], lambda x, y: ramp('#ff9a76', '#d2593a', '#8f2f1c')((x - 13) / 6))
    else:
        a.poly([(10, 5), (14, 5), (14, 10), (10, 10)], lambda x, y: glass)
        a.poly([(9.4, 2), (14.6, 2), (14.6, 5), (9.4, 5)], lambda x, y: WOOD((x - 9) / 6))
    a.line(8.4, 12.6, 8.0, 15.4, .8, lambda x, y, t: rgb('#ffffff'))
    if level:
        for x in (11, 13):
            a.line(x + .5, 14, x + .5, 17.6, .5, lambda px, py, t: rgb('#ffffff'))
    return a.outline()


def totem():
    a = Art()
    body = lambda x, y: GOLD(.05 + diag(x, y) * 1.0)
    a.poly([(8, 2.5), (16, 2.5), (17, 6), (16, 9.5), (8, 9.5), (7, 6)], body)
    a.poly([(3, 9.5), (21, 9.5), (20.6, 13.6), (16.5, 13.6), (16, 18), (14, 21.6), (10, 21.6), (8, 18), (7.5, 13.6), (3.4, 13.6)], body)
    for x in (9, 14):
        a.dot(x, 5, rgb('#21e07a')); a.dot(x, 6, rgb('#0fa458')); a.dot(x + (1 if x == 9 else -1), 5, rgb('#9dffc8'))
    a.line(11, 8, 13, 8, .5, lambda x, y, t: rgb('#8a4a0c'))
    a.line(12, 12, 12, 18, .6, lambda x, y, t: rgb('#21e07a' if t < .35 else '#b06a10'))
    return a.outline()


def apple():
    a = Art()
    a.disc(9.6, 14, 5.8, lambda x, y: GOLD(.02 + ((x - 4) + (y - 8)) * .06))
    a.disc(14.4, 14, 5.8, lambda x, y: GOLD(.12 + ((x - 6) + (y - 8)) * .055))
    a.line(12, 9, 13.2, 4.2, .8, lambda x, y, t: WOOD(.6))
    a.poly([(13.4, 6.5), (16, 3.6), (19.6, 4), (17.6, 7)], lambda x, y: ramp('#8bffb0', '#25b865', '#0f7a42')((x - 13) / 6))
    a.line(6.8, 11.4, 7.6, 10.2, .9, lambda x, y, t: rgb('#ffffff'))
    return a.outline()


def xp():
    a = Art()
    glass = rgb('#dfeaff')
    a.disc(12, 15, 6.6, lambda x, y: glass)
    a.disc(12, 15, 5.3, lambda x, y: ramp('#f4ff9a', '#b9f53a', '#57c21e', '#2a7a16')(((x - 8) + (y - 10)) * .06))
    a.poly([(10, 5), (14, 5), (14, 9.6), (10, 9.6)], lambda x, y: glass)
    a.poly([(9.2, 2), (14.8, 2), (14.8, 5), (9.2, 5)], lambda x, y: WOOD((x - 9) / 6))
    for x, y in ((10, 14), (14, 16), (12, 18), (13, 12)):
        a.dot(x, y, rgb('#ffffd6'))
    return a.outline()


def pearl():
    a = Art()
    s = ramp('#baffef', '#3fd1b8', '#12766f', '#06363d')
    a.disc(12, 12, 8.6, lambda x, y: s(math.hypot(x - 8.4, y - 8) / 12.5))
    a.disc(12.6, 12.8, 3.1, lambda x, y: rgb('#042026'))
    a.disc(11.6, 11.6, 1.2, lambda x, y: rgb('#7dffe6'))
    return a.outline()


def cube(top, left, right, seed=1, specks=()):
    """A block seen from a corner."""
    a, r = Art(), random.Random(seed)

    def face(c):
        def sh(x, y):
            k = r.random()
            return mix(c, (255, 255, 255, 255), .1) if k < .12 else mix(c, (0, 0, 0, 255), .16) if k < .34 else c
        return sh
    a.poly([(12, 2.6), (21, 7.2), (12, 11.8), (3, 7.2)], face(rgb(top)))
    a.poly([(3, 7.2), (12, 11.8), (12, 21.8), (3, 17)], face(rgb(left)))
    a.poly([(21, 7.2), (12, 11.8), (12, 21.8), (21, 17)], face(rgb(right)))
    for x, y, c in specks:
        a.dot(x, y, rgb(c))
    return a


def obsidian():
    a = cube('#3a2560', '#1d1034', '#2a1848', 3, [(6, 12, '#7d4fd0'), (8, 16, '#5d36a4'), (15, 14, '#8d5fe6'), (17, 17, '#5d36a4'), (12, 6, '#8d5fe6'), (9, 8, '#5d36a4')])
    return a.outline()


def anchor():
    a = cube('#2f1b52', '#1a0f30', '#251544', 5)
    a.poly([(12, 4.4), (17.4, 7.2), (12, 10), (6.6, 7.2)], lambda x, y: ramp('#ffffff', '#e7b4ff', '#a24dff')(abs(x - 11.5) / 6 + abs(y - 7) / 6))
    for i, y in enumerate((12, 14, 16, 18)):
        c = '#ffcf5a' if i else '#ffe9a8'
        a.dot(6, y - 1, rgb(c)); a.dot(7, y - 1, rgb(c)); a.dot(17, y - 1, rgb(c)); a.dot(16, y - 1, rgb(c))
    return a.outline()


def glowstone():
    a = cube('#ffe08a', '#c98a32', '#e6ab4b', 7, [(6, 13, '#fff6cf'), (9, 17, '#fff0b0'), (15, 15, '#fff6cf'), (18, 12, '#fff0b0'), (11, 6, '#fffbe6'), (15, 8, '#fffbe6')])
    return a.outline()


def crystal():
    a = Art()
    s = ramp('#ffffff', '#f3c9ff', '#c96bff', '#7a2fd0')
    a.poly([(12, 1.6), (20, 8), (16.5, 17.6), (7.5, 17.6), (4, 8)], lambda x, y: s(.15 + diag(x, y) * 1.05))
    a.poly([(12, 4.6), (16.6, 8.6), (14.6, 14.6), (9.4, 14.6), (7.4, 8.6)], lambda x, y: ramp('#ffffff', '#ffd6f4', '#ff6bd0')(abs(x - 11) / 8 + abs(y - 9) / 10))
    a.line(12, 1.8, 7.6, 8.4, .5, lambda x, y, t: rgb('#ffffff'))
    a.poly([(5, 18.6), (19, 18.6), (20, 22), (4, 22)], lambda x, y: ramp('#6b5a80', '#3a2c4c')((y - 18) / 4))
    return a.outline()


def crossbow():
    a = Art()
    a.line(5, 19, 17, 7, 1.5, lambda x, y, t: WOOD(.15 + t * .5))
    a.line(8, 4.6, 14.5, 5.0, 1.3, lambda x, y, t: NETH(.1 + t * .5))
    a.line(19.2, 9.2, 19.4, 16, 1.3, lambda x, y, t: NETH(.2 + t * .6))
    a.line(14.5, 5, 19.2, 9.2, 1.3, lambda x, y, t: NETH(.2 + t * .3))
    a.line(8, 5.4, 10.4, 13.6, .5, lambda x, y, t: rgb('#e9e2f5'))
    a.line(18.8, 16, 10.4, 13.6, .5, lambda x, y, t: rgb('#e9e2f5'))
    return a.outline()


def bow():
    a = Art()
    pts = [(5, 4), (12, 3.6), (18, 7), (20.4, 12.6), (20, 19)]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        a.line(x0, y0, x1, y1, 1.35, lambda x, y, t: WOOD(.1 + diag(x, y) * .8))
    a.line(5.4, 4.6, 19.4, 18.8, .5, lambda x, y, t: rgb('#e9e2f5'))
    return a.outline()


def arrow(tip):
    a = Art()
    a.line(6, 18, 17, 7, .9, lambda x, y, t: WOOD(.2 + (int(t * 8) % 2) * .3))
    a.poly([(14.4, 4.6), (20.6, 3.4), (19.4, 9.6)], lambda x, y: tip((20 - x) / 6))
    a.poly([(2.8, 17.4), (7, 15.4), (8.6, 17), (6.6, 21.2)], lambda x, y: ramp('#ffffff', '#c9b8e6', '#8b76ac')(diag(x - 3, y - 15, 10)))
    return a.outline()


def shield():
    a = Art()
    a.poly([(5, 3), (19, 3), (19, 14), (12, 21.6), (5, 14)], lambda x, y: WOOD(.05 + diag(x, y) * .9))
    a.poly([(10.4, 3), (13.6, 3), (13.6, 20), (12, 21.6), (10.4, 20)], lambda x, y: NETH(.1 + y / 34))
    a.poly([(5, 8.4), (19, 8.4), (19, 11), (5, 11)], lambda x, y: NETH(.1 + x / 34))
    a.disc(12, 9.7, 2.6, lambda x, y: ramp('#e9c8ff', '#a04df0', '#5a1fa0')((x + y - 18) / 7))
    return a.outline()


def steak():
    a = Art()
    s = ramp('#e08a5c', '#a44d2c', '#6d2c18')
    a.poly([(4, 10), (8, 5.4), (15, 4.6), (20, 8.6), (20, 14), (15.6, 18.6), (8, 18), (4, 14.6)], lambda x, y: s(.05 + diag(x, y)))
    a.disc(14, 10.4, 2.2, lambda x, y: rgb('#ffe3c9'))
    a.disc(14, 10.4, 1.0, lambda x, y: rgb('#d9a37e'))
    return a.outline()


def book():
    a = Art()
    a.poly([(4, 6), (14, 3), (20, 6), (20, 18), (10, 21), (4, 18)], lambda x, y: ramp('#b77dff', '#7432c9', '#451a86')(diag(x, y)))
    a.poly([(6, 18.4), (10, 20), (19.4, 17.2), (19.4, 15.4), (10, 18.2), (6, 16.6)], lambda x, y: rgb('#f3ebff'))
    a.disc(12, 11, 2.4, lambda x, y: GOLD(.2 + (x + y - 20) * .12))
    return a.outline()


def trident():
    a = Art()
    s = ramp('#c9fff2', '#5fd8c4', '#1f8f8a', '#0f5a63')
    a.line(4.4, 19.6, 16, 8, 1.1, lambda x, y, t: s(.3 + t * .3))
    a.line(12.4, 7.2, 16.8, 11.6, 1.1, lambda x, y, t: s(.2 + t * .5))
    for (x0, y0), (x1, y1) in (((16, 8), (21, 3)), ((12.4, 7.2), (15.6, 2.6)), ((16.8, 11.6), (21.4, 8.4))):
        a.line(x0, y0, x1, y1, 1.0, lambda x, y, t: s(.1 + t * .2))
    return a.outline()


def spear():
    a = Art()
    a.line(4.2, 19.8, 16.4, 7.6, 1.0, lambda x, y, t: WOOD(.15 + (int(t * 7) % 2) * .35))
    a.poly([(14, 7.2), (21.4, 2.6), (16.8, 10)], lambda x, y: NETH(.0 + (x - 13) * .05))
    a.line(13.2, 8.6, 15.4, 10.8, 1.1, lambda x, y, t: rgb('#a04df0'))
    return a.outline()


HEAL, STR, SPD, FIRE, REG = (ramp('#ff8f9d', '#f82423', '#a30f1c'), ramp('#fff0a8', '#ffc700', '#b37a00'), ramp('#d6fbff', '#33ebff', '#128aa6'),
                             ramp('#ffd9a0', '#ff9900', '#a85400'), ramp('#ffc4e6', '#cd5cab', '#7c2a66'))
ITEMS = {
    'netherite_sword': lambda: sword(NETH, ramp('#f1c8ff', '#b04dff', '#5a1fa0')), 'diamond_sword': lambda: sword(DIAM, ramp('#baf6ff', '#2bb7d9', '#0f5f86')),
    'netherite_axe': lambda: axe(NETH), 'netherite_pickaxe': lambda: pickaxe(NETH),
    'netherite_helmet': lambda: helmet(NETH), 'netherite_chestplate': lambda: chestplate(NETH), 'netherite_leggings': lambda: leggings(NETH), 'netherite_boots': lambda: boots(NETH),
    'diamond_helmet': lambda: helmet(DIAM), 'diamond_chestplate': lambda: chestplate(DIAM), 'diamond_leggings': lambda: leggings(DIAM), 'diamond_boots': lambda: boots(DIAM),
    'splash_healing': lambda: potion(HEAL), 'splash_strength': lambda: potion(STR), 'splash_speed': lambda: potion(SPD), 'splash_fire': lambda: potion(FIRE, level=False),
    'splash_regen': lambda: potion(REG), 'potion_strength': lambda: potion(STR, False), 'potion_speed': lambda: potion(SPD, False), 'potion_fire': lambda: potion(FIRE, False, False),
    'totem': totem, 'golden_apple': apple, 'xp_bottle': xp, 'ender_pearl': pearl, 'obsidian': obsidian, 'respawn_anchor': anchor, 'glowstone': glowstone, 'end_crystal': crystal,
    'crossbow': crossbow, 'bow': bow, 'slow_arrow': lambda: arrow(ramp('#ffffff', '#f5e9d0', '#bfa98a')), 'shield': shield, 'steak': steak, 'book': book, 'trident': trident, 'spear': spear,
}
HELD = ['netherite_sword', 'diamond_sword', 'bow', 'spear', 'trident', 'totem', 'splash_healing', 'end_crystal', 'golden_apple']


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    held = {}
    sheet = Image.new('RGBA', (8 * 104, (len(ITEMS) + 7) // 8 * 104), (14, 8, 24, 255))
    for i, (name, draw) in enumerate(ITEMS.items()):
        art = draw()
        im = art.image()
        im.save(OUT / f'{name}.png', optimize=True)
        sheet.alpha_composite(im.resize((96, 96), Image.NEAREST), (i % 8 * 104 + 4, i // 8 * 104 + 4))
        if name in HELD:
            pal, rows = [], []
            for y in range(N):
                row = ''
                for x in range(N):
                    c = art.p.get((x, y))
                    if c is None:
                        row += '.'
                        continue
                    h = '%02x%02x%02x' % c[:3]
                    if h not in pal:
                        pal.append(h)
                    row += chr(48 + pal.index(h)) if pal.index(h) < 75 else chr(48)
                rows.append(row)
            held[name] = {'p': pal, 'r': rows}
    (ROOT / 'js').mkdir(exist_ok=True)
    (ROOT / 'js/sprites.js').write_text('// Written by tools/items.py: what the figures hold, a letter a pixel.\nexport default ' + json.dumps(held, separators=(',', ':')) + ';\n', encoding='utf-8')
    sheet.save(ROOT / 'tools/items-sheet.png')
    print(len(ITEMS), 'items;', max(len(h['p']) for h in held.values()), 'colours at most')


if __name__ == '__main__':
    main()
