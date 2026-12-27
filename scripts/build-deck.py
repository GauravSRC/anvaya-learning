"""Run from the repository root. See submission/source/README.md."""
from pathlib import Path
from pptx import Presentation
from pptx.util import Pt
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.dml.color import RGBColor
from PIL import Image
import sys
from datetime import datetime, timezone
import pymupdf as pdf

S = Path('submission')
G = S/'media/gallery'
notes = (S/'PITCH_NOTES.md').read_text(encoding='utf8').split('\n## ')[1:]
out = Presentation()
out.slide_width, out.slide_height = Pt(960), Pt(540)
out.core_properties.author = 'Gaurav Singh'
out.core_properties.last_modified_by = 'Anvaya'
out.core_properties.created = out.core_properties.modified = datetime.now(timezone.utc)
out.core_properties.title = 'Anvaya — Make reasoning visible'
ink, dark, green, mint, cream = '102F3F','0B303B','006C63','83EBD3','FAFAF6'
soft, warm, white, muted, pale, gold = 'DFF3ED','FFF0D6','FFFFFF','425F6B','BEDBD9','FFBF5B'
repo = 'https://github.com/GauravSRC/anvaya-learning'
site = 'https://anvaya-learning.vercel.app'
def rgb(c):
    return RGBColor.from_string(c)
def block(x,y,w,h,c,ellipse=False):
    a=s.shapes.add_shape(MSO_SHAPE.OVAL if ellipse else MSO_SHAPE.RECTANGLE,*map(Pt,(x,y,w,h)))
    a.fill.solid()
    a.fill.fore_color.rgb=rgb(c)
    a.line.fill.background()
    a.shadow.inherit=False
    return a
def tx(x,y,w,h,string,size=22,c=ink,bold=False,center=False,url=None,font='Segoe UI'):
    a=s.shapes.add_textbox(*map(Pt,(x,y,w,h)))
    a.name=string[:55]
    f=a.text_frame
    f.margin_top=f.margin_bottom=f.margin_left=f.margin_right=0
    f.vertical_anchor=MSO_ANCHOR.MIDDLE
    f.word_wrap=True
    f.auto_size=MSO_AUTO_SIZE.NONE
    p=f.paragraphs[0]
    p.alignment=PP_ALIGN.CENTER if center else PP_ALIGN.LEFT
    p.space_after=p.space_before=Pt(0)
    p.line_spacing=1.0
    p.text=string.replace('\n','\v')
    for r in p.runs:
        r.font.name=font
        r.font.size=Pt(size)
        r.font.bold=bold
        r.font.color.rgb=rgb(c)
    if url:a.click_action.hyperlink.address=url
    return a
def shot(idx,crop,x,y,w,alt):
    # Native PowerPoint picture crops preserve the uncropped UI for editing.
    left,top,width,height=crop
    img=s.shapes.add_picture(str(next(G.glob(idx+'-*.png'))),Pt(x),Pt(y),Pt(w),Pt(w*height/width))
    img.crop_left=left/1440
    img.crop_top=top/940
    img.crop_right=1-(left+width)/1440
    img.crop_bottom=1-(top+height)/940
    img._element.nvPicPr.cNvPr.set('descr',alt)
def page(n,tag,title,foot,night=False):
    global s
    s=out.slides.add_slide(out.slide_layouts[6])
    s.background.fill.solid()
    s.background.fill.fore_color.rgb=rgb(dark if night else cream)
    block(44,36,27,4,gold if night else 'DC8D25')
    tx(82,24,780,25,tag.upper(),13,mint if night else green,True)
    if title:tx(42,60,883,64,title,36,white if night else ink,True)
    tx(44,493,815,24,foot,12,pale if night else muted,True)
    tx(853,493,68,24,f'{n:02d}   /   08',12,pale if night else muted,True,True)
    s.notes_slide.notes_text_frame.text=notes[n-1].strip()
def pill(x,y,label,fill,fg=ink):
    block(x,y,39,39,fill,True)
    tx(x,y-1,39,39,label,19,fg,True,True)

