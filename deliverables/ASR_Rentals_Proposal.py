from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer,
                                Table, TableStyle, PageBreak, KeepTogether, Flowable)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from pathlib import Path

OUT = Path(__file__).with_name('HillRide_Capstone_Project_Proposal.pdf')
PAGE_W, PAGE_H = A4
GREEN = HexColor('#31533B')
LIME = HexColor('#D8EF8B')
INK = HexColor('#1D2820')
MUTED = HexColor('#647167')
PALE = HexColor('#F2F5EF')
LINE = HexColor('#D9E1D7')

font_regular = r'C:\Windows\Fonts\arial.ttf'
font_bold = r'C:\Windows\Fonts\arialbd.ttf'
font_italic = r'C:\Windows\Fonts\ariali.ttf'
if Path(font_regular).exists():
    pdfmetrics.registerFont(TTFont('Arial', font_regular))
    pdfmetrics.registerFont(TTFont('Arial-Bold', font_bold))
    pdfmetrics.registerFont(TTFont('Arial-Italic', font_italic))
    REG, BOLD, ITALIC = 'Arial', 'Arial-Bold', 'Arial-Italic'
else:
    REG, BOLD, ITALIC = 'Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique'

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='CoverTitle', fontName=BOLD, fontSize=31, leading=36, textColor=colors.white, spaceAfter=7))
styles.add(ParagraphStyle(name='CoverSub', fontName=REG, fontSize=12, leading=17, textColor=HexColor('#E5ECDD')))
styles.add(ParagraphStyle(name='H1x', fontName=BOLD, fontSize=17, leading=21, textColor=GREEN, spaceBefore=2, spaceAfter=8))
styles.add(ParagraphStyle(name='H2x', fontName=BOLD, fontSize=10.5, leading=13, textColor=GREEN, spaceBefore=5, spaceAfter=4))
styles.add(ParagraphStyle(name='Bodyx', fontName=REG, fontSize=8.5, leading=12.2, textColor=INK, spaceAfter=5))
styles.add(ParagraphStyle(name='Smallx', fontName=REG, fontSize=7.5, leading=10, textColor=INK))
styles.add(ParagraphStyle(name='Tinyx', fontName=REG, fontSize=6.8, leading=8.5, textColor=INK))
styles.add(ParagraphStyle(name='Labelx', fontName=BOLD, fontSize=7, leading=9, textColor=MUTED))
styles.add(ParagraphStyle(name='CellHead', fontName=BOLD, fontSize=7.2, leading=9, textColor=colors.white))
styles.add(ParagraphStyle(name='Callout', fontName=BOLD, fontSize=9, leading=13, textColor=GREEN, backColor=PALE, borderPadding=8, spaceBefore=5, spaceAfter=7))
styles.add(ParagraphStyle(name='Centerx', fontName=BOLD, fontSize=8.3, leading=11, alignment=TA_CENTER, textColor=GREEN))

def P(text, style='Bodyx'):
    return Paragraph(text, styles[style])

class DownArrow(Flowable):
    def __init__(self, label='', height=10):
        super().__init__()
        self.label = label
        self.width = 58*mm
        self.height = height

    def wrap(self, availWidth, availHeight):
        self.width = availWidth
        return availWidth, self.height

    def draw(self):
        canvas = self.canv
        canvas.saveState()
        canvas.setStrokeColor(GREEN)
        canvas.setFillColor(GREEN)
        canvas.setLineWidth(1)
        x = self.width / 2
        canvas.line(x, self.height-1, x, 3)
        canvas.line(x, 3, x-3, 7)
        canvas.line(x, 3, x+3, 7)
        if self.label:
            canvas.setFont(BOLD, 8)
            canvas.drawString(x+6, 3, self.label)
        canvas.restoreState()

def table(rows, widths, header=True, font='Smallx', padding=5):
    data=[]
    for ri,row in enumerate(rows):
        data.append([P(str(c), 'CellHead' if header and ri==0 else font) for c in row])
    t=Table(data, colWidths=widths, repeatRows=1 if header else 0, hAlign='LEFT')
    cmds=[('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),padding),('RIGHTPADDING',(0,0),(-1,-1),padding),('TOPPADDING',(0,0),(-1,-1),padding),('BOTTOMPADDING',(0,0),(-1,-1),padding),('GRID',(0,0),(-1,-1),0.35,LINE)]
    if header: cmds += [('BACKGROUND',(0,0),(-1,0),GREEN),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,PALE])]
    t.setStyle(TableStyle(cmds)); return t

