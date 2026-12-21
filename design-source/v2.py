# v0.2 parts: logo strip, team, photos, Ink handover showpiece, services picture tabs, closing, footer
import html
from logos import LOGOS

BIZ = dict(
  legal="NeuroDynamic, a single-person limited liability company",
  unified="7050604326", vat="313103316700003",
  address="King Abdulaziz Road, Al Arid, Riyadh 13342, Saudi Arabia",
  phone_disp="+966 55 214 6661", phone_tel="+966552146661", email="info@neurodynamic.sa")

TEAM = [
 ("Ibrahim Aljohani","IA","Strategy, operations and partnerships",
  "Leads NeuroDynamic's strategic and operational direction and its partnerships. He keeps the technical work matched to what the client's market and operations need.",
  ["Partnerships and alliances","Operational initiatives","Fitting technology to operational needs","Digital transformation and enterprise operations","Coordination and follow-through"], True),
 ("Andrew Clay Shafer","AS","DevOps and platform operations",
  "One of the best-known names in DevOps, with deep experience in cloud environments, enterprise operations and changing how modern technical teams run.",
  ["Infrastructure automation","Platform transformation","Cloud-native platforms","Large-scale enterprise operations","Operational architecture that scales"], False),
 ("Jason K. Jackson","JJ","Cloud infrastructure and enterprise systems",
  "Broad experience in cloud infrastructure, enterprise systems and running high-reliability, large-scale environments.",
  ["Cloud infrastructure","Enterprise systems","Financial platforms and systems","Cloud-native architecture","Large-scale systems engineering"], False),
 ("Rami Alghanmi","RA","Cloud infrastructure and technical operations",
  "Works across cloud infrastructure, distributed systems and enterprise operations, from scalable operating environments to infrastructure management and monitoring.",
  ["Cloud architecture","Distributed systems","DevOps","Cybersecurity and compliance","Infrastructure operations"], False),
]

# stock stand-ins, replaced when real photos arrive
PHOTOS = {
 "code":   ("img/photo-code.jpg",   "Close-up of hands typing code on a laptop"),
 "pair":   ("img/photo-pair.jpg",   "Two engineers working through code together on one laptop"),
 "board":  ("img/photo-plan.jpg",   "A 3D layout of a cloud platform with data tiles placed around it"),
 "circuit":("img/photo-circuit.jpg","A glowing circuit plan on glass"),
 "dots":   ("img/photo-dots.jpg",   "A wave made of small points of light"),
 "cable":  ("img/photo-cable.jpg",  "Close-up of network cables plugged into a switch"),
 "meet":   ("img/photo-meet.jpg",   "An engineer working on equipment in a server rack"),
}
def photo(k, cls="ph", eager=False):
    src, alt = PHOTOS[k]
    return f'<figure class="{cls}"><img src="{src}" alt="{alt}" loading="{"eager" if eager else "lazy"}" decoding="async"><figcaption>Stock photo, stand-in</figcaption></figure>'

def tape():
    def tile(n,g):
        return f'<li>{g or ""}<span>{html.escape(n)}</span></li>'
    items = "".join(tile(n,g) for n,g,_ in LOGOS)
    return f'''<section class="tape" aria-label="Cloud platforms we build on">
<div class="tape-view"><ul class="tape-run">{items}</ul><ul class="tape-run" aria-hidden="true">{items}</ul></div>
</section>'''