page(1,'ConstructEd 2026    /    Understand and Diagnose','', 'Gaurav Singh     /     Industrial Chemistry     /     IIT (BHU)',True)
tx(40,89,495,100,'Anvaya',78,white,True)
tx(43,196,480,120,'Make reasoning\nvisible.',48,mint,True)
tx(45,344,438,96,'An English and Hindi chemistry lab that tests why a learner chose an answer.',23,white)
shot('01',(760,158,559,458),506,110,420,'Overview of the reversible reaction illustrated in Anvaya')
tx(508,453,414,26,'anvaya-learning.vercel.app',16,mint,True,True,site)

page(2,'01     /     The educational blind spot','Both learners got the answer right.','Fictional examples from question D01     /     Closed vessel at equilibrium')
tx(44,133,866,62,'“Both amounts stay steady.”',33,green,True)
for i,(tag,q,action) in enumerate([('A','“The reactions\nhave stopped.”','Ask about individual events.'),('B','“Both concentrations\nmust match.”','Ask about the two meters.')]):
    x=44+i*449
    block(x,222,423,231,soft if not i else warm)
    pill(x+23,241,tag,white)
    tx(x+77,242,300,33,'Fictional explanation',15,muted,True)
    tx(x+23,285,391,89,q,26,ink,True)
    tx(x+23,390,391,41,action,19,green,True)

page(3,'02     /     Learner journey','Record the prediction before the reveal.','The report keeps the original words, prediction, observation and revision together.')
for i,(tag,steps,ex) in enumerate([
 ('LEARNER','1   Answer\n2   Give a reason','“Both reactions have stopped.”'),
 ('LAB + LEARNER','3   Select a probe\n4   Predict','“The detector will count no events.”'),
 ('MODEL','5   Observe','The simulation shows two positive rates.')]):
    x=44+i*295
    block(x,145,279,195,[white,soft,warm][i])
    tx(x+16,154,248,25,tag,13,green,True)
    tx(x+16,180,257,80,steps,21,ink,True)
    tx(x+16,257,246,68,ex,17,muted)
block(44,358,869,105,dark)
tx(64,368,400,38,'6   Revise',21,mint,True)
tx(64,408,367,38,'Explain the change in your thinking.',16,white)
tx(465,368,426,38,'7   Transfer',21,mint,True)
tx(465,408,443,38,'Could a labelled atom turn up in a dimer?',16,white)

page(4,'03     /     Diagnostic rule','Which question separates the ideas?','The learner selects the reason. Local practice keeps free text for review.',True)
for x,label in [(45,'SELECTED REASON'),(340,'NEXT QUESTION'),(655,'POSSIBLE READINGS')]:
    tx(x,147,262,24,label,14,pale,True)
for row,(reason,probe,pair) in enumerate([
    ('Reactions\nhave stopped','Count conversion\nevents','None  /  Events in\nboth directions'),
    ('Concentrations\nmust match','Compare the two\nmeters','Move together  /\nStay different')]):
    y=183+row*118
    for j,(x,w,label) in enumerate([(44,246,reason),(337,269,probe),(652,263,pair)]):
        block(x,y,w,100,'174653' if j!=1 else [mint,gold][row])
        tx(x+12,y+1,w-24,95,label,20,white if j!=1 else dark,True,True)
    for x in [292,606]:tx(x,y,44,100,'→',28,white,True,True)
tx(45,426,874,44,'Choose the probe that separates the most pairs of candidate explanations.',18,mint,True)

page(5,'04     /     The equilibrium experiment','Equal rates, different concentrations.','Actual lab traces     /     A₂ ⇌ 2 A     /     1 L, fixed temperature, Q = K = 4     /     Illustrative elementary model')
for j,(label,value,id) in enumerate([('Extent rates','Both 0.4 mol L⁻¹ s⁻¹','05'),('Concentrations','1 and 2 mol/L','06')]):
    x=44+j*447
    tx(x,136,419,31,label,17,muted,True)
    tx(x,164,430,45,value,26,green,True)
    shot(id,(334,342,772,396),x,210,425,label+' as functions of time from 0 to 10 seconds')
tx(44,437,885,38,'A catalyst speeds up both directions. The equilibrium composition stays the same.',17,ink,True)