def bullet(text): return P('&bull;&nbsp; '+text, 'Bodyx')

def page_decor(canvas, doc):
    canvas.saveState()
    if doc.page == 1:
        canvas.setFillColor(GREEN); canvas.rect(0, PAGE_H-51*mm, PAGE_W, 51*mm, fill=1, stroke=0)
        canvas.setFillColor(LIME); canvas.rect(0, PAGE_H-52*mm, PAGE_W, 1.5*mm, fill=1, stroke=0)
    else:
        canvas.setStrokeColor(LINE); canvas.setLineWidth(.5); canvas.line(18*mm, 15*mm, PAGE_W-18*mm, 15*mm)
        canvas.setFont(REG,7); canvas.setFillColor(MUTED)
        canvas.drawString(18*mm, 10*mm, 'HILLRIDE  |  CAPSTONE PROJECT PROPOSAL')
        canvas.drawRightString(PAGE_W-18*mm, 10*mm, f'{doc.page}')
    canvas.restoreState()

class Doc(BaseDocTemplate):
    def __init__(self, path):
        super().__init__(str(path), pagesize=A4, leftMargin=18*mm, rightMargin=18*mm, topMargin=17*mm, bottomMargin=20*mm, title='HillRide Capstone Project Proposal', author='HillRide Project Team')
        frame=Frame(self.leftMargin,self.bottomMargin,self.width,self.height,id='normal',leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0)
        self.addPageTemplates([PageTemplate(id='all',frames=frame,onPage=page_decor)])

story=[]
story += [Spacer(1,10*mm), P('HILLRIDE', 'CoverTitle'), P('Local bike rentals for hill country journeys', 'CoverSub'), Spacer(1,12*mm)]
meta=[['PROJECT DOMAIN','WEB APPLICATION / MOBILITY'],['PROJECT TYPE','CAPSTONE PROJECT PROPOSAL'],['SUBMISSION DATE','28 December 2026'],['COLLEGE / DEPARTMENT','To be confirmed'],['TEAM NAME','To be confirmed'],['MENTOR','To be confirmed']]
for label,value in meta:
    story.append(P(label,'Labelx')); story.append(P(value,'Bodyx')); story.append(Spacer(1,1.2*mm))
story += [Spacer(1,5*mm), P('A practical platform concept connecting visitors with locally listed bikes, trip booking, and ride operations around Araku and nearby hill destinations.', 'Bodyx'), Spacer(1,7*mm)]
story += [P('TEAM MEMBERS', 'H2x'), table([['Name','Roll number','Email','Role'],['To be confirmed','To be confirmed','To be confirmed','Team lead'],['To be confirmed','To be confirmed','To be confirmed','Member'],['To be confirmed','To be confirmed','To be confirmed','Member'],['To be confirmed','To be confirmed','To be confirmed','Member']], [38*mm,31*mm,62*mm,43*mm], font='Tinyx',padding=4)]
story += [PageBreak(), P('01  |  Project overview', 'H1x'), P('Abstract','H2x'), P('HillRide is a web application concept for making local motorcycle and scooter rentals easier to discover and coordinate in hill destinations such as Araku and Paderu. Visitors can browse bikes by location and engine size, compare daily rates, choose self-ride or passenger-with-rider intent, create a customer profile, and reserve a bike for a planned trip. Local owners can submit bike listings, while rider and operations views present trip and fleet information. The repository includes a React and Vite frontend prototype and a separate Express API. The API supports booking records, booking access keys, cancellation, trip status, route directions, payment options, and time-limited live location sharing. The interface currently persists demo data in browser local storage; the API persists prototype records in a local JSON file. The UI and API therefore need integration and validation before they can form one operational service. The expected result is a demonstrable mobility workflow that helps reviewers follow a trip from discovery to reservation and operations. Evaluation will use the primary user flow and API scenarios described in this proposal. Identity verification, payment confirmation, durable data storage, and public deployment remain areas for future implementation. No AI or machine-learning component is currently used.'), P('Problem statement','H2x'), P('<b>Problem.</b> Visitors planning local hill trips may have to discover rental options, compare vehicle suitability, and coordinate pickup through separate conversations and informal channels.'), P('<b>Who is affected.</b> Tourists and other visitors who need local transport, plus bike owners and riders who need a clearer way to present and coordinate availability.'), P('<b>Evidence.</b> The repository demonstrates this workflow as a product need and includes sample local bike listings. No user survey or external market statistic has been supplied; a short user study should be added before final submission.'), P('<b>Problem in one line.</b> A visitor needs one place to find and reserve a suitable local bike because discovery and trip coordination are currently fragmented.'), P('Objectives','H2x')]
for x in ['Deliver a responsive bike discovery flow with location search and engine-size filtering.','Demonstrate a customer path from profile creation through bike selection, trip details, and booking summary.','Provide owner and rider views that show the listing and trip coordination concepts.','Connect the frontend to the Express API for booking, payment-option, routing, and location-sharing demonstrations.','Document and demonstrate the prototype limits, including storage, authentication, payment settlement, and deployment status.']: story.append(bullet(x))

