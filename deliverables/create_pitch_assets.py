from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase.pdfmetrics import stringWidth

OUT = Path(__file__).resolve().parent
PPT = OUT / 'HillRide_ASR_Project_Pitch.pptx'
PDF = OUT / 'HillRide_Customer_and_Operations_Flow.pdf'

FOREST = '243B30'
DEEP = '182A20'
LIME = 'D3F36B'
CREAM = 'F7F7F2'
PAPER = 'FFFFFF'
INK = '25332B'
MUTED = '68766C'
LINE = 'E1E7DC'
ORANGE = 'E38A59'
SAGE = 'E8EDDF'

def rgb(value):
    return RGBColor.from_string(value)

def add_rect(slide, x, y, w, h, fill, line=None, radius=False):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE,
                                   Inches(x), Inches(y), Inches(w), Inches(h))
    shape.fill.solid(); shape.fill.fore_color.rgb = rgb(fill)
    shape.line.fill.background() if line is None else None
    if line:
        shape.line.color.rgb = rgb(line); shape.line.width = Pt(1)
    if radius:
        try: shape.adjustments[0] = .12
        except Exception: pass
    return shape

def text(slide, value, x, y, w, h, size=16, color=INK, bold=False, font='Aptos',
         align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP, margin=0, italic=False):
    shape = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    frame = shape.text_frame; frame.clear(); frame.word_wrap = True
    frame.margin_left = frame.margin_right = Inches(margin)
    frame.margin_top = frame.margin_bottom = Inches(margin)
    frame.vertical_anchor = valign
    for i, line in enumerate(value.split('\n')):
        p = frame.paragraphs[0] if i == 0 else frame.add_paragraph()
        p.text = line; p.alignment = align
        p.space_after = Pt(3)
        p.font.name = font; p.font.size = Pt(size); p.font.bold = bold; p.font.italic = italic
        p.font.color.rgb = rgb(color)
    return shape

def add_footer(slide, number, dark=False):
    color = 'BBC7B7' if dark else '879286'
    text(slide, 'HILLRIDE  /  ASR DISTRICT PILOT', .52, 7.13, 6, .16, 7, color, True)
    text(slide, f'{number:02d}', 12.35, 7.08, .45, .2, 8, LIME if dark else FOREST, True, align=PP_ALIGN.RIGHT)

def base_slide(prs, title, kicker, dark=False):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    slide.background.fill.solid(); slide.background.fill.fore_color.rgb = rgb(DEEP if dark else CREAM)
    text(slide, kicker.upper(), .62, .42, 8, .22, 8, LIME if dark else '6B8051', True)
    text(slide, title, .62, .78, 12, .57, 27, PAPER if dark else INK, True, 'Aptos Display')
    add_footer(slide, len(prs.slides), dark)
    return slide

def card(slide, x, y, w, h, title, body, accent=LIME, dark=False, index=None):
    add_rect(slide, x, y, w, h, FOREST if dark else PAPER, radius=True)
    add_rect(slide, x, y, .055, h, accent)
    if index:
        text(slide, index, x+.2, y+.18, .48, .25, 10, accent, True)
        ty = y+.53
    else: ty = y+.22
    text(slide, title, x+.2, ty, w-.4, .45, 15, PAPER if dark else INK, True, 'Aptos Display')
    text(slide, body, x+.2, ty+.48, w-.4, h-(ty-y)-.55, 10.5, 'D7E0D4' if dark else MUTED)

def bullet_list(slide, items, x, y, w, size=13, color=INK, gap=.53, marker=LIME):
    for idx, item in enumerate(items):
        yy = y+idx*gap
        dot = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x), Inches(yy+.07), Inches(.11), Inches(.11))
        dot.fill.solid(); dot.fill.fore_color.rgb = rgb(marker); dot.line.fill.background()
        text(slide, item, x+.23, yy, w-.23, gap-.03, size, color)

def line(slide, x1, y1, x2, y2, color=FOREST, width=1.5):
    s = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    s.line.color.rgb = rgb(color); s.line.width = Pt(width)
    return s