def team(intro=True):
    cards = ""
    for name, ini, role, bio, focus, founder in TEAM:
        cards += f'''<article class="person" data-in>
<div class="avatar" aria-hidden="true"><span>{ini}</span></div>
<div><p class="nd-data">{"Co-founder" if founder else "Expert"}</p><h3 class="nd-h4">{name}</h3><p class="role">{role}</p></div>
<button class="pmore" type="button" aria-expanded="false">More about {name.split()[0]}</button>
<div class="pdet"><p class="bio">{bio}</p>
<ul>{"".join(f"<li>{f}</li>" for f in focus)}</ul></div>
</article>'''
    return f'''<section class="sec wash" id="team" aria-labelledby="team-h"><div class="wrap">
<div class="intro"><div><p class="nd-kicker" data-in>The team</p><h2 class="nd-h2" id="team-h" data-in>Leadership</h2></div>
<p class="clamp" data-in>At NeuroDynamic, our people are our greatest asset. We are a powerhouse of global pioneers in DevOps, automation, and modernization—engineers who turn ideas into scalable solutions. From infrastructure automation to seamless user experiences, our expertise spans the full stack. United by a passion for innovation and a commitment to Saudi sovereignty, we build locally, train Saudi talent, and bring world-class expertise to every project. <span class="flag">Confirm spellings and consent</span></p><button class="readmore" type="button" aria-expanded="false">Read more</button></div>
<div class="people">{cards}</div></div></section>'''

STAGES = [
 ("Build","We build it with you","Architecture, code and pipelines go into your accounts. Your engineers pair with ours from week one.",[2,1,2,2,0,2]),
 ("Operate","We run it beside you","One shared rota. Every fix gets a runbook, and your team takes more of the calls each month.",[1,1,1,1,0,1]),
 ("Transform","Your team runs it","Training on your own systems, access moved to you, and a handover both sides sign.",[0,0,0,0,0,0]),
]
JOBS = ["Architecture decisions","Platform code","On-call and incidents","Runbooks and documents","Cloud accounts and access","Day-to-day changes"]
def showpiece():
    rows = "".join(f'<li data-row="{i}"><span class="job">{j}</span><span class="who"><i class="k"></i><b>NeuroDynamic</b></span></li>' for i,j in enumerate(JOBS))
    steps = "".join(f'<div class="step" data-step="{i}"><p class="nd-kicker">Phase {i+1} · {s[0]}</p><h3 class="nd-h3">{s[1]}</h3><p>{s[2]}</p></div>' for i,s in enumerate(STAGES))
    import json
    return f'''<section class="nd-stage ink show" aria-labelledby="show-h" id="handover">
<div class="wrap show-grid">
<div class="show-text"><p class="nd-kicker">Build, Operate, and Transform</p><h2 class="nd-h2" id="show-h">From architecture and implementation to governance, operations, and continuous improvement</h2>
<div class="steps">{steps}</div></div>
<div class="show-board" aria-live="polite">
<div class="phtabs" role="tablist" aria-label="Phases">{"".join(f'<button type="button" role="tab" aria-selected="{"true" if i==0 else "false"}" data-i="{i}"><small>Phase {i+1}</small>{s[0]}<i class="bar"></i></button>' for i,s in enumerate(STAGES))}</div>
<div class="board">
<div class="board-head"><span class="nd-data">Who leads each job</span><span class="count nd-data"><b id="own-n">1</b> of 6 with your team</span></div>
<ul class="jobs" id="jobs">{rows}</ul>
<div class="blegend nd-data" aria-hidden="true"><span><i class="k"></i>NeuroDynamic</span><span><i class="k h"></i>Shared</span><span><i class="k y"></i>Your team</span></div>
<div class="phase-mini"><span class="fill" id="pm-fill"></span><span class="ring" id="pm-ring"></span><em>Build</em><em>Operate</em><em>Transform</em></div>
</div></div>
</div>
<script type="application/json" id="showdata">{json.dumps([s[3] for s in STAGES])}</script>
</section>'''

def closing(h2="Ready to modernize your operations?", lead="Connect with NeuroDynamic to discuss cloud infrastructure, AI operations, DevOps, integrations, and enterprise governance for your organization.", GO="", href="contact.html"):
    return f'''<section class="nd-stage ink close" aria-labelledby="close-h">
<div class="wrap">
<div class="txt"><p class="nd-kicker" data-in>Next step</p><h2 class="nd-h2" id="close-h" data-in>{h2}</h2><p class="nd-lead" data-in>{lead}</p>
<div class="nd-acts" data-in><a class="nd-btn nd-tick" href="{href}">Contact Us {GO}</a><a class="nd-btn ghost" href="mailto:{BIZ['email']}">{BIZ['email']}</a></div>
<p class="offer" data-in>Start with a 30-minute call with our team. You leave with a roadmap, at no cost.</p></div>
<img class="mark" src="img/nd-mark-white.svg" alt="" width="150" height="164">
</div>
</section>
'''

