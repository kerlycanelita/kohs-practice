"""The items of the page as Minecraft itself draws them, taken from the game installed on this computer.

    python tools/vanilla.py <.minecraft folder> [version]

Flat items are the game's own 16 x 16 textures (potions and tipped arrows with their tint). Blocks and the shield are drawn as
the inventory does: same turn, same size, same two lights, no smoothing. It also takes the glint of enchanted items, the
letters of the game's font and the official names in English and Spanish. Needs numpy, Pillow and, for the font, fontTools.
"""
import io
import json
import math
import pathlib
import sys
import zipfile

import numpy as np
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent.parent
GAME = pathlib.Path(sys.argv[1])
VERSION = sys.argv[2] if len(sys.argv) > 2 else '26.3'
JAR = zipfile.ZipFile(GAME / 'versions' / VERSION / f'{VERSION}.jar')
OUT = HERE / 'assets/items'
SIZES = (32, 48, 64, 96, 128)


def read(path):
    return JAR.read('assets/minecraft/' + path)


def tex(path):
    im = Image.open(io.BytesIO(read(f'textures/{path}.png'))).convert('RGBA')
    return im.crop((0, 0, im.width, im.width)) if im.height > im.width and path.startswith('block/') else im  # the first frame


def tinted(path, colour):
    a = np.asarray(tex(path)).astype(float)
    a[..., :3] *= np.array([colour >> 16 & 255, colour >> 8 & 255, colour & 255]) / 255
    return Image.fromarray(a.round().astype('uint8'))


def over(*layers):
    out = Image.new('RGBA', layers[0].size)
    for l in layers:
        out.alpha_composite(l)
    return out


# the colours of the effects, as the game has them
HEALING, STRENGTH, SPEED, FIRE, SLOW_FALLING = 0xF82423, 0xFFC700, 0x33EBFF, 0xFF9900, 0xF3CFB9
splash = lambda c: over(tinted('item/potion_overlay', c), tex('item/splash_potion'))
drink = lambda c: over(tinted('item/potion_overlay', c), tex('item/potion'))
FLAT = {
    **{n: f'item/{n}' for m in ('netherite', 'diamond') for n in (f'{m}_sword', f'{m}_helmet', f'{m}_chestplate', f'{m}_leggings', f'{m}_boots')},
    'netherite_axe': 'item/netherite_axe', 'netherite_pickaxe': 'item/netherite_pickaxe', 'totem': 'item/totem_of_undying', 'golden_apple': 'item/golden_apple',
    'xp_bottle': 'item/experience_bottle', 'ender_pearl': 'item/ender_pearl', 'end_crystal': 'item/end_crystal', 'crossbow': 'item/crossbow_standby', 'steak': 'item/cooked_beef',
    'bow': 'item/bow',
    'splash_healing': splash(HEALING), 'splash_strength': splash(STRENGTH), 'splash_speed': splash(SPEED), 'splash_fire': splash(FIRE), 'potion_strength': drink(STRENGTH),
    'slow_arrow': over(tinted('item/tipped_arrow_head', SLOW_FALLING), tex('item/tipped_arrow_base')),
}

# ---------------------------------------------------------------------------------------------- in three dimensions


def T(x, y, z):
    m = np.eye(4); m[:3, 3] = x, y, z; return m


def S(x, y, z):
    return np.diag([x, y, z, 1.0])


def R(axis, a):
    c, s = math.cos(a), math.sin(a); m = np.eye(4)
    i, j = {'x': (1, 2), 'y': (2, 0), 'z': (0, 1)}[axis]
    m[i, i] = m[j, j] = c; m[i, j] = -s; m[j, i] = s
    return m


turn = lambda x, y, z: R('x', math.radians(x)) @ R('y', math.radians(y)) @ R('z', math.radians(z))
unit = lambda v: np.array(v, float) / np.linalg.norm(v)
LIGHTS = [unit((0.2, 1, -0.7)), unit((-0.2, 1, 0.7))]
yxz = lambda y, x, z: R('y', y) @ R('x', x) @ R('z', z)
#: where the two lights stand for items drawn as blocks, and for those drawn flat
SIDE = S(1, -1, 1) @ yxz(1.0821041, 3.2375858, 0) @ yxz(-math.pi / 8, 2.3561945, 0)
FRONT = R('y', -math.pi / 8) @ R('x', 2.3561945)