story += [PageBreak(), P('02  |  Product and scope', 'H1x'), P('Existing solutions and project gap','H2x'), table([['Existing solution','What it does well','HillRide opportunity'],['RenTrip bike rental marketplace','Searches and books two-wheelers across listed locations and rental periods.','HillRide focuses its prototype on Araku/Paderu, local pickup context, engine-size filtering, and the owner/rider workflow.'],['Royal Brothers bike rental platform','Offers scooters and motorcycles through web and mobile channels, with rental and support features.','HillRide explores a localized trip flow with destination context and a lightweight owner listing experience.'],['OSRM routing service','Returns road route geometry, distance, duration, and navigation steps through an API.','Routing alone does not provide local bike discovery or booking; HillRide combines route support with those workflows.']], [39*mm,61*mm,74*mm], font='Tinyx',padding=4), P('Proposed solution','H2x'), P('HillRide brings bike discovery and trip planning into one interface. A customer chooses a ride style, searches local listings, filters by engine size, opens a bike, and enters destination and rental duration before reviewing a booking. Owners can add bike details and daily rate; rider and administrator views provide operational overviews. The API adds protected booking reads and actions, route geometry through OSRM, optional UPI QR generation when configured, cash-at-pickup selection, and expiring share links for location updates.'), P('<b>What is distinctive.</b> The product is tailored to local hill rides and combines bike fit, destination context, and owner/rider coordination in one prototype workflow.'), P('Scope','H2x')]
scope=table([['IN SCOPE','OUT OF SCOPE FOR THIS VERSION'],['Responsive customer browsing and registration UI.','Production-grade identity, age, or driving-licence verification.'],['Bike listing and local search/filter experience.','Verified inventory, automated availability calendar, or owner payouts.'],['Booking summary, cancellation window, route lookup, payment-option demo, and location-sharing API.','Payment settlement or refund processing; the API creates a pending UPI request only.'],['Prototype operations views and documented test scenarios.','Production hosting, native mobile apps, or a live support operation.']], [87*mm,87*mm],font='Tinyx',padding=5)
story += [scope, P('Modules and features','H2x'), table([['Module','Key features','Priority'],['Customer','Browse, location search, cc filter, registration, booking summary, trip list','Must have'],['Owner','Bike details form, daily rate and pickup location listing','Must have'],['Rider operations','Trip overview and status presentation','Should have'],['Booking API','Create/read/cancel bookings; start/complete ride; access keys','Must have'],['Routes and location','OSRM directions; expiring share token and Socket.IO updates','Should have'],['Payments','Cash-at-pickup and configured UPI QR request','Should have'],['Admin overview','Demo metrics, booking and fleet panels','Nice to have']], [31*mm,111*mm,32*mm],font='Tinyx',padding=4)]