page(6,'05     /     Teaching decisions','What would you teach tomorrow?','Synthetic classroom     /     Each transfer result covers one problem. Written explanations need human review.')
for i,(k,t,body) in enumerate([
    ('A','Extend','Sketch a conversion in each direction.'),
    ('B','Revisit','Compare rates and concentrations, then trace a labelled atom.'),
    ('C','Clarify','Ask what “balanced” means before assigning a label.')]):
    y=148+i*112
    pill(44,y,k,[soft,warm,'E4E9EF'][i])
    tx(98,y-3,321,37,t,22,green,True)
    tx(98,y+32,330,73,body,17,ink)
block(448,142,470,318,soft)
tx(468,153,431,44,'Fictional report  /  Sample A',18,green,True)
shot('10',(302,533,836,354),464,218,438,'Sample A chose a detector prediction and then supported a transfer answer')

page(7,'06     /     Evidence and limits','Did the rules reproduce the labels?','First replay     /     evaluation/results/first.json     /     Human review of the references is pending.')
tx(44,126,871,39,'Agreement with authored synthetic labels',21,green,True)
for i,(n,t) in enumerate([('24 / 24','Development'),('36 / 36','Held out'),('13 / 36','Held-out labels were non-specific')]):
    x=44+i*294
    block(x,179,279,134,soft if i<2 else warm)
    tx(x+16,181,245,71,n,39,ink,True)
    tx(x+16,248,247,58,t,17,ink,True)
tx(44,325,878,64,'The workflow sees a reason and a prediction. The answer-only baseline gets neither. This checks rule consistency.',20,muted)
block(44,406,869,68,dark)
tx(57,409,842,60,'23 unit tests passed   •   9 browser journeys passed\n0 live Gemini calls   •   No human pilot or learning outcomes',17,white,True,True)

page(8,'07     /     Reproduce it','Change the reason. Watch the test change.','ConstructEd 2026    /    Gaurav Singh    /    AI-assisted development and materials',True)
tx(44,141,877,53,'anvaya-learning.vercel.app/learn',33,mint,True,url=site+'/learn')
tx(45,196,827,36,'github.com/GauravSRC/anvaya-learning',20,white,True,url=repo)
for i,(a,d) in enumerate([('01   Try D01','Choose a reason'),('02   Inspect','Export the report'),('03   Replay','npm run benchmark')]):
    x=44+296*i
    block(x,269,278,91,'174653')
    tx(x+16,277,245,37,a,20,gold,True)
    tx(x+16,313,252,33,d,17,white,True)
tx(44,385,880,77,'Next, ask bilingual chemistry reviewers to challenge the choices and labels. Then observe 3–5 consenting adults using the lab.',21,white)

ppt=S/'PITCH.pptx'
out.save(str(ppt))
if '--pptx-only' in sys.argv:sys.exit()
import win32com.client
app=win32com.client.DispatchEx('PowerPoint.Application')
pres=app.Presentations.Open(str(ppt.resolve()),True,False,False)
try:
    for i,slide in enumerate(pres.Slides,1):
        for shape in slide.Shapes:
            if shape.HasTextFrame and shape.TextFrame.HasText:
                r=shape.TextFrame.TextRange
                if r.BoundHeight>shape.Height+5 or r.BoundWidth>shape.Width+4:
                    print('Check',i,str(shape.Name).encode('ascii','replace'),round(r.BoundHeight),round(shape.Height))
    pres.SaveAs(str((S/'PITCH.pdf').resolve()),32)
finally:
    pres.Close()
doc=pdf.open(S/'PITCH.pdf')
assert len(doc)==8
sheet=Image.new('RGB',(1300,1490),'#BBD1CF')
qc=Path('.tools/deck')
qc.mkdir(exist_ok=True,parents=True)
for i,page in enumerate(doc):
    assert abs(page.rect.width/page.rect.height-16/9)<.001
    pm=page.get_pixmap(matrix=pdf.Matrix(1.5,1.5))
    im=Image.frombytes('RGB',(pm.width,pm.height),pm.samples)
    im.save(qc/f'{i+1}.png')
    sheet.paste(im.resize((640,360),Image.Resampling.LANCZOS),(6+i%2*648,8+i//2*370))
sheet.save(S/'PITCH_CONTACT_SHEET.png')
print('Finished',len(doc),'pages')