def block(top, side, bottom):
    """The six faces of a cube: corner, the way its texture runs across and down, the texture."""
    return [((0, 1, 0), (1, 0, 0), (0, 0, 1), top), ((0, 0, 1), (1, 0, 0), (0, 0, -1), bottom),
            ((1, 1, 0), (-1, 0, 0), (0, -1, 0), side), ((0, 1, 1), (1, 0, 0), (0, -1, 0), side),
            ((0, 1, 0), (0, 0, 1), (0, -1, 0), side), ((1, 1, 1), (0, 0, -1), (0, -1, 0), side)]


def cuboid(t, u, v, x, y, z, w, h, d):
    """A box of an entity's model, with its texture laid out as the game lays it."""
    x0, y0, z0, x1, y1, z1 = x, y, z, x + w, y + h, z + d
    cut = lambda a, b, c, e: t.crop((int(a), int(b), int(c), int(e)))
    return [((x0, y0, z1), (w, 0, 0), (0, 0, -d), cut(u + d, v, u + d + w, v + d)), ((x0, y1, z1), (w, 0, 0), (0, 0, -d), cut(u + d + w, v, u + d + 2 * w, v + d)),
            ((x0, y0, z1), (0, 0, -d), (0, h, 0), cut(u, v + d, u + d, v + d + h)), ((x0, y0, z0), (w, 0, 0), (0, h, 0), cut(u + d, v + d, u + d + w, v + d + h)),
            ((x1, y0, z0), (0, 0, d), (0, h, 0), cut(u + d + w, v + d, u + 2 * d + w, v + d + h)), ((x1, y0, z1), (-w, 0, 0), (0, h, 0), cut(u + 2 * d + w, v + d, u + 2 * d + 2 * w, v + d + h))]


def draw(quads, pose, lights, size):
    """Straight on, every pixel takes the texel under its middle: the way the game fills a slot."""
    pose = S(size / 16, size / 16, size / 16) @ pose
    out = np.zeros((size, size, 4)); depth = np.full((size, size), -1e9)
    ys, xs = np.mgrid[0:size, 0:size] + 0.5
    for o, a, b, t in quads:
        o, a, b = pose @ [*o, 1], pose @ [*a, 0], pose @ [*b, 0]
        det = a[0] * b[1] - a[1] * b[0]
        n = np.cross(b[:3], a[:3]) if det else np.zeros(3)
        if abs(det) < 1e-9:
            continue
        dx, dy = xs - size / 2 - o[0], ys - size / 2 - o[1]
        s, r = (dx * b[1] - dy * b[0]) / det, (a[0] * dy - a[1] * dx) / det
        z = o[2] + s * a[2] + r * b[2]
        px = np.asarray(t).astype(float)
        at = (s >= 0) & (s < 1) & (r >= 0) & (r < 1) & (z > depth)
        c = px[np.clip((r * t.height).astype(int), 0, t.height - 1), np.clip((s * t.width).astype(int), 0, t.width - 1)]
        at &= c[..., 3] > 25
        n = unit(n) * (1 if n[2] > 0 else -1)  # both sides of a face are lit from where it is seen
        light = min(1, sum(max(0, float(unit((lights @ [*l, 0])[:3]) @ n)) for l in LIGHTS) * 0.6 + 0.4)
        out[at] = np.concatenate([c[at][:, :3] * light, c[at][:, 3:]], 1); depth[at] = z[at]
    return Image.fromarray(out.round().clip(0, 255).astype('uint8'))