def build_ppt():
    prs = Presentation(); prs.slide_width = Inches(13.333); prs.slide_height = Inches(7.5)
    # 1 — cover
    s = prs.slides.add_slide(prs.slide_layouts[6]); s.background.fill.solid(); s.background.fill.fore_color.rgb = rgb(DEEP)
    add_rect(s, 0, 5.75, 13.34, 1.75, FOREST)
    # Minimal Eastern Ghats ridgeline
    for x, y, w, h, c in [(7.2,2.45,2.65,3.3,'314B3A'),(9.1,1.7,3.5,4.05,'2A4233'),(10.8,3.2,2.35,2.55,'38513A')]:
        sh=s.shapes.add_shape(MSO_SHAPE.ISOSCELES_TRIANGLE, Inches(x), Inches(y), Inches(w), Inches(h)); sh.fill.solid(); sh.fill.fore_color.rgb=rgb(c); sh.line.fill.background()
    text(s, 'LOCAL MOBILITY  /  TOURISM  /  TRUST', .72, .68, 6, .25, 9, LIME, True)
    text(s, 'HILLRIDE', .72, 1.25, 6, .8, 43, PAPER, True, 'Aptos Display')
    text(s, 'ASR DISTRICT', .77, 2.08, 4, .4, 16, LIME, True)
    text(s, 'The hills are close.\nGetting around should be easy.', .77, 2.72, 6.3, 1.25, 25, PAPER, True, 'Aptos Display')
    text(s, 'A local bike and rider marketplace for Araku, Paderu,\nand nearby tourism circuits.', .8, 4.35, 5.6, .62, 13, 'D1DCCF')
    # Bike icon
    for cx in [9.25,11.48]:
        sh=s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(cx), Inches(4.45), Inches(.94), Inches(.94)); sh.fill.background(); sh.line.color.rgb=rgb(LIME); sh.line.width=Pt(3)
    line(s,9.72,4.9,10.45,4.05,LIME,3); line(s,10.45,4.05,11.9,4.9,LIME,3); line(s,9.72,4.9,11.48,4.9,LIME,3); line(s,10.45,4.05,10.95,4.9,LIME,3)
    text(s, 'PROJECT VISION  •  DECEMBER 2026', .77, 6.73, 5, .22, 8, 'D4DFD0', True)
    add_footer(s, 1, True)
    # 2 — problem
    s=base_slide(prs,'The last mile is the missing link.','01  /  THE OPPORTUNITY')
    text(s,'Visitors arrive ready to explore. Moving between local stays, viewpoints and attractions can still take time, planning and local coordination.',.7,1.55,11.8,.65,17,INK,False)
    card(s,.72,2.55,3.8,2.35,'Tourist friction','Unclear transport options after arrival make short, multi-stop trips harder to plan.',ORANGE,index='01')
    card(s,4.77,2.55,3.8,2.35,'Idle local supply','Residents own usable bikes, but lack a simple digital way to list, verify and find renters.',LIME,index='02')
    card(s,8.82,2.55,3.8,2.35,'Trust questions','Customers want to know bike condition, pickup details, route access and total cost before committing.', '79A6C7',index='03')
    add_rect(s,.72,5.35,11.9,.82,SAGE,radius=True)
    text(s,'FOUNDER’S MARKET OBSERVATION',.95,5.55,2.65,.18,8,'61764A',True)
    text(s,'Validate local availability, competitors and demand with ASR owners, tourism operators and visitors before launch.',3.45,5.48,8.75,.37,12,INK,True)
    # 3 — solution
    s=base_slide(prs,'One local platform. Two ways to travel.','02  /  THE SOLUTION',True)
    text(s,'HillRide brings local bike owners, customers and verified riders into one clear booking journey.',.72,1.55,10.9,.45,16,PAPER)
    card(s,.72,2.42,2.83,2.7,'DISCOVER','Browse local bikes by place, engine size, owner-reported mileage and daily rate.',LIME,True,'01')
    card(s,3.75,2.42,2.83,2.7,'CHOOSE','Ride yourself when eligible, or request a rider-assisted passenger trip.',ORANGE,True,'02')
    card(s,6.78,2.42,2.83,2.7,'VERIFY','Review pickup photos, bike condition, route notes and cancellation terms.', '79A6C7',True,'03')
    card(s,9.81,2.42,2.83,2.7,'GO','Get trip status, route sharing and destination suggestions in one place.',LIME,True,'04')
    text(s,'VISION',.78,5.65,1,.2,8,LIME,True)
    text(s,'Make local travel around ASR easier to discover, easier to book and easier to trust.',1.75,5.56,10.5,.45,17,PAPER,True,'Aptos Display')
    # 4 — customer flow
    s=base_slide(prs,'A booking journey built around confidence.','03  /  CUSTOMER EXPERIENCE')
    steps=[('01','Register','Phone + customer type; student/work details and stay location.'),('02','Choose a bike','Filter 100–500 cc bikes; compare rate and owner-reported km/l.'),('03','Inspect','Review bike details; capture a shared pickup condition record.'),('04','Choose service','Self ride or passenger trip with a verified rider.'),('05','Ride & share','Confirm pickup, view route suggestions and share trip status.')]
    xs=[.7,3.22,5.74,8.26,10.78]
    for i,(n,t,b) in enumerate(steps):
        card(s,xs[i],2.15,2.15,2.4,t,b,LIME if i%2==0 else ORANGE,index=n)
        if i<4: line(s,xs[i]+2.17,3.36,xs[i+1]-.08,3.36,'82956D',1.7)
    add_rect(s,.72,5.1,11.85,1.05,FOREST,radius=True)
    text(s,'CANCEL WINDOW',.98,5.32,1.65,.2,8,LIME,True)
    text(s,'Customer may cancel free for 5 minutes after booking. The app should show the countdown and exact policy before confirmation.',2.65,5.23,9.45,.45,12,PAPER)
    # 5 — ride mode and age guard
    s=base_slide(prs,'Choice without compromising road safety.','04  /  TWO BOOKING MODES')
    card(s,.75,1.72,5.75,2.55,'SELF RIDE','For eligible customers with the required valid licence. Verify identity, age, licence class, bike papers and handoff checklist.',LIME,index='A')
    card(s,6.8,1.72,5.75,2.55,'RIDER-ASSISTED','Book a passenger trip with a verified, appropriately licensed local rider. Confirm availability, passenger rules, fare and pickup in advance.',ORANGE,index='B')
    add_rect(s,.75,4.7,11.8,1.25,'F3EBDD',radius=True)
    text(s,'AGE GATE',1.0,4.94,1.15,.22,9,'92572F',True)
    text(s,'For 100–500 cc self-drive bikes, do not offer under-18 self-rental. India’s Motor Vehicles Act sets 18 as the general minimum driving age, with a narrow under-18 exception for motorcycles up to 50 cc. A rider-assisted trip is a passenger service and still needs local permit, insurance and child-safety review.',2.3,4.87,9.7,.65,11,INK)
    # 6 — trust and safety
    s=base_slide(prs,'Show the facts before the keys change hands.','05  /  TRUST, CONDITION & DAMAGE')
    card(s,.72,1.7,3.8,2.45,'Before pickup','Timestamped photos: body, tyres, lights, mirrors, odometer, fuel and existing marks. Both parties confirm the handoff.',LIME,index='01')
    card(s,4.77,1.7,3.8,2.45,'During the ride','Trip start/end check-in, optional live location sharing, emergency contact and clear roadside-support instructions.', '79A6C7',index='02')
    card(s,8.82,1.7,3.8,2.45,'After return','Compare against the pickup record. Any extra damage charge needs evidence, a transparent review and a way to dispute.',ORANGE,index='03')
    add_rect(s,.72,4.62,11.9,1.1,SAGE,radius=True)
    text(s,'CUSTOMER PROMISE',.98,4.88,2,.2,8,'63794B',True)
    text(s,'No surprise damage charge: show the condition record and the damage/fee policy before the customer confirms.',3.0,4.8,9.0,.42,14,INK,True)
    text(s,'Insurance, permits, liability wording and claim handling must be validated with local authorities and an insurer before launch.',.96,5.99,11.5,.25,9,MUTED)
    # 7 — destination strategy
    s=base_slide(prs,'Make the destination part of the product.','06  /  ASR TOURISM DISCOVERY',True)
    text(s,'Start with useful, local circuits—not a generic map full of pins.',.72,1.5,11,.4,16,PAPER)
    places=[('ARAKU VALLEY','Town loops • coffee • local culture'),('BORRA CAVES','Day-trip planning • access checks'),('PADERU','Town, viewpoints • hill routes'),('VANJANGI','Sunrise idea • advisory gate')]
    for i,(name,desc) in enumerate(places):
        x=.75+i*3.02
        add_rect(s,x,2.25,2.77,2.15,FOREST,radius=True)
        text(s,f'0{i+1}',x+.18,2.44,.42,.22,9,LIME,True)
        text(s,name,x+.18,2.87,2.4,.35,14,PAPER,True,'Aptos Display')
        text(s,desc,x+.18,3.38,2.38,.45,9,'D4DED1')
        text(s,'ROUTE + ACCESS STATUS',x+.18,4.06,2.3,.15,7,LIME,True)
    add_rect(s,.75,4.85,11.83,.9,'3A352A',radius=True)
    text(s,'LIVE ADVISORY',.98,5.11,1.4,.2,8,'F0B46A',True)
    text(s,'Vanjangi access was reported restricted after road damage in December 2026. Treat all route cards as ideas; check official/local access, weather and road status before dispatch.',2.45,5.04,9.75,.47,10,PAPER)
    text(s,'Product pieces: visual place cards • suggested circuits • estimated distance • road and closure status • rider/owner feedback • last-updated timestamp.',.8,6.15,11.7,.35,11,'D6DFD2')
    # 8 — owners
    s=base_slide(prs,'Turn local garage capacity into local income.','07  /  BIKE OWNER PARTNERS')
    card(s,.72,1.65,3.8,2.35,'JOIN','Phone-first partner registration; show the one-time fee before payment. Collect owner identity and payout details.',LIME,index='01')
    card(s,4.77,1.65,3.8,2.35,'LIST','Add any permitted and accepted bike from 100–500 cc, documents, service details, photos, pickup area and owner-reported mileage.', '79A6C7',index='02')
    card(s,8.82,1.65,3.8,2.35,'EARN','Set a transparent day rate. Display mileage as a fuel-use estimate, not a guarantee. Track booking and payout history.',ORANGE,index='03')
    add_rect(s,.72,4.58,11.9,1.12,SAGE,radius=True)
    text(s,'GARAGE STANDARD',.98,4.82,2.0,.2,8,'657A4C',True)
    text(s,'Document and condition review • safe bike handoff • helmets • clear rates • service history • prompt issue reporting.',2.75,4.75,9.2,.43,13,INK,True)
    text(s,'Partner joining fee and customer/owner commission are business decisions to validate in the pilot; no fee amount is assumed here.',.98,5.91,11.3,.22,9,MUTED)
    # 9 — economics
    s=base_slide(prs,'A simple model to validate with a small pilot.','08  /  BUSINESS MODEL')
    text(s,'REVENUE LEVERS',.75,1.63,3,.2,8,'6B8051',True)
    card(s,.75,2.05,3.75,2.25,'Partner onboarding','One-time local owner registration fee. Publish exact amount and inclusions upfront.',LIME)
    card(s,4.8,2.05,3.75,2.25,'Booking commission','A clearly disclosed platform fee from completed bike or rider-assisted bookings.', '79A6C7')
    card(s,8.85,2.05,3.75,2.25,'Optional add-ons','Helmet/accessory package, guided itinerary or local support where permitted.',ORANGE)
    add_rect(s,.75,4.77,11.85,1.12,FOREST,radius=True)
    text(s,'PRICE DISPLAY',.98,5.0,1.55,.2,8,LIME,True)
    text(s,'Owner-set rental price  +  owner-reported km/l  +  estimated route fuel budget  +  rider service fee (if selected)',2.62,4.96,9.45,.36,13,PAPER,True)
    text(s,'Keep fuel estimates labelled as estimates. Do not imply a mileage figure guarantees fuel use or bike condition.',.98,6.12,11.3,.25,9,MUTED)
    # 10 — product slices
    s=base_slide(prs,'Build the trust loop into every screen.','09  /  PRODUCT EXPERIENCE',True)
    items=[('CUSTOMER','Phone profile • student/work context • stay location • 3D bike preview • 5-min cancel • trip list'),('OWNER','Partner fee disclosure • documents • garage listings • condition photos • rate and mileage'),('RIDER','Verified profile • assigned trips • pickup checklist • route/share • incident help'),('ADMIN','Owner/bike review • permits • bookings • reports • safety incidents • fee and payout view')]
    for i,(a,b) in enumerate(items): card(s,.72+(i%2)*6.06,1.78+(i//2)*2.05,5.7,1.66,a,b,LIME if i in (0,3) else ORANGE,True)
    text(s,'MVP foundations',.82,6.0,1.45,.2,8,LIME,True)
    text(s,'Mobile-first • low-bandwidth screens • Telugu + English copy • verified photos • clear consent for location sharing',2.35,5.92,9.9,.4,12,PAPER)
    # 11 — launch
    s=base_slide(prs,'Pilot carefully. Expand from evidence.','10  /  FIRST 90 DAYS')
    phases=[('DAYS 0–30','VALIDATE','Interview visitors, local owners and tourism operators. Confirm permits, insurance, fee model and safe ride modes.'),('DAYS 31–60','PREPARE','Onboard a small owner cohort. Inspect bikes, create destination routes, set support and incident processes.'),('DAYS 61–90','PILOT','Run a controlled Araku–Paderu pilot. Review every booking, cancellation, route issue and damage claim.')]
    for i,(a,b,c) in enumerate(phases):
        x=.75+i*4.05
        add_rect(s,x,1.8,3.72,2.75,PAPER,radius=True)
        text(s,a,x+.22,2.06,3,.2,8,'6B8051',True)
        text(s,b,x+.22,2.42,3.2,.36,18,INK,True,'Aptos Display')
        text(s,c,x+.22,3.03,3.2,1.15,11,MUTED)
    add_rect(s,.75,5.05,11.82,.9,SAGE,radius=True)
    text(s,'VANJANGI GATE',.98,5.3,1.6,.2,8,'657A4C',True)
    text(s,'Do not dispatch based on a saved route alone. Confirm current local access and road conditions on the day.',2.67,5.22,9.2,.4,13,INK,True)
    # 12 — metrics
    s=base_slide(prs,'Measure trust and reliability—not downloads alone.','11  /  PILOT SCORECARD')
    metrics=[('Supply','Verified active bikes • owner activation • days listed'),('Demand','Search-to-book conversion • completed rides • repeat interest'),('Reliability','Pickup success • route changes • cancellations • support time'),('Safety','Condition records • incidents • claims • safety checks completed')]
    for i,(t,b) in enumerate(metrics): card(s,.72+(i%2)*6.05,1.8+(i//2)*1.78,5.7,1.42,t,b,LIME if i%2==0 else ORANGE)
    text(s,'Pilot decision',.78,5.66,1.4,.2,8,'6B8051',True)
    text(s,'Expand only when local supply, safe operations and customer trust work together.',2.3,5.55,9.6,.4,17,INK,True,'Aptos Display')
    # 13 — decision
    s=base_slide(prs,'The next move: prove the local operating model.','12  /  DECISIONS TO UNLOCK',True)
    bullet_list(s,['Choose the first service area and confirm local tourism/road access.','Meet 10–15 potential bike owners and price their onboarding honestly.','Confirm self-drive and rider-assisted permits, insurance and safety requirements.','Select one route set, one condition checklist and one incident-response partner.','Run a small controlled pilot; publish what the evidence says.'],.9,1.78,8.25,13,PAPER,.68,LIME)
    add_rect(s,9.65,1.85,2.72,3.6,FOREST,radius=True)
    text(s,'HILLRIDE',9.95,2.3,2.1,.3,15,LIME,True)
    text(s,'A local ride\nfor a local place.',9.95,2.95,2.05,1.1,22,PAPER,True,'Aptos Display')
    text(s,'ASR DISTRICT',9.95,4.62,2,.18,8,'D4DFD0',True)
    # 14 — sources and working assumptions
    s=base_slide(prs,'Sources & assumptions to validate.','APPENDIX  /  RESEARCH NOTES')
    text(s,'LOCAL DESTINATIONS',.75,1.55,3,.2,8,'6B8051',True)
    text(s,'Alluri Sitharama Raju District official tourism pages list regional attractions including Araku Valley, Borra Caves, Paderu and other forest/ecotourism areas.\n\nVanjangi access is treated as status-dependent: an ETV Andhra Pradesh report dated 9 Dec 2026 described temporary restrictions following road damage. Check current local instructions before dispatch.',.78,1.9,5.65,2.15,11,INK)
    text(s,'SAFETY / MARKET',6.9,1.55,3,.2,8,'6B8051',True)
    text(s,'India Code, Motor Vehicles Act 1988, Section 4: general minimum age is 18; narrow exception for motorcycle up to 50 cc. Do not enable self-drive of listed 100–500 cc bikes for under-18s.\n\nFounder observation about limited online rental availability in ASR is a hypothesis to test with local interviews and competitor research. Fees, permits, insurance, demand and economics are not yet confirmed.',6.93,1.9,5.65,2.5,11,INK)
    add_rect(s,.78,5.08,11.8,.85,SAGE,radius=True)
    text(s,'LINKS',1.0,5.33,.7,.18,8,'61764A',True)
    text(s,'allurisitharamaraju.ap.gov.in/tourism-2/  •  allurisitharamaraju.ap.gov.in/forest-tourism/  •  indiacode.nic.in (MV Act, Section 4)  •  ETV AP, 9 Dec 2026 Vanjangi access report (YouTube)',1.8,5.22,10.35,.48,8,INK)
    text(s,'Source access checked 27 Dec 2026. Route restrictions and requirements can change.',1.0,6.15,10.5,.25,9,MUTED)
    prs.save(PPT)

def wrap_lines(value, font, size, max_width):
    lines=[]; current=''
    for word in value.split():
        test=(current+' '+word).strip()
        if stringWidth(test,font,size) <= max_width: current=test
        else:
            if current: lines.append(current)
            current=word
    if current: lines.append(current)
    return lines

def pdf_box(c,x,y,w,h,title,body,fill='#FFFFFF',accent='#D3F36B',title_size=10,body_size=8):
    c.setFillColor(HexColor(fill)); c.setStrokeColor(HexColor('#DDE5D8')); c.roundRect(x,y,w,h,9,fill=1,stroke=1)
    c.setFillColor(HexColor(accent)); c.roundRect(x,y+h-8,w,8,4,fill=1,stroke=0)
    title_color = '#FFFFFF' if fill.upper() in ('#243B30', '#182A20') else '#243B30'
    c.setFillColor(HexColor(title_color)); c.setFont('Helvetica-Bold',title_size); c.drawString(x+10,y+h-24,title)
    c.setFillColor(HexColor('#617064')); c.setFont('Helvetica',body_size)
    yy=y+h-39
    for ln in wrap_lines(body,'Helvetica',body_size,w-20):
        if yy < y+8: break
        c.drawString(x+10,yy,ln); yy-=body_size+3

def pdf_arrow(c,x1,y1,x2,y2,color='#849C5D'):
    c.setStrokeColor(HexColor(color)); c.setFillColor(HexColor(color)); c.setLineWidth(1.5); c.line(x1,y1,x2,y2)
    import math
    a=math.atan2(y2-y1,x2-x1); L=6
    c.line(x2,y2,x2-L*math.cos(a-.55),y2-L*math.sin(a-.55)); c.line(x2,y2,x2-L*math.cos(a+.55),y2-L*math.sin(a+.55))

def pdf_header(c,title,sub,page):
    W,H=landscape(A4); c.setFillColor(HexColor('#182A20')); c.rect(0,H-65,W,65,fill=1,stroke=0)
    c.setFillColor(HexColor('#D3F36B')); c.setFont('Helvetica-Bold',8); c.drawString(34,H-25,'HILLRIDE  /  ASR DISTRICT')
    c.setFillColor(white); c.setFont('Helvetica-Bold',18); c.drawString(34,H-49,title)
    c.setFillColor(HexColor('#6F7E70')); c.setFont('Helvetica',7); c.drawString(34,18,sub)
    c.drawRightString(W-32,18,f'{page:02d}')
    return W,H

def build_pdf():
    W,H=landscape(A4); c=canvas.Canvas(str(PDF),pagesize=(W,H))
    # page 1 customer booking flow
    W,H=pdf_header(c,'Customer booking flow','Concept flow • account, booking, route, pickup and return',1)
    y_top=H-112
    boxes=[('1  Discover','Choose Araku / Paderu area, dates and destination.'),('2  Select bike','Compare 100–500 cc, day rate and owner-reported km/l.'),('3  Register gate','If no customer profile, save the selected bike and open phone-first registration.'),('4  View condition','Open the 360° preview and inspect the pickup checklist and existing marks.'),('5  Choose trip','Self ride (18+ + valid licence) OR passenger trip with verified rider.'),('6  Confirm','Show route, fee breakdown, safety terms and 5-minute free-cancel timer.')]
    bw=112; bh=90; gap=18; x0=30
    for i,(t,b) in enumerate(boxes):
        x=x0+i*(bw+gap); pdf_box(c,x,y_top-bh,bw,bh,t,b,fill='#FFFFFF' if i%2==0 else '#F0F4E8',title_size=8,body_size=7)
        if i<len(boxes)-1: pdf_arrow(c,x+bw+2,y_top-bh/2,x+bw+gap-3,y_top-bh/2)
    # branch modes
    branch_y=270
    pdf_box(c,248,branch_y,205,82,'SELF RIDE','Check age and licence class for the selected bike. Confirm vehicle papers, rate, handoff photos and safety gear.',fill='#EAF1DD',accent='#A4C66A',title_size=10,body_size=7.5)
    pdf_box(c,470,branch_y,205,82,'WITH VERIFIED RIDER','Customer travels as passenger. Confirm rider identity, availability, fare, pickup, passenger safety and guardian needs.',fill='#F3EBDD',accent='#E38A59',title_size=10,body_size=7.5)
    pdf_arrow(c,606,393,350,358); pdf_arrow(c,606,393,572,358)
    pdf_box(c,699,branch_y,115,82,'AFTER CONFIRM','Booking ID, pickup notes, condition handoff and trip-share controls.',fill='#FFFFFF',accent='#79A6C7',title_size=8,body_size=7)
    pdf_arrow(c,675,branch_y+40,692,branch_y+40)
    pdf_box(c,699,154,115,82,'FREE CANCEL','Cancel within 5 minutes. Show remaining time and state.',fill='#FFFFFF',accent='#E38A59',title_size=8,body_size=7)
    pdf_arrow(c,756,branch_y,756,243)
    c.setFillColor(HexColor('#667464')); c.setFont('Helvetica-Bold',8); c.drawString(32,78,'REQUIRED CHECK BEFORE SELF-RIDE')
    c.setFont('Helvetica',8); c.drawString(32,62,'Under-18 customers must not self-drive a 100–500 cc listing. Offer passenger service only where operator permits, insurance and safety rules are confirmed.')
    c.showPage()
    # page 2 interaction & state
    W,H=pdf_header(c,'Customer screen states & trust moments','What the app should explain at each high-confidence decision point',2)
    colx=[34,300,566]; cw=235; top=H-105
    groups=[('DISCOVERY',['Location search and pickup date','Horizontal bike carousel + 3D spin/drag','cc, category, rate, owner mileage estimate','Local place cards + route/advisory status']),('BEFORE CONFIRM',['Bike condition and existing damage record','Self drive vs rider-assisted passenger trip','Base rental + disclosed fees + fuel estimate','5-minute cancellation and support terms']),('DURING / AFTER',['Pickup photo/odometer/fuel handoff record','Explicit opt-in live location sharing','Trip status and emergency/help contact','Return record; evidence-based damage review'])]
    for i,(title,items) in enumerate(groups):
        x=colx[i]; pdf_box(c,x,top-48,cw,48,title,'',fill='#243B30',accent='#D3F36B',title_size=11)
        yy=top-70
        for j,item in enumerate(items):
            pdf_box(c,x,yy-54,cw,48,f'{j+1:02d}',item,fill='#FFFFFF',accent=['#D3F36B','#79A6C7','#E38A59'][i],title_size=8,body_size=8)
            yy-=64
    pdf_box(c,34,64,766,52,'PRICING LANGUAGE','Show owner-set rental rate separately from owner-reported km/l and any estimated fuel budget. Mileage is not a condition guarantee or exact real-world fuel promise.',fill='#E8EDDF',accent='#A4C66A',title_size=9,body_size=8)
    c.showPage()
    # page 3 ops flow
    W,H=pdf_header(c,'Owner, rider and incident operations','A clear operating loop for the ASR district pilot',3)
    # owner chain top
    labels=[('Owner joins','Fee disclosed\nbefore payment'),('Bike review','ID + documents\n+ safety check'),('Garage listing','Photos + cc + km/l\n+ owner day rate'),('Pickup handoff','Condition photos\n+ customer confirms')]
    x0=40; gap=22; bw=166; y=H-175
    for i,(t,b) in enumerate(labels):
        x=x0+i*(bw+gap); pdf_box(c,x,y,bw,83,t,b,fill='#FFFFFF',accent='#A4C66A' if i%2==0 else '#79A6C7',title_size=9,body_size=8)
        if i<3: pdf_arrow(c,x+bw+2,y+40,x+bw+gap-3,y+40)
    # incident path
    pdf_box(c,40,255,220,92,'Issue or crash reported','Customer/rider records time, photos, location and immediate safety needs. Call emergency services when needed.',fill='#F3EBDD',accent='#E38A59',title_size=10,body_size=8)
    pdf_box(c,315,255,220,92,'Evidence comparison','Compare pickup and return records. Preserve both parties’ notes. No automatic damage fee based on an unsupported claim.',fill='#FFFFFF',accent='#79A6C7',title_size=10,body_size=8)
    pdf_box(c,590,255,220,92,'Review and resolution','Human review, owner/customer response, insurer/authority process where applicable, documented outcome and appeal route.',fill='#EAF1DD',accent='#A4C66A',title_size=10,body_size=8)
    pdf_arrow(c,260,301,307,301); pdf_arrow(c,535,301,582,301)
    c.setFillColor(HexColor('#657366')); c.setFont('Helvetica',8)
    c.drawString(40,105,'Launch gate: verify local rental permits, rider service classification, insurance, helmets, licence checks, data/privacy and incident-response partners.')
    c.drawString(40,89,'Sources: India Code, Motor Vehicles Act 1988, Section 4; ASR District official tourism pages. Route access is advisory-dependent and must be rechecked before dispatch.')
    c.save()

if __name__ == '__main__':
    build_ppt(); build_pdf()
    print(PPT)
    print(PDF)