story += [PageBreak(), P('03  |  Technical design', 'H1x'), P('Technology stack','H2x'), table([['Layer','Technology','Role in HillRide'],['Frontend','React 19, Vite 8, JavaScript, CSS','Responsive, component-based browser interface.'],['Backend','Node.js, Express 5','REST endpoints for booking, routes, payments, and location shares.'],['Realtime','Socket.IO','Broadcast ride location changes to connected share viewers.'],['Prototype storage','Browser localStorage and backend JSON file','Current demo persistence; separate stores are not yet integrated.'],['Routing','OSRM-compatible Directions API','Road geometry, distance, duration, and turn-step data.'],['Payment utility','UPI URI and QRCode package','Creates a pending QR payment request when a VPA is configured.'],['Security middleware','Helmet, CORS, hashed access keys','Baseline response headers, origin policy, and booking-key handling.'],['Version control / hosting','Git repository present; hosting TBD','No repository URL or deployed endpoint was found in project files.']], [30*mm,51*mm,93*mm],font='Tinyx',padding=4), P('System architecture','H2x')]
arch=Table([
    [P('CUSTOMER / OWNER / RIDER','Centerx'),'',''],
    [DownArrow(),'',''],
    [P('React + Vite browser UI<br/>localStorage demo state','Centerx'),'',''],
    [DownArrow('REST / JSON requests'),'',''],
    [P('Express API + Socket.IO','Centerx'),'',''],
    [DownArrow(),DownArrow(),DownArrow()],
    [P('JSON prototype store','Centerx'),P('OSRM directions','Centerx'),P('UPI QR utility','Centerx')]
],colWidths=[58*mm,58*mm,58*mm],hAlign='LEFT')
arch.setStyle(TableStyle([('SPAN',(0,0),(2,0)),('SPAN',(0,1),(2,1)),('SPAN',(0,2),(2,2)),('SPAN',(0,3),(2,3)),('SPAN',(0,4),(2,4)),('BACKGROUND',(0,0),(-1,-1),PALE),('BOX',(0,0),(-1,-1),.6,LINE),('INNERGRID',(0,0),(-1,-1),.4,LINE),('TOPPADDING',(0,0),(-1,-1),3),('BOTTOMPADDING',(0,0),(-1,-1),3)]))
story += [arch, P('A user interacts with the React interface, which currently saves customer, listing, and booking demo state in browser local storage. For API-backed operations, the browser sends JSON requests to Express; the server validates input and reads or writes booking, payment, and share records in a local JSON store. Route requests are forwarded to an OSRM-compatible service. A driver location update can be broadcast through Socket.IO to clients holding a valid, unexpired share token. The current browser UI and backend are separate implementations, so full end-to-end integration remains a delivery objective.', 'Smallx'), P('Data and AI approach','H2x'), P('<b>AI / ML:</b> Not used; this section is not applicable. <b>Data source:</b> Eight seeded bike objects in the frontend source plus values entered through prototype forms; API booking, payment, and share records are generated by user requests. <b>Size and format:</b> Eight initial bike records; JavaScript objects in browser localStorage and JSON records in the backend file. Demo data can grow as users add records. <b>Permission and privacy:</b> No third-party dataset is declared. Demo information is stored locally and is not production-protected. Before deployment, define consent, retention, access control, and secure database practices. <b>Success measure:</b> Complete the documented primary booking flow without blocking errors and verify expected API responses for core booking actions.'), P('Key implementation note','H2x'), P('The frontend contains presentation-only sample administrator metrics and sample bike inventory. They must be labeled as demo content during evaluation; they are not measured business results.', 'Callout')]

story += [PageBreak(), P('04  |  Delivery plan', 'H1x'), P('Timeline','H2x'), table([['Date','Milestone','Review evidence','Owner'],['2 Jan 2027','Capstone starts','Approved proposal; repository and task ownership confirmed.','Team lead (TBC)'],['6 Jan 2027','Review 1','Screens, data model, API contract, and one working customer flow.','Frontend / API (TBC)'],['12 Jan 2027','Review 2','Customer flow connected to booking API; owner/rider walkthrough.','Team (TBC)'],['16 Jan 2027','Build complete','Integrated prototype, issue list, and deployment candidate.','Team (TBC)'],['17 Jan 2027','Final review','Live demo, report, presentation, and known-limitations summary.','Team (TBC)'],['Before 20 Jan 2027','Submission','Final source, report, and demo link.','Team lead (TBC)']], [26*mm,31*mm,83*mm,34*mm],font='Tinyx',padding=4), P('Team responsibilities','H2x'), table([['Team member','Modules owned','Deliverables'],['To be confirmed','Frontend and customer flow','Responsive screens, integration notes, demo walkthrough.'],['To be confirmed','Backend API and data','Endpoint integration, API setup notes, sample requests.'],['To be confirmed','Testing and documentation','Test records, risks, final report and references.'],['To be confirmed','Operations / presentation','Owner-rider demo, slides, final submission coordination.']], [39*mm,61*mm,74*mm],font='Tinyx',padding=4), P('Resources and budget','H2x'), table([['Resource','Purpose','Estimated cost'],['Development laptop and internet','Build and demonstrate prototype.','Existing / ₹0 incremental'],['Node.js, React, Vite, Express','Open-source development stack.','₹0 license cost'],['OSRM public demo endpoint','Prototype route lookup.','₹0 for demo; service limits apply'],['UPI configuration','Optional QR request generation.','No estimate supplied'],['Hosting / domain','Public demo deployment.','To be confirmed']], [55*mm,83*mm,36*mm],font='Tinyx',padding=4), P('Risks and fallback','H2x'), table([['Risk','Likelihood','Fallback'],['Frontend and API remain separate at demo time.','Medium','Show UI and API flows separately; use documented API examples and a clear integration status.'],['Routing service unavailable or rate limited.','Medium','Use a saved route example or retry later; state that route data is external.'],['UPI VPA is not configured or payment is not settled.','Medium','Demonstrate cash-at-pickup option; describe QR as pending request only.'],['Prototype JSON store is unsuitable for concurrent production use.','High','Keep scope to demo; move to transactional database before launch.']], [65*mm,23*mm,86*mm],font='Tinyx',padding=4)]

