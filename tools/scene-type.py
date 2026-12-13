"""Optional offline generation of the inscription worker font.

    pip install fonttools brotli
    python3 tools/scene-type.py

The original OFL subset remains the fallback. The worker uses the same
outlines for the small set of captions painted by materials.js. The
facsimiles on the double leaves, tablets and seals never use this font.
"""
import io
from pathlib import Path
from subprocess import check_output

from fontTools import subset
from fontTools.ttLib import TTFont

base = Path(__file__).resolve().parent.parent
if (base / 'dist/words.js').is_file():
    base = base / 'dist'
code = """
import {couplets,encomium,outerHuangji} from './words.js'
process.stdout.write([...couplets.slice(4).flat(),...encomium,...outerHuangji,'千秋亭萬春亭'].join(''))
"""
chars = check_output(['node', '--input-type=module', '-e', code], cwd=base, encoding='utf8')
points = set(map(ord, chars))
original = TTFont(base / 'kai.ttf', recalcTimestamp=False)
subset_font = TTFont(base / 'kai.ttf', recalcTimestamp=False)
if not points.issubset(original.getBestCmap()):
    raise ValueError('Missing source characters: ' + ''.join(map(chr, points - set(original.getBestCmap()))))
options = subset.Options()
options.name_IDs = ['*']
options.name_languages = ['*']
cut = subset.Subsetter(options)
cut.populate(text=chars)
cut.subset(subset_font)
subset_font.flavor = 'woff2'
out = io.BytesIO()
subset_font.save(out)
check = TTFont(io.BytesIO(out.getvalue()))
for codepoint in sorted(points):
    a, b = (f.getBestCmap()[codepoint] for f in (original, check))
    for f, g in [(original, a), (check, b)]:
        if f['glyf'][g].isComposite():
            raise ValueError('Unexpected composite character ' + chr(codepoint))
    glyph = lambda f, g: (f['hmtx'][g], f['glyf'][g].getCoordinates(f['glyf']))
    if glyph(original, a) != glyph(check, b):
        raise ValueError('Changed character ' + chr(codepoint))
(base / 'assets/scene-type.woff2').write_bytes(out.getvalue())
print('Verified', len(points), 'glyphs and their metrics in', len(out.getvalue()), 'bytes')
