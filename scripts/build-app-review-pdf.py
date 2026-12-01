"""Builds the "App Review Information" PDF attached to an App Store submission.

App Store Connect's App Review Notes field holds only 4000 BYTES, and the answers Apple asked
for under Guideline 2.1 on 2026-11-28 run to roughly four times that. Apple's own guidance is to
attach the overflow as a file and reference it from the notes, so the short version lives in
APP-REVIEW-NOTES.md (under "What to paste where") and the long version is generated here.

This script is the source of truth for the long version -- edit it, do not edit the PDF, and do
not restate its content in the markdown, which is how the notes file became unusable the first
time around.

Needs reportlab, which is not a project dependency because nothing at runtime wants it:

    python3 -m venv /tmp/arpdf && /tmp/arpdf/bin/pip install reportlab
    /tmp/arpdf/bin/python scripts/build-app-review-pdf.py

Writes App-Review-Information.pdf into the current directory.
"""

from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, ListFlowable, ListItem, HRFlowable,
)

INK = colors.HexColor("#0B2A4A")
PRIMARY = colors.HexColor("#1974AD")
MUTED = colors.HexColor("#44586D")
BORDER = colors.HexColor("#DFE2E6")

title = ParagraphStyle("title", fontName="Helvetica-Bold", fontSize=19, leading=23,
                       textColor=INK, spaceAfter=4)
sub = ParagraphStyle("sub", fontName="Helvetica", fontSize=10, leading=14,
                     textColor=MUTED, spaceAfter=14)
h2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=12, leading=15,
                    textColor=PRIMARY, spaceBefore=16, spaceAfter=6)
h3 = ParagraphStyle("h3", fontName="Helvetica-Bold", fontSize=10, leading=13,
                    textColor=INK, spaceBefore=10, spaceAfter=4)
body = ParagraphStyle("body", fontName="Helvetica", fontSize=9.6, leading=13.6,
                      textColor=INK, spaceAfter=7, alignment=TA_LEFT)
bullet = ParagraphStyle("bullet", parent=body, spaceAfter=3.5, leading=13.2)

def P(t, s=body):
    return Paragraph(t, s)

def bullets(items, style=bullet):
    return ListFlowable(
        [ListItem(Paragraph(i, style), leftIndent=14, value="bulletchar") for i in items],
        bulletType="bullet", bulletFontSize=6.5, bulletOffsetY=-1.5,
        leftIndent=12, spaceAfter=7,
    )

S = []
S.append(P("App Review Information", title))
S.append(P("AquaRunner 247 &mdash; com.aquarunner247.pro.ios &mdash; AquaRunner247 LLC<br/>"
           "Prepared in response to Guideline 2.1, Information Needed. "
           "Each numbered section answers the correspondingly numbered request.", sub))
S.append(HRFlowable(width="100%", color=BORDER, spaceAfter=4))

# ---- 1
S.append(P("1. Screen recording", h2))
S.append(P("A screen recording captured on a physical iPhone running the current version of iOS "
           "is attached to this submission. It begins with launching the app and shows sign-in, "
           "the technician's schedule, opening a stop, manual arrival, entering water chemistry, "
           "the safety checklist, proof-of-service photo capture, completing the stop, and the "
           "account-deletion screen."))
S.append(P("Account registration", h3))
S.append(P("The app has no account registration flow. Accounts are provisioned by us for business "
           "customers and self-serve signup is disabled in the production environment, so there is "
           "nothing to record for it."))
S.append(P("Account deletion", h3))
S.append(P("Account deletion is shown up to its confirmation dialog and deliberately not "
           "completed, because confirming it would delete the demo organization used for this "
           "review. It takes effect immediately when confirmed. Both deletion paths are listed "
           "under Account deletion below."))
S.append(P("User-generated content", h3))
S.append(P("There is no user-generated content in the shared or public sense. Photos, readings and "
           "notes are visible only to staff inside the organization that recorded them, and to that "
           "organization's own customers for their own properties. Nothing is published to other "
           "users and nothing is discoverable, so there is no content feed requiring reporting or "
           "blocking mechanisms."))