story += [PageBreak(), P('05  |  Evaluation and approval', 'H1x'), P('Testing plan','H2x'), table([['What will be tested','How','Pass condition'],['Customer browse-to-book flow','Manual browser walkthrough at common desktop and mobile widths.','User can search/filter, select a bike, enter trip details, and see a booking summary.'],['Input and API behavior','Use valid and invalid requests with a REST client.','Expected status and JSON response; malformed values are rejected.'],['Booking access and lifecycle','Create, read, cancel, start, and complete with returned access keys.','Authorized actions succeed; missing or invalid keys are rejected.'],['Route and location share','Call directions; create share token; join Socket.IO room and send update.','Route data returns when available; valid share receives updates and expired share is denied.'],['Payment options','Check configuration with and without UPI VPA.','Cash option is available; QR option reflects configuration and remains pending.'],['User feedback','Walk through tasks with a small group; sample size to be agreed.','Record completion issues and feedback; set final target after baseline.']], [43*mm,63*mm,68*mm],font='Tinyx',padding=4), P('Expected outcomes','H2x'), bullet('<b>Deliverables:</b> HillRide source repository, integrated prototype, proposal/report, presentation, and demo link once hosting is arranged.'), bullet('<b>User benefit:</b> A single, locally focused path to compare bike options and organize a planned ride; benefit will be assessed through task walkthroughs, not assumed as a measured market impact.'), bullet('<b>Future work:</b> Integrate the UI with the API, add authenticated owner/rider accounts, use a transactional database, implement verified inventory and payment-provider confirmation, and deploy with privacy and operational controls.'), P('References','H2x'), table([['Source','Use'],['RenTrip, Bike rentals — https://www.rentrip.in/rent-bike','Existing rental marketplace comparison.'],['Royal Brothers — https://www.royalbrothers.com/','Existing two-wheeler rental platform comparison.'],['React documentation — https://react.dev/','Frontend library reference.'],['Vite documentation — https://vite.dev/guide/','Frontend tooling reference.'],['Express documentation — https://expressjs.com/','Backend framework reference.'],['Socket.IO documentation — https://socket.io/docs/v4/','Realtime event reference.'],['OSRM API documentation — https://project-osrm.org/docs/v5.24.0/api/','Directions API reference.']], [89*mm,85*mm],font='Tinyx',padding=4), P('Declaration and approval','H2x'), P('We declare that this proposal is our own work, and that all sources and AI assistance used in its preparation are acknowledged. HillRide implementation details were summarized from the project repository. AI was used to help draft and format this proposal; the application itself does not include an AI feature.'), table([['Name','Role','Signature','Date'],['To be confirmed','Team lead','',''],['To be confirmed','Team member','',''],['To be confirmed','Team member','',''],['To be confirmed','Team member','','']], [49*mm,39*mm,51*mm,35*mm],font='Tinyx',padding=4), Spacer(1,3*mm), P('<b>Mentor decision:</b> To be completed &nbsp;&nbsp; <b>Comments:</b> ___________________________________________', 'Smallx'), P('<b>Mentor name, signature and date:</b> ______________________________________________________', 'Smallx')]

Doc(OUT).build(story)
print(OUT)
