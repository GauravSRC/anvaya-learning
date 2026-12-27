"""Validate the release artifacts. --package rebuilds only the allowlisted ZIP."""
from pathlib import Path
import json
import os
import re
import subprocess
import sys
from zipfile import ZipFile, ZIP_DEFLATED
from PIL import Image
import pymupdf as pdf
from pptx import Presentation

s = Path('submission')
g = s/'media/gallery'
pics = sorted(g.glob('*.png'))
assert len(pics) == len({p.read_bytes() for p in pics}) == 12
for p in pics + list((s/'media').glob('*.png')):
    with Image.open(p) as image:
        assert image.format == 'PNG' and p.stat().st_size < 5_000_000
        target = ((1200, 800) if 'thumbnail' in p.name else (1280, 640) if 'social' in p.name
                  else (780, 1688) if 'mobile' in p.name else (2160, 1410))
        assert image.size == target, p
        image.verify()
assert len(list((s/'SCREENSHOTS').glob('*.png'))) == 7
deck = Presentation(s/'PITCH.pptx')
assert len(deck.slides) == 8
assert abs(deck.slide_width / deck.slide_height - 16 / 9) < 0.001
for slide in deck.slides:
    assert sum(bool(sh.has_text_frame and sh.text) for sh in slide.shapes) >= 5
    assert len(slide.notes_slide.notes_text_frame.text) > 200
for name, count in [('PITCH', 8), ('ONE_PAGE_SUMMARY', 1)]:
    with pdf.open(s/(name+'.pdf')) as doc:
        assert len(doc) == count
        for page in doc:
            assert len(page.get_text()) > 120
            assert all(len(doc.extract_font(f[0])[-1]) for f in page.get_fonts())
            if count > 1:
                assert abs(page.rect.width/page.rect.height-16/9) < 0.001
        assert sum(len(page.get_links()) for page in doc) >= 3

probe = json.loads(subprocess.check_output([os.getenv('FFPROBE', 'ffprobe'), '-v','error',
    '-show_streams','-of','json',str(s/'DEMO_FINAL.mp4')]))
v, = probe['streams']
assert (v['codec_name'],v['pix_fmt'],v['width'],v['height']) == ('h264','yuv420p',1920,1080)
assert float(v['duration']) == 180
caps = re.findall(r'(\d\d:\d\d:\d\d),000 --> (\d\d:\d\d:\d\d),000', (s/'DEMO_FINAL.srt').read_text(encoding='utf8'))
assert len(caps) == 25 and caps[0][0]=='00:00:00' and caps[-1][1]=='00:03:00'
assert all(caps[i][1] == caps[i+1][0] for i in range(len(caps)-1))

story = (s/'DEVPOST.md').read_text(encoding='utf8').split('<!-- START STORY -->')[1].split('<!-- END STORY -->')[0]
assert 650 <= len(story.split()) <= 950
fields = (s/'COPY_PASTE_SHORT_FIELDS.md').read_text(encoding='utf8').splitlines()
title,pitch,tags = fields[2], fields[6], fields[10].split(', ')
assert 0 < len(title) <= 60 and 0 < len(pitch) <= 200 and 10 <= len(tags) <= 18
assert all(0 < len(t) <= 64 for t in tags)
print('Title, pitch, tags, story tokens',len(title),len(pitch),len(tags),len(story.split()))
packet = s/'JUDGES_PACKET.zip'
allowed = [s/'PITCH.pdf',s/'ONE_PAGE_SUMMARY.pdf',s/'source/EVALUATION.txt',pics[3],pics[4],pics[9]]
if '--package' in sys.argv:
    with ZipFile(packet,'w',ZIP_DEFLATED) as z:
        for file in allowed:
            z.write(file,file.name)
with ZipFile(packet) as z:
    assert z.testzip() is None and z.namelist()==[x.name for x in allowed]
    for file in allowed:
        assert file.read_bytes() == z.read(file.name)
assert packet.stat().st_size < 35_000_000
print('Validated deck, brief, media and ZIP.',packet.stat().st_size,'bytes')