# ---- 2
S.append(P("2. Purpose, target audience, problem solved and value provided", h2))
S.append(P("AquaRunner 247 is a field-service and regulatory-compliance tool for commercial "
           "pool-maintenance companies in the United States. Its users are the owners, office staff "
           "and technicians of those businesses. It is not a consumer app and has no consumer "
           "features."))
S.append(P("The problem", h3))
S.append(P("A company servicing commercial pools &mdash; hotels, apartment complexes, HOAs, "
           "municipal facilities, schools &mdash; is legally required to log water chemistry and "
           "safety inspections for every body of water, and to produce those logs when a county or "
           "state health inspector asks. Technicians visit around nine properties a day, often more "
           "than twenty, and the logs are still commonly kept on paper clipboards in a pump room. "
           "Paper gets wet, gets lost, gets back-filled from memory, and cannot prove when anyone "
           "was actually on site."))
S.append(P("The value", h3))
S.append(P("The technician records readings and photographic proof at the poolside on a phone. "
           "Arrival and departure times are captured automatically by GPS rather than typed in "
           "afterwards, and the office receives a complete, timestamped, inspector-ready record per "
           "body of water without anyone transcribing anything. Chemistry is checked against the "
           "requirements for the state the property is in, so an out-of-range reading is flagged "
           "while the technician is still standing at the pool and able to correct it."))

# ---- 3
S.append(P("3. Setting up and accessing the app's main features", h2))
S.append(P("No setup is required. The organization is pre-populated with sample properties, a "
           "staffed route and service history, and contains no real customer data. No sample files "
           "are needed."))
S.append(P("Credentials for every account type", h3))
S.append(P("All three roles share the single password given in the Sign-In Information section of "
           "this submission. Start with the administrator, which reaches every screen in the product:"))
S.append(bullets([
    "<b>Administrator</b> &mdash; appreview@aquarunner247.com",
    "<b>Office</b> &mdash; appreview-office@aquarunner247.com",
    "<b>Technician</b> &mdash; appreview-tech@aquarunner247.com, and appreview-tech2@ and "
    "appreview-tech3@aquarunner247.com, which let you see several technicians' days side by side.",
]))
S.append(P("The demo organization has already accepted our current Terms of Service, so you should "
           "go straight from sign-in to the dashboard. If a screen headed &ldquo;Please review our "
           "agreements&rdquo; does appear, tap &ldquo;I agree and accept&rdquo;; it is shown to an "
           "organization whose accepted version is out of date and is the only thing between the "
           "login and the dashboard."))
S.append(P("Important: the headline feature cannot trigger at your location", h3))
S.append(P("Arrival at a stop is normally detected automatically by GPS geofence when a technician "
           "drives to a customer's pool in Las Vegas. That cannot happen during review, so every "
           "screen also offers a manual control. To see the full workflow:"))
S.append(bullets([
    "Open <b>Schedule</b> from the bottom navigation. The demo route has stops scheduled today.",
    "Tap any stop to open it.",
    "Tap <b>&ldquo;I've arrived&rdquo;</b>. This is the manual equivalent of the geofence trigger "
    "and works anywhere in the world.",
    "Enter water chemistry readings, tick checklist items, and tap the camera control to take a "
    "proof-of-service photo.",
    "Complete the stop. A service summary is generated for the property's contact.",
]))
S.append(P("Other main features", h3))
S.append(bullets([
    "<b>Customers</b> &mdash; properties and their individual bodies of water.",
    "<b>Visits</b> &mdash; the service history, including arrival and departure timestamps.",
    "<b>Compliance</b> &mdash; the inspector-facing record for a body of water.",
    "<b>Settings</b> &mdash; staff and roles, chemicals, and billing.",
]))
S.append(P("One optional feature accepts an upload: a health-department inspection report, as a PDF "
           "or a photograph of one, on a body of water's page. Every other feature works from data "
           "already present in the demo account."))
S.append(P("Technician and office roles see a subset of the same app. We can supply separate "
           "credentials for those roles on request."))

# ---- Guidelines
S.append(P("Native capabilities (re: Guideline 4.2)", h2))
S.append(P("The app is not a wrapped website. It uses iOS capabilities a browser cannot provide, "
           "and they are central to the product rather than decorative:"))
