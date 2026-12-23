"""Export independently rendered Canva PDF objects as positioned WebP layers.

Usage: python scripts/extract-canva-layers.py path/to/canva-export.pdf
Requires Pillow, pypdf and pypdfium2. The PDF remains outside the public site.
"""

import argparse
from io import BytesIO
from pathlib import Path
import re

from PIL import Image
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ContentStream
import pypdfium2 as pdfium


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'public/canva'
HTML = ROOT / 'public/collection/index-canva-floral.html'
SCALE = 4 / 3
LAYERS = {
    1: [('backdrop', 0, 3), ('portrait', 3, 4), ('title', 4, 6)],
    2: [('backdrop', 0, 3), ('envelope-body', 3, 4), ('flowers-left', 4, 5),
        ('flowers-base', 5, 7), ('wax-seal', 7, 8), ('flowers-right', 8, 9),
        ('title', 9, 15), ('envelope-caption', 15, 37)],
    4: [('backdrop', 0, 3), ('introduction', 3, 276), ('flowers', 276, 278),
        ('first-portrait', 278, 280), ('first-caption', 280, 303),
        ('second-portrait', 303, 305), ('second-caption', 305, 379), ('ampersand', 379, 381)],
    5: [('backdrop', 0, 3), ('rules', 3, 7), ('venue', 7, 8), ('flowers', 8, 12),
        ('title', 12, 17), ('schedule', 17, 278)],
    6: [('backdrop', 0, 3), ('reception', 3, 161), ('map-and-dress', 161, 418),
        ('polaroids', 418, 419), ('flowers', 419, 421), ('swatches', 421, 426)],
    7: [('backdrop', 0, 4), ('lower-frame', 4, 5), ('flowers-top', 5, 7),
        ('upper-frame', 7, 8), ('upper-portrait', 8, 9), ('lower-portrait', 9, 10),
        ('title', 10, 25), ('story-copy', 25, 248), ('flowers-bottom', 248, 250)],
    8: [('backdrop', 0, 3), ('story-frame', 3, 4), ('story-portrait', 4, 5),
        ('story-copy', 5, 278), ('flowers', 278, 279), ('gallery-main', 279, 280),
        ('gallery-thumbs', 280, 281), ('gallery-controls', 281, 286)],
    9: [('backdrop', 0, 3)],
}
# The opened envelope is a PDF transparency group containing nine authored elements.
LETTER_GROUPS = [
    ('envelope-body', '/X6'), ('letter-paper', '/X8'), ('letter-flowers-top', '/X10'),
    ('letter-flowers-bottom', '/X12'), ('letter-tassel', '/X14'),
    ('letter-monogram', '/X16'), ('letter-label', '/X19'),
    ('letter-title', '/X21'), ('letter-message', '/X22'),
]


def render(document, number, first, end):
    page = document[number - 1]
    objects = list(page.get_objects(max_depth=1))
    for index, obj in reversed(list(enumerate(objects))):
        if not first <= index < end:
            page.remove_obj(obj)
    bitmap = page.render(
        scale=SCALE, rev_byteorder=True, fill_color=(0, 0, 0, 0),
        force_bitmap_format=pdfium.raw.FPDFBitmap_BGRA,
    )
    return bitmap.to_pil().convert('RGBA').copy()


def letter_element(source, resource):
    reader = PdfReader(BytesIO(source))
    writer = PdfWriter(clone_from=reader)
    page = writer.pages[2]
    form = next(ref.get_object() for ref in page['/Resources']['/XObject'].values()
                if ref.get_object()['/Subtype'] == '/Form')
    stream = ContentStream(form, writer)
    groups, group, depth = [], [], 0
    for arguments, operator in stream.operations:
        group.append((arguments, operator))
        if operator == b'q':
            depth += 1
        if operator == b'Q':
            depth -= 1
            if depth == 0:
                groups.append(group)
                group = []
    matching = [group for group in groups
                if any(op == b'Do' and args[0] == resource for args, op in group)]
    if len(matching) != 1:
        raise ValueError(f'Expected one Canva object for {resource}, got {len(matching)}')
    stream.operations = matching[0]
    form.set_data(stream.get_data())
    isolated = BytesIO()
    writer.write(isolated)
    document = pdfium.PdfDocument(isolated.getvalue())
    return render(document, 3, 3, 4)


def save_layer(picture, number, name):
    bounds = picture.getchannel('A').getbbox()
    if bounds is None:
        return ''
    left, top, right, bottom = bounds
    source = f'layers/{number:02}-{name}.webp'
    crop = picture.crop(bounds)
    crop.save(ASSETS / source, 'WEBP', lossless=name != 'backdrop' and name not in {'portrait','first-portrait','second-portrait','upper-portrait','lower-portrait','story-portrait','gallery-main','gallery-thumbs'}, quality=92, method=6)
    left_pc, top_pc = 100 * left / picture.width, 100 * top / picture.height
    width_pc = 100 * crop.width / picture.width
    loading = 'eager' if number <= 3 else 'lazy'
    return (f'      <img class="layer" data-layer="{name}" src="../canva/{source}" '
            f'width="{crop.width}" height="{crop.height}" alt="" loading="{loading}" '
            f'style="--x:{left_pc:.5f}%;--y:{top_pc:.5f}%;--w:{width_pc:.5f}%">')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf', type=Path)
    source = parser.parse_args().pdf.read_bytes()
    document = pdfium.PdfDocument(source)
    if len(document) != 9:
        raise ValueError('This layout requires the nine-page Floral Velvet source PDF.')
    (ASSETS / 'layers').mkdir(exist_ok=True)
    html = HTML.read_text(encoding='utf-8')
    for number in range(1, 10):
        if number == 3:
            parts = [save_layer(render(pdfium.PdfDocument(source), number, 0, 3), number, 'backdrop')]
            parts += [save_layer(letter_element(source, resource), number, name)
                      for name, resource in LETTER_GROUPS]
        else:
            count = len(list(document[number - 1].get_objects(max_depth=1)))
            if count != LAYERS[number][-1][2]:
                raise ValueError(f'The object layout on page {number} has changed ({count} objects).')
            parts = [save_layer(render(pdfium.PdfDocument(source), number, start, end), number, name)
                     for name, start, end in LAYERS[number]]
        markup = '\n'.join(part for part in parts if part)
        start, end = f'<!-- canva-layers:{number} -->', f'<!-- /canva-layers:{number} -->'
        pattern = re.escape(start) + r'.*?' + re.escape(end)
        html, replacements = re.subn(pattern, lambda _: f'{start}\n{markup}\n      {end}', html, flags=re.S)
        if replacements != 1:
            raise ValueError(f'Layer markup marker missing for page {number}.')
    HTML.write_text(html, encoding='utf-8')


if __name__ == '__main__':
    main()