def footer(services, flag):
    svc = "".join(f'<li><a href="service-{s[0]}.html">{s[2]}</a></li>' for s in services)
    return f'''<footer class="foot"><div class="wrap"><div class="nd-footg">
<div class="brand"><img src="img/nd-lockup-gradient-on-light.svg" alt="NeuroDynamic" width="88" height="30"><span class="ftag" style="color:var(--slate)">Enterprise infrastructure, DevOps operations, AI integration, and secure technology execution for modern organizations.</span><span class="nd-small">{BIZ['address']}</span></div>
<nav aria-label="Services footer" style="grid-column:span 2"><h4><button class="fold" type="button">Services<i aria-hidden="true"></i></button></h4><ul>{svc}</ul></nav>
<nav aria-label="Company"><h4><button class="fold" type="button">Company<i aria-hidden="true"></i></button></h4><ul><li><a href="how-we-work.html">How we work</a></li><li><a href="about.html">About Us</a></li><li><a href="insights.html">Insights</a></li><li><a href="contact.html">Contact Us</a></li></ul></nav>
<nav aria-label="Reach us"><h4><button class="fold" type="button">Reach us<i aria-hidden="true"></i></button></h4><ul><li><a href="mailto:{BIZ['email']}">{BIZ['email']}</a></li><li><a href="tel:{BIZ['phone_tel']}">{BIZ['phone_disp']}</a></li><li><a href="https://www.linkedin.com/company/neurodynamic" rel="noopener">LinkedIn</a> {flag("Confirm link")}</li></ul></nav>
<div class="legal"><span>© 2026 {BIZ['legal']}</span><span>Unified number {BIZ['unified']}</span><span>VAT {BIZ['vat']}</span><a href="https://www.neurodynamic.sa/privacy-policy/">Privacy Policy</a><a href="https://www.neurodynamic.sa/terms-conditions/">Terms &amp; Conditions</a><span class="ar-next">العربية: coming next</span></div>
</div></div></footer>
'''

# v0.8 (19 Dec): Abadi found the handover board confusing; three plain steps instead
BOT = [
 ("Build","We build it with you","Architecture, code and pipelines go into your accounts. Your engineers work beside ours from week one.","k","NeuroDynamic","A running platform and its architecture record"),
 ("Operate","We run it beside you","Both teams run it on one on-call schedule. Every fix gets a written runbook, and your team takes on more each month.","k h","Both teams","Runbooks, service levels and governance records"),
 ("Transform","We hand it over to your team","We train your team on your own systems, move all access to you, and both sides sign the handover.","k y","Your team","A trained team and a signed handover"),
]
def phases(GO=""):
    li = "".join(f'''<li data-in><span class="bs-node" aria-hidden="true"></span><p class="bs-no nd-data">0{i+1}</p><h3 class="bs-name">{n}</h3><p class="bs-say">{say}</p><p class="bs-txt">{txt}</p></li>''' for i,(n,say,txt,k,who,get) in enumerate(BOT))
    return f'''<section class="nd-stage ink bot" id="handover" aria-labelledby="bot-h">
<div class="wrap">
<div class="bot-head"><p class="nd-kicker" data-in>How we work</p><h2 class="nd-h2" id="bot-h" data-in>Build, Operate, and Transform</h2><p class="nd-lead" data-in>From architecture and implementation to governance, operations, and continuous improvement</p></div>
<ol class="bot-steps">{li}</ol>
<a class="nd-tlink bot-more" href="how-we-work.html" data-in>See the full plan {GO}</a>
</div>
</section>'''