S.append(bullets([
    "<b>Background location</b> drives automatic arrival and departure logging. A technician drives "
    "between sites with the phone locked or showing Maps; the app detects arrival at each geofenced "
    "site and timestamps it without the technician touching the phone, and detects leaving a site "
    "that was not finished so the office is alerted. This is why the app requests "
    "&ldquo;Always&rdquo; location, and why the persistent iOS location indicator is expected.",
    "<b>Camera</b> captures proof-of-service photos at the poolside, including a blur check so a "
    "technician is told to retake an unusable photo before leaving the site. The app carries an "
    "NSPhotoLibraryUsageDescription and an NSPhotoLibraryAddUsageDescription only because Apple's "
    "camera component links the Photos framework and refuses to open without both; it opens the "
    "camera directly and never browses, imports from, or saves to the photo library.",
    "<b>Offline queueing</b> holds readings and photos taken in pump rooms with no signal and "
    "synchronises them when connectivity returns.",
]))

S.append(P("In-app purchase and business model (re: Guidelines 3.1.1 and 3.2)", h2))
S.append(P("There is no purchase of any kind reachable in this app, and no account registration. "
           "Accounts are provisioned directly by us for business customers, self-serve signup is "
           "gated off in production, and every call to action on our public website is a waitlist "
           "form rather than a checkout. A reviewer cannot reach a purchase screen."))
S.append(P("Subscriptions are sold business-to-business outside the app under Guideline 3.1.3(c), "
           "to pool-service companies for use by their technicians, not to individual consumers."))
S.append(P("Why this belongs on the public App Store (re: Guideline 3.2)", h3))
S.append(P("AquaRunner is a commercial off-the-shelf product, not an internal app for one "
           "organization. Any licensed pool-service business in the United States can buy it and "
           "onboard its own staff. It is not proprietary to a single named company, it is not "
           "distributed to employees of ours, and it is not custom-built for one client. The people "
           "using it are employees of our <i>customers</i>, which is true of every field-service "
           "product on the App Store."))
S.append(P("One page prices a consumer product and deliberately sells nothing inside the app", h3))
S.append(P("A property owner whose pool company stops servicing them may subscribe for $19/month to "
           "retain access to their own compliance records. That is a consumer, single-user sale, "
           "which Guideline 3.1.3(c) does not cover. Inside the app that page therefore renders no "
           "button and no link &mdash; only plain text naming our website. The emails that send "
           "customers to that page open in a mail client's browser rather than in the app."))

S.append(P("Account deletion (re: Guideline 5.1.1(v))", h2))
S.append(bullets([
    "An administrator deletes the whole organization account at <b>Settings &rsaquo; Billing</b>, at "
    "the bottom of the page, confirming by typing the business name.",
    "An individual portal user deletes their own login at <b>Your account</b> in the portal navigation.",
]))
S.append(P("Both delete immediately. Health-department compliance logs are retained afterwards "
           "because the record belongs to the body of water rather than to the service company. "
           "This is disclosed in the deletion dialog and in our Privacy Policy."))

# ---- 4
S.append(P("4. External services, tools and platforms", h2))
S.append(P("Our full subprocessor list is published at "
           "<font color='#1974AD'>https://aquarunner247.com/subprocessors</font> and is kept in step "
           "with the list below."))