FLIP = S(16, -16, 16)  # a slot is sixteen wide, and its y grows downwards
GUI_BLOCK = FLIP @ turn(30, 225, 0) @ S(0.625, 0.625, 0.625) @ T(-0.5, -0.5, -0.5)
GUI_SHIELD = FLIP @ T(2 / 16, 3 / 16, 0) @ turn(15, -25, -5) @ S(0.65, 0.65, 0.65) @ T(-0.5, -0.5, -0.5) @ S(1 / 16, -1 / 16, -1 / 16)
same = lambda n: block(tex(n), tex(n), tex(n))
shield = tex('entity/shield/shield_base_nopattern')
SOLID = {
    'obsidian': (same('block/obsidian'), GUI_BLOCK, SIDE), 'glowstone': (same('block/glowstone'), GUI_BLOCK, SIDE),
    'respawn_anchor': (block(tex('block/respawn_anchor_top_off'), tex('block/respawn_anchor_side0'), tex('block/respawn_anchor_bottom')), GUI_BLOCK, SIDE),
    'shield': (cuboid(shield, 0, 0, -6, -11, -2, 12, 22, 1) + cuboid(shield, 26, 0, -1, -3, -1, 2, 6, 6), GUI_SHIELD, FRONT),
}

# ---------------------------------------------------------------------------------------------- for the figures' hands


def pixels(im):
    """A texture as a palette and rows of one letter a pixel, '.' for nothing."""
    a = np.asarray(im.convert('RGBA')); pal = []; rows = []
    for line in a:
        row = ''
        for r, g, b, al in line:
            if al < 26:
                row += '.'; continue
            c = f'{r:02x}{g:02x}{b:02x}'
            if c not in pal:
                pal.append(c)
            row += chr(48 + pal.index(c))
        rows.append(row)
    return {'p': pal, 'r': rows}


HELD = {'netherite_sword': 'item/netherite_sword', 'diamond_sword': 'item/diamond_sword', 'bow': 'item/bow_pulling_2', 'spear': 'item/netherite_spear_in_hand',
        'trident': 'entity/trident/trident', 'totem': 'item/totem_of_undying', 'end_crystal': 'item/end_crystal', 'golden_apple': 'item/golden_apple'}

# ---------------------------------------------------------------------------------------------- names

ITEM = {'totem': 'totem_of_undying', 'xp_bottle': 'experience_bottle', 'steak': 'cooked_beef', 'splash_healing': 'splash_potion.effect.healing', 'splash_strength': 'splash_potion.effect.strength',
        'splash_speed': 'splash_potion.effect.swiftness', 'splash_fire': 'splash_potion.effect.fire_resistance', 'potion_strength': 'potion.effect.strength', 'slow_arrow': 'tipped_arrow.effect.slow_falling'}
ENCHANT = dict(p='protection', bp='blast_protection', u='unbreaking', m='mending', ff='feather_falling', s='sharpness', fa='fire_aspect', sw='sweeping_edge', kb='knockback', e='efficiency', qc='quick_charge', ms='multishot')
EFFECT = dict(healing='instant_health', strength='strength', speed='speed', fire='fire_resistance', slow='slow_falling')


def names():
    meta = json.loads((GAME / 'versions' / VERSION / f'{VERSION}.json').read_text('utf-8'))
    objects = json.loads((GAME / 'assets/indexes' / f"{meta['assetIndex']['id']}.json").read_text('utf-8'))['objects']
    h = objects['minecraft/lang/es_mx.json']['hash']
    es, en = json.loads((GAME / 'assets/objects' / h[:2] / h).read_text('utf-8')), json.loads(read('lang/en_us.json'))
    both = lambda k: [es[k], en[k]]
    items = {}
    for i in [*FLAT, *SOLID]:
        k = ITEM.get(i, i)
        items[i] = both(next(x for x in (f'item.minecraft.{k}', f'block.minecraft.{k}') if x in en))
    return {'ITEMS': items, 'ENCHANTS': {k: both(f'enchantment.minecraft.{v}') for k, v in ENCHANT.items()}, 'EFFECTS': {k: both(f'effect.minecraft.{v}') for k, v in EFFECT.items()},
            'APPLIED': both('potion.whenDrank'), 'DAMAGE': both('attribute.name.attack_damage'), 'PACE': both('attribute.name.movement_speed')}


# ---------------------------------------------------------------------------------------------- the letters


def font(path):
    from fontTools.fontBuilder import FontBuilder
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    want = set(''.join(chr(c) for c in range(33, 127)) + '¡¿ñÑáéíóúüÁÉÍÓÚÜ×')
    glyphs, cmap, widths, k = {}, {}, {}, 128
    for p in json.loads(read('font/include/default.json'))['providers']:
        im = Image.open(io.BytesIO(read('textures/' + p['file'].split(':')[1]))).convert('RGBA')
        rows = p['chars']; cw, ch = im.width // len(rows[0]), im.height // len(rows); asc = p['ascent']
        a = np.asarray(im)[..., 3] > 0
        for j, row in enumerate(rows):
            for i, c in enumerate(row):
                if c not in want or c in cmap.values():
                    continue
                g = a[j * ch:(j + 1) * ch, i * cw:(i + 1) * cw]
                cols = np.nonzero(g.any(0))[0]; w = int(cols[-1]) + 1 if len(cols) else 0
                pen = TTGlyphPen(None); n = f'u{ord(c):04X}'
                for y in range(ch):
                    x = 0
                    while x < w:
                        if not g[y, x]:
                            x += 1; continue
                        e = x
                        while e < w and g[y, e]:
                            e += 1
                        t, b = (asc - y) * k, (asc - y - 1) * k
                        pen.moveTo((x * k, b)); pen.lineTo((x * k, t)); pen.lineTo((e * k, t)); pen.lineTo((e * k, b)); pen.closePath(); x = e
                glyphs[n] = pen.glyph(); cmap[n] = c; widths[n] = ((w + 1) * k, 0)
    empty = TTGlyphPen(None).glyph()
    glyphs.update({'.notdef': empty, 'space': empty}); widths.update({'.notdef': (4 * k, 0), 'space': (4 * k, 0)})
    fb = FontBuilder(8 * k, isTTF=True)
    fb.setupGlyphOrder(['.notdef', 'space', *cmap]); fb.setupCharacterMap({32: 'space', 160: 'space', **{ord(c): n for n, c in cmap.items()}})
    fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(widths); fb.setupHorizontalHeader(ascent=8 * k, descent=-2 * k)
    fb.setupNameTable({'familyName': 'Mine', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=8 * k, sTypoDescender=-2 * k, usWinAscent=10 * k, usWinDescent=2 * k); fb.setupPost()
    fb.font.flavor = 'woff2'; fb.save(path)
    return len(cmap)


if __name__ == '__main__':
    for f in OUT.glob('*'):
        f.unlink()
    for n, t in FLAT.items():
        (tex(t) if isinstance(t, str) else t).save(OUT / f'{n}.png', optimize=True)
    for n, (quads, pose, lights) in SOLID.items():
        for s in SIZES:
            draw(quads, pose, lights, s).save(OUT / f'{n}-{s}.png', optimize=True)
    # the glint is added to what is under it, multiplied by itself: done here, so that the page only adds
    g = np.asarray(Image.open(io.BytesIO(read('textures/misc/enchanted_glint_item.png'))).convert('RGB')).astype(float) / 255
    g = Image.fromarray(((g * 0.75) ** 2 * 255).round().astype('uint8'))
    tile = Image.new('RGB', (384, 384)); [tile.paste(g, (x, y)) for x in (0, 128, 256) for y in (0, 128, 256)]
    tile.resize((1536, 1536), Image.BILINEAR).crop((512, 512, 1024, 1024)).save(OUT / 'glint.webp', quality=90, method=6)  # smooth, and it still joins itself
    tex('gui/sprites/icon/search').save(OUT / 'search.png')
    js = 'Written by tools/vanilla.py from the game\'s own files.'
    (HERE / 'js/sprites.js').write_text(f'/** What the figures hold, pixel by pixel. {js} */\nexport default {json.dumps({n: pixels(tex(t)) for n, t in HELD.items()}, separators=(",", ":"))};\n', 'utf-8', newline='\n')
    (HERE / 'js/names.js').write_text(f'/** The official names, in Spanish and English. {js} */\n' + ''.join(f'export const {k} = {json.dumps(v, ensure_ascii=False)};\n' for k, v in names().items()), 'utf-8', newline='\n')
    try:
        print('letters:', font(HERE / 'assets/fonts/minecraft.woff2'))
    except ImportError:
        print('no fontTools: the font stays as it was')
    print('items:', len(FLAT), 'flat,', len(SOLID), 'solid')