S.append(bullets([
    "<b>Supabase</b> (United States) &mdash; authentication, the primary database, and file storage "
    "for visit photos and uploaded documents.",
    "<b>Vercel</b> (United States) &mdash; application hosting; cookieless product and performance "
    "analytics that set no cookie and no device identifier; Blob storage for post-cancellation data "
    "archives.",
    "<b>Stripe</b> (United States) &mdash; subscription billing. Used on our website only; no "
    "purchase is reachable inside the app.",
    "<b>Resend</b> (United States) &mdash; transactional email, including the service summary a "
    "property contact receives after a visit.",
    "<b>Sentry</b> (United States) &mdash; application error monitoring.",
    "<b>OpenAI, via Vercel AI Gateway</b> (United States) &mdash; the only AI in the product, used "
    "for two narrow extraction jobs: parsing an uploaded inspection report into structured equipment "
    "records, and parsing a phone-call transcript into a structured service request. It generates no "
    "content shown to users as advice and makes no compliance determination.",
    "<b>Twilio</b> (United States) &mdash; inbound call handling, recording and transcription for the "
    "optional phone-agent feature that answers a pool company's after-hours calls.",
    "<b>Google Dialogflow</b> (United States) &mdash; conversational fulfilment for that same feature.",
    "<b>OpenStreetMap Foundation / Nominatim</b> (Europe) &mdash; geocoding a property's street "
    "address into map coordinates.",
    "<b>FOSSGIS e.V. / Project OSRM</b> (Europe) &mdash; driving-route and travel-time calculation "
    "for route optimisation.",
    "<b>OpenStreetMap</b> map tiles, and <b>Esri ArcGIS Online</b> for the satellite imagery in the "
    "location picker.",
]))
S.append(P("Location data handling", h3))
S.append(P("Only the single position fix that records an arrival is transmitted to our servers and "
           "stored. A departure is derived on the device and transmitted as a timestamp with no "
           "position attached, so a visit shows how long it took. The intervening positions are "
           "evaluated on the device and discarded. We do not build a continuous location trail, and "
           "we do not use location for advertising."))

# ---- 5
S.append(P("5. Regional differences", h2))
S.append(P("The app's features are identical in every region. Nothing is gated, hidden or altered by "
           "country or locale, and the interface is English-only."))
S.append(P("Reference <i>content</i> varies by US state, because the law does: the chemistry ranges, "
           "testing frequencies and inspection requirements the app checks a reading against come "
           "from each state's own published health code, so a property in Nevada is held to Nevada's "
           "numbers and one in Florida to Florida's. Where we have not yet loaded a state's ruleset, "
           "the app falls back to a generic &ldquo;your state/local health department&rdquo; label "
           "and a default testing cadence rather than asserting requirements it cannot source. The "
           "demo account's properties are in Nevada."))
S.append(P("The product is sold only in the United States at present, because the compliance rules it "
           "encodes are US state health codes. It is not geo-restricted and would function normally "
           "if opened elsewhere."))

# ---- 6
S.append(P("6. Regulated industry and protected third-party material", h2))
S.append(P("We are not a regulated provider and we do not require an authorisation to operate. "
           "AquaRunner is record-keeping software. We do not inspect pools, certify operators, issue "
           "permits, or make any regulatory determination. Our customers' own staff do the work and "
           "remain responsible for it, and the health department remains the authority that accepts "
           "or rejects a log."))
S.append(P("The compliance requirements the app encodes are taken from each state's publicly "
           "published health code and administrative regulations &mdash; public law, freely "
           "available, not licensed material. We claim no accreditation, certification or affiliation "
           "with any health department, pool-industry body or certifying organisation. Where our "
           "legal documents mention a &ldquo;Certified Pool Operator&rdquo;, that describes a role a "
           "customer's employee may hold, not a credential we grant or represent."))
S.append(P("We redistribute no protected third-party material. Chemical safety data sheets are shown "
           "by linking to the manufacturer's own published copy rather than by hosting it, and a "
           "customer may additionally upload its own copy into its own private storage, visible only "
           "to that customer."))

S.append(Spacer(1, 14))
S.append(HRFlowable(width="100%", color=BORDER, spaceAfter=8))
S.append(P("AquaRunner247 LLC is the developer and the operator of the service.<br/>"
           "Privacy Policy: https://aquarunner247.com/privacy &nbsp;&middot;&nbsp; "
           "Terms: https://aquarunner247.com/terms &nbsp;&middot;&nbsp; "
           "EULA: https://aquarunner247.com/eula", sub))


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(0.9 * inch, 0.55 * inch, "AquaRunner 247  |  App Review Information")
    canvas.drawRightString(LETTER[0] - 0.9 * inch, 0.55 * inch, "Page %d" % doc.page)
    canvas.restoreState()


doc = SimpleDocTemplate(
    "App-Review-Information.pdf", pagesize=LETTER,
    leftMargin=0.9 * inch, rightMargin=0.9 * inch,
    topMargin=0.8 * inch, bottomMargin=0.85 * inch,
    title="App Review Information - AquaRunner 247",
    author="AquaRunner247 LLC",
    subject="Response to Guideline 2.1 information request",
)
doc.build(S, onFirstPage=footer, onLaterPages=footer)
print("built")
