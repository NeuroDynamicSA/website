# Builds the NeuroDynamic English website draft v0.3 into the folder given as argv[1]
import sys, os, html, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v2, v3, articles
OUT = sys.argv[1]

def icon(body, cls="nd-icon"):
    body = body.replace('fill="none" stroke="#071826" ', 'class="n" ')
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{body}</svg>'

I = {
 "pipeline": '<circle cx="5" cy="12" r="2"/><path d="M7 12h3M15 12h2.75"/><rect x="10" y="9" width="5" height="6" rx="1"/><circle fill="none" stroke="#071826" cx="20" cy="12" r="2.25"/>',
 "assess": '<circle cx="11" cy="11" r="6.5"/><path d="M15.6 15.6L20 20"/><circle fill="none" stroke="#071826" cx="11" cy="11" r="2.25"/>',
 "build": '<path d="M3 20h18M7 20v-7h10v7M12 13V8.25"/><circle fill="none" stroke="#071826" cx="12" cy="6" r="2.25"/>',
 "cloud": '<path d="M7 14.5a3 3 0 0 1-.5-5.96A5.5 5.5 0 0 1 17 8a3.25 3.25 0 0 1 0 6.5zM12 14.5v3"/><circle fill="none" stroke="#071826" cx="12" cy="19.75" r="2.25"/>',
 "data": '<path d="M4 7h16M4 12h11.75M4 17h16"/><circle fill="none" stroke="#071826" cx="18" cy="12" r="2.25"/>',
 "shield": '<path d="M12 3l7 3v5.5c0 4.5-3 7.9-7 9.5-4-1.6-7-5-7-9.5V6z"/><circle fill="none" stroke="#071826" cx="12" cy="11.5" r="2.25"/>',
 "education": '<path d="M3 9l9-4.5L21 9l-9 4.5zM7 11.25V16c1.5 1.5 3 2 5 2s3.5-.5 5-2v-4.75M21 9v4"/><circle fill="none" stroke="#071826" cx="21" cy="15.25" r="1.5"/>',
 "operate": '<path d="M19 8.13A8 8 0 1 1 15.87 5"/><circle fill="none" stroke="#071826" cx="17.66" cy="6.34" r="2.25"/>',
 "handover": '<path d="M3 20h5v-5h5v-5h5V8.25"/><circle fill="none" stroke="#071826" cx="18" cy="6" r="2.25"/>',
 "people": '<path d="M2.5 20a6.5 6.5 0 0 1 13 0M14.5 5.3a3 3 0 0 1 0 5.4M17.75 14.5A6.5 6.5 0 0 1 21.5 20"/><circle fill="none" stroke="#071826" cx="9" cy="8" r="3"/>',
 "runbook": '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 11.5h6M9 16.5h3.25"/><circle fill="none" stroke="#071826" cx="14.5" cy="16.5" r="2.25"/>',
}
HOT = r'''<script type="module">const h=self.claude?.hot,$=i=>document.getElementById(i),v=e=>/checkbox|radio/.test(e.type)?e.checked:e.value,was={},t={},L=new Promise(r=>addEventListener('DOMContentLoaded',r)).then(()=>document.querySelectorAll('input,textarea,select').forEach(e=>{if(/^[cr]|-o/.test(e.type)||!/[^a-z](file|select-m.*|pass(wd|words?|code|phrase|port)?|pwd|[a-z]*(secret|token)|(api|private)[\W_]*keys?|cc(n.*)?|(credit|debit)?card(n.*)?|cv[vc]|security[\W_]*(code|num.*)|ssn|iban|pin(code)?|t?otp|(account|routing)[\W_]*n(um(ber)?|o)|one-time)[^a-z]/i.test(['',e.type,e.id,e.name,e.autocomplete,e.ariaLabel,e.placeholder,e.labels?.[0]?.textContent,''].join().replace(/[A-Z]+/g,c=>' '+c)))was[e.id]=v(e)}));let n=0;for(const x of['keydown','pointerdown'])addEventListener(x,e=>e.isTrusted&&(n=0),true);addEventListener('input',e=>{t[e.target.id]=1;h?.snapshot(()=>({_:Object.keys(t).filter(i=>i in was&&$(i)).map(i=>[i,was[i],v($(i))]),n:n+1}))},true);h?.ready(async d=>{await L;if((n=d.n|0)<9)d._?.forEach(([i,a,b])=>{const e=$(i),c=e&&v(e);if(e&&was[i]===a&&c!==b)if(b===!!b)e.click();else if(e.value=b,e.value!==b)e.value=c;else for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))})})</script>
<script>{const f=document.querySelector('form[name=contact]');if(f)f.addEventListener('submit',e=>{e.preventDefault();if(!f.reportValidity())return;f.reset();location.href='thank-you.html'})}</script>
'''
GO = '<span class="nd-go" aria-hidden="true"><i></i><b></b></span>'
def flag(t="Needs your OK"): return f'<span class="flag">{t}</span>'

CTA = "Contact Us"
NAV = [("services.html","Services"),("how-we-work.html","How we work"),("about.html","About Us")]

SERVICES = [
 # id, icon, name, line (live neurodynamic.sa wording, 18 Dec), phase, deliverables, replaces
 ("devops","pipeline","DevOps and Platform Engineering",
  "We build CI/CD pipelines, Infrastructure as Code, and containerized applications using Kubernetes and Docker.",
  "Build",
  ["Pipelines that live in your repositories","Environments defined as code, so they can be rebuilt","A release process your engineers have run with us"],
  "Replaces servers set up by hand and releases done late at night"),
 ("assessment","assess","Technical Assessment and Advisory",
  "Customized for the sector, scope and scale, NeuroDynamic can assess new products or legacy systems with a focus on People, Practices and Platforms.",
  "Build",
  ["A written finding for each of people, practices and platforms","Risks ranked by what they would cost you","A plan you can act on with or without us"],
  "Replaces decisions made on a vendor's word alone"),
 ("product","build","Critical Product/Project Development",
  "You know what you want. You know what you need. We can deliver.",
  "Build",
  ["A working release in production","Code, tests and documentation in your accounts","Your engineers trained on the codebase"],
  "Replaces a project that stalls when the supplier leaves"),
 ("cloud","cloud","Cloud Architecture and Migration",
  "We design scalable cost optimized solutions on any cloud, public or private.",
  "Build",
  ["An architecture record your team can defend","A migration plan with a rollback for every step","Costs you can see by service"],
  "Replaces cloud bills nobody can explain"),
 ("observability","data","Data Infrastructure and Observability",
  "We can handle telemetry pipelines monitoring and analytics at massive scale.",
  "Operate",
  ["Dashboards that answer the questions your team asks","Alerts that reach the right person, with a runbook","Logs and metrics kept where your rules require"],
  "Replaces finding out about an outage from a phone call"),
 ("security","shield","Security and Compliance",
  "We can integrate DevSecOps SAST, DAST and automated policy enforcement into every layer.",
  "Operate",
  ["Security checks in every pipeline","Policies enforced in code, with evidence kept","Findings tracked until they are fixed"],
  "Replaces evidence gathered by hand before each audit"),
 ("talent","education","Talent Development",
  "We transfer global expertise to Saudi engineers complemented by technical workshops to upskill your teams.",
  "Transform",
  ["Engineers who have run the platform with us","Workshops built around your own systems","A signed handover when your team is ready"],
  "Replaces a supplier you can never leave"),
]

FAQ = [
 ("What do we own at the end?","The repositories, the cloud accounts, the documents and the admin access. Nothing stays in an account that belongs to us."),
 ("Which clouds do you work with?","AWS, Azure and private infrastructure. We design for where your data has to live, including inside the Kingdom when your rules require it."),
 ("How long does the Operate phase last?","Until the handover checklist is complete. We agree the length in the proposal and review it with you each month."),
 ("Can our engineers join from the first week?","Yes. They pair with ours during Build, so the platform is familiar before they join the on-call rota."),
]

def head(title, desc, page):
    return f'''<!doctype html>
<html lang="en" dir="ltr" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="claude:search" content="First English draft of a company website for an engineering consultancy: home, services, how we work, about and contact pages. White pages with light IBM Plex type, thin lines and a small teal accent; works on desktop and phone. Similar to a B2B cloud and DevOps consultancy site.">
<meta name="description" content="{html.escape(desc)}">
<link rel="preload" href="fonts/Inter-Variable-Latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="img/nd-mark-gradient-on-light.svg" type="image/svg+xml">
<link rel="icon" href="img/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<meta name="theme-color" content="#071826">
<link rel="stylesheet" href="css/bundle.css">
<link rel="stylesheet" href="css/site.css">
<script>document.documentElement.classList.remove('no-js')</script>
</head>
<body class="nd" data-page="{page}">
<a class="skip" href="#main">Skip to content</a>
<div class="draftbar"><b>Draft v0.13</b> · English · 21 Dec 2026 · not published · marked items wait for your OK</div>
'''

def header(page):
    cur = "services.html" if page.startswith("service-") else page
    links = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h==cur else ""}>{t}</a>' for h,t in NAV)
    dsvc = "".join(f'<li><a href="{v3.svc_file(s[0])}">{s[2]}</a></li>' for s in SERVICES)
    ink = " nd-ink" if page=="index.html" else ""
    return f'''<header class="nd-keephead{ink}" id="top">
<a class="brandlink" href="index.html" aria-label="NeuroDynamic home"><img class="lk-l" src="img/nd-lockup-gradient-on-light.svg" alt="NeuroDynamic" width="88" height="30"><img class="lk-w" src="img/nd-lockup-white.svg" alt="" width="88" height="30"></a>
<nav aria-label="Main">{links}</nav>
<div class="act"><a class="nd-btn sm" href="contact.html"><span class="lg">{CTA}</span><span class="sm-only">Contact</span></a></div>
<button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="drawer"><i></i></button>
</header>
<div class="drawer" id="drawer"><a href="index.html">Home</a><a href="services.html">Services</a><ul class="dsvc">{dsvc}</ul><a href="how-we-work.html">How we work</a><a href="about.html">About Us</a><a href="insights.html">Insights</a><a class="nd-btn" href="contact.html">{CTA}</a><p class="nd-data">info@neurodynamic.sa · Riyadh</p></div>
'''

def closing(**k):
    return v2.closing(GO=GO, **k)

def footer(name=''):
    return re.sub(r'href="services\.html#([a-z]+)"', r'href="service-\1.html"', v2.footer(SERVICES, flag)) + """<script src="js/bundle.js"></script>
<script src="js/site.js"></script>
""" + ('<script src="js/kingdom.js"></script>\n' if name=='index.html' else '') + (HOT if name in ('contact.html','index.html') else '') + "</body></html>\n"

def page(name, title, desc, body, close=True, closeargs=None):
    s = head(title, desc, name) + header(name) + '<main id="main">' + body + (closing(**(closeargs or {})) if close else "") + '</main>' + footer(name)
    with open(os.path.join(OUT, name), "w") as f: f.write(s)


def contact_form():
    return f'''<form name="contact" method="POST" action="thank-you.html" data-netlify="true" netlify-honeypot="company-url" data-in>
<input type="hidden" name="form-name" value="contact">
<p class="hp"><label>Leave empty <input name="company-url" tabindex="-1" autocomplete="off"></label></p>
<div class="nd-field"><label for="f-first">First Name *</label><input id="f-first" name="first-name" autocomplete="given-name" required></div>
<div class="nd-field"><label for="f-last">Last Name *</label><input id="f-last" name="last-name" autocomplete="family-name" required></div>
<div class="nd-field full"><label for="f-email">Email Address *</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
<div class="nd-field full"><label for="f-msg">Message</label><textarea id="f-msg" name="message" rows="5"></textarea></div>
<div class="full" style="display:flex;flex-wrap:wrap;gap:16px;align-items:center"><button class="nd-btn" type="submit">Send Message {GO}</button></div>
</form>'''

def contact_aside(company=True):
    co = f'''<dt>Company</dt><dd>{v2.BIZ["legal"]}<br>Unified number {v2.BIZ["unified"]}<br>VAT {v2.BIZ["vat"]} {flag("Show these publicly?")}</dd>''' if company else ''
    return f'''<aside data-in><h2 class="nd-h4" style="margin:0 0 20px">Contact Info</h2><dl>
<dt>Phone</dt><dd><a href="tel:+966552146661">+966 55 214 6661</a></dd>
<dt>Email</dt><dd><a href="mailto:info@neurodynamic.sa">info@neurodynamic.sa</a></dd>
<dt>Address</dt><dd>Riyadh, Saudi Arabia</dd>
{co}</dl></aside>'''


def insight_cards(lst, reveal=True):
    return "".join(f'''<a class="icard" href="insight-{x['slug']}.html"{" data-in" if reveal else ""}><figure class="ph"><img src="{v2.PHOTOS[x['photo']][0]}" alt="{v2.PHOTOS[x['photo']][1]}" loading="lazy"><figcaption>Stock photo, stand-in</figcaption></figure>
<div class="ib"><p class="nd-data">{x['topic']} · {x['mins']} min read</p><h3 class="nd-h4">{x['title']}</h3><p>{x['summary']}</p><span class="nd-tlink">Read the guide {GO}</span></div></a>''' for x in lst)

# ---------------- HOME ----------------
rows = "".join(f'<a href="services.html#{s[0]}" data-in>{icon(I[s[1]])}<h4 class="nd-h4">{s[2]}</h4><p>{s[3]}</p>{GO}</a>' for s in SERVICES)
faq = "".join(f'<div class="nd-acc-item"><button aria-expanded="false">{q}</button><div class="nd-acc-body"><div><p>{a}</p></div></div></div>' for q,a in FAQ)
PH = [
 ("Phase 1","Build","Can we stand this up securely?",["Architecture designed with your team","Platform built as code in your accounts","Your engineers pair with ours from week one"],"Exit · A running platform and its architecture record"),
 ("Phase 2","Operate","Can we keep it reliable and compliant?",["We run it with you on one shared rota","A runbook for every fix we make","Service levels and reports you can check"],"Exit · Runbooks, service levels and governance records"),
 ("Phase 3","Transform","Can our people own it?",["Your team leads, we stand behind them","Training on your own systems","Access and documents move to you"],"Exit · A trained team and a signed handover"),
]
phase_btns = "".join(f'<button role="tab" aria-selected="{"true" if i==0 else "false"}" id="ph{i}" aria-controls="php"><small>{p[0]}</small>{p[1]}</button>' for i,p in enumerate(PH))
import json
svc_btns = "".join(f'<button type="button" role="tab" aria-selected="{"true" if i==0 else "false"}" data-i="{i}">{icon(I[s[1]])}<span>{s[2]}</span><span class="nd-go" aria-hidden="true"><i></i><b></b></span></button>' for i,s in enumerate(SERVICES))
PHOTO_FOR={'devops': 'code', 'assessment': 'board', 'product': 'pair', 'cloud': 'cable', 'observability': 'code', 'security': 'cable', 'talent': 'meet'}
svc_data = json.dumps([dict(id=s[0],url=v3.svc_file(s[0]),name=s[2],line=s[3],phase=s[4],dl=s[5],rp=s[6],img=v2.PHOTOS[PHOTO_FOR[s[0]]][0],alt=v2.PHOTOS[PHOTO_FOR[s[0]]][1]) for s in SERVICES])
S0=SERVICES[0]
svc_acc = "".join(f'''<div class="nd-acc-item"><button aria-expanded="false"><span class="no">{i+1:02d}</span><span class="nm">{s[2]}</span></button><div class="nd-acc-body"><div>
<p class="ln">{s[3]}</p><ul>{"".join(f"<li>{x}</li>" for x in s[5])}</ul><p class="rp">{s[6]}</p><a class="nd-tlink" href="{v3.svc_file(s[0])}">Open the service page {GO}</a></div></div></div>''' for i,s in enumerate(SERVICES))
home = f'''
<section class="nd-stage hero nd-ink" aria-labelledby="h1">
{v3.HERO_CANVAS}
<div class="wrap herowrap"><div class="hvis" aria-hidden="true"></div><div class="htxt">
<h1 class="nd-display" id="h1" data-in>Enterprise infrastructure for national-scale operations</h1>
<p class="nd-lead" data-in>NeuroDynamic helps organizations design, operate, and modernize cloud, AI, and enterprise systems</p>
<div class="nd-acts" data-in><a class="nd-btn nd-tick" href="contact.html">{CTA} {GO}</a><a class="nd-tlink" href="#handover">Build, Operate, and Transform {GO}</a></div>
<p class="hsub" data-in>Start with a 30-minute call with our team. You leave with a roadmap, at no cost.</p>
</div>
</div>
</section>

<section class="stats" aria-label="NeuroDynamic in numbers"><div class="wrap">
<ul class="statrow">
<li data-in><b class="num" data-to="14">14</b><span class="u">yrs</span><span class="lb">Years of experience</span></li>
<li data-in><b class="num" data-to="20">20</b><span class="u">+</span><span class="lb">Projects</span></li>
<li data-in><b class="num" data-to="10">10</b><span class="u">+</span><span class="lb">Technology partner programs</span></li>
</ul>
</div></section>

{v2.tape()}

<section class="sec stmtsec" aria-labelledby="who-h"><div class="wrap">
<p class="nd-kicker" id="who-h" data-in>About Us</p>
<p class="statement" id="stmt">NeuroDynamic is a Saudi owned consultancy focused on delivering technical excellence in the Kingdom. Come to us for innovation, stay with us for engineering superiority.</p>
<div class="morelinks">
<a href="about.html#why" data-in><span class="ml-k nd-data">Why NeuroDynamic</span><span class="ml-t">Saudi-based execution, cross-functional capability and critical sector experience</span><span class="ml-go">{GO}</span></a>
<a href="about.html#team" data-in><span class="ml-k nd-data">The team</span><span class="ml-t"><span class="ml-av" aria-hidden="true">{"".join(f"<i>{t[1]}</i>" for t in v2.TEAM)}</span>Meet our co-founder and three experts</span><span class="ml-go">{GO}</span></a>
</div>
</div></section>

{v2.phases(GO)}

<section class="sec" aria-labelledby="s-h">
<div class="wrap">
<div class="intro"><div><p class="nd-kicker" data-in>Our services</p><h2 class="nd-h2" id="s-h" data-in>Built for secure, scalable, and governed technology operations</h2></div>
<p data-in>Seven services. Pick one to see what you get and what it replaces.</p></div>
<div class="svcpick">
<div class="svclist" role="tablist" aria-label="Services">{svc_btns}</div>
<div class="svcpanel" role="tabpanel" aria-live="polite">
<figure class="ph"><img id="sp-img" src="{v2.PHOTOS["code"][0]}" alt="{v2.PHOTOS["code"][1]}" loading="lazy"><figcaption>Stock photo, stand-in</figcaption></figure>
<div class="sp-body"><span class="chip" id="sp-phase"><i></i>Starts in {S0[4]}</span><h3 class="nd-h3" id="sp-name">{S0[2]}</h3><p id="sp-line">{S0[3]}</p>
<ul id="sp-dl">{"".join(f"<li>{x}</li>" for x in S0[5])}</ul><p class="rp" id="sp-rp">{S0[6]}</p>
<a class="nd-tlink" id="sp-link" href="{v3.svc_file(S0[0])}">Open the service {GO}</a></div>
</div></div>
<div class="nd-acc svcacc" id="svcacc">{svc_acc}</div>
<script type="application/json" id="svcdata">{svc_data}</script>
</div>
</section>

<section class="sec insights" aria-labelledby="in-h"><div class="wrap">
<div class="intro"><div><p class="nd-kicker" data-in>Insights</p><h2 class="nd-h2" id="in-h" data-in>Practical guides for teams that run critical systems</h2></div>
<p data-in>Short reads from our engineering work. {flag("Drafts for your review")}</p></div>
<div class="icards swipe" id="icswipe">{insight_cards(articles.ARTICLES, reveal=False)}</div>
<div class="swdots" aria-hidden="true">{"".join("<i></i>" for _ in articles.ARTICLES)}</div>
<a class="nd-tlink" href="insights.html" style="margin-top:28px" data-in>All guides {GO}</a>
</div></section>

<section class="sec" aria-labelledby="f-h">
<div class="wrap faq">
<div><p class="nd-kicker" data-in>Questions</p><h2 class="nd-h2" id="f-h" data-in style="font-size:36px">Common questions</h2><p class="nd-small" style="margin-top:16px" data-in>Something else? <a href="mailto:info@neurodynamic.sa">info@neurodynamic.sa</a></p></div>
<div class="nd-acc" id="faq">{faq}</div>
</div>
</section>
'''
talk = f'''
<section class="sec talk" id="talk" aria-labelledby="talk-h"><div class="wrap">
<div class="intro" style="margin-bottom:40px"><div><h2 class="nd-h2" id="talk-h" data-in>Contact Us</h2></div></div>
<div class="contact">{contact_form()}
{contact_aside(company=False)}</div>
</div></section>
'''
page("index.html","NeuroDynamic | Enterprise infrastructure, DevOps and AI in Saudi Arabia","NeuroDynamic helps organizations design, operate, and modernize cloud, AI, and enterprise systems. A Saudi owned consultancy in Riyadh for enterprise infrastructure, DevOps operations, and AI integration.",home + closing(href="#talk") + talk, close=False)

# ---------------- SERVICES ----------------
bar = "".join(f'<a href="#{s[0]}">{s[2].split(" and ")[0] if len(s[2])>22 else s[2]}</a>' for s in SERVICES) + f'<a class="nd-btn sm go" href="contact.html" style="height:34px">Contact Us</a>'
def svc(s):
    sid, ic, name, line, ph, dl, rp = s
    chip = f'<span class="chip{" t" if ph=="Transform" else ""}"><i></i>Starts in {ph}</span>'
    return f'''<section class="svc" id="{sid}" aria-labelledby="{sid}-h">
<div class="l" data-in>{icon(I[ic])}<h2 id="{sid}-h">{name}</h2>{chip}</div>
<div class="r" data-in><p>{line}</p><h3>What you get</h3><ul>{"".join(f"<li>{x}</li>" for x in dl)}</ul><p class="rp">{rp}</p><a class="nd-tlink" href="{v3.svc_file(sid)}" style="margin-top:20px">Open the service page {GO}</a></div>
</section>'''
services = f'''
<section class="pagehead"><div class="wrap">
<p class="nd-kicker" data-in>Services</p>
<h1 class="nd-h1" data-in>Services</h1>
<p class="nd-lead" data-in>Enterprise infrastructure, DevOps operations, AI integration, and secure technology execution for modern organizations.</p>
</div></section>
<section class="sec svcphone" aria-label="All seven services" style="padding-top:0"><div class="wrap"><div class="nd-acc svcacc" id="svcacc">{svc_acc}</div></div></section>
{v3.phase_map(SERVICES, icon, I, GO)}
<div class="svclong">
<nav class="nd-secbar" aria-label="On this page">{bar}</nav>
<div class="wrap">{"".join(svc(s) for s in SERVICES[:3])}</div>{v2.photo("pair","ph band")}<div class="wrap">{"".join(svc(s) for s in SERVICES[3:6])}</div>{v2.photo("meet","ph band")}<div class="wrap">{svc(SERVICES[6])}</div>
</div>
'''
page("services.html","Services · NeuroDynamic","Enterprise infrastructure, DevOps operations, AI integration, and secure technology execution for modern organizations.",services)

for s in SERVICES:
    page(v3.svc_file(s[0]), f"{s[2]} · NeuroDynamic", s[3], v3.service_page(s, SERVICES, icon, I, GO, flag, v2.photo))

# ---------------- HOW WE WORK ----------------
own_rows = [
 ("Architecture decisions","both","both","you"),
 ("Writing the platform code","us","both","you"),
 ("On-call and incident response","us","both","you"),
 ("Runbooks and documentation","us","both","you"),
 ("Cloud accounts and admin access","you","you","you"),
 ("Day-to-day changes","us","both","you"),
]
K = {"us":'<span class="k us" title="NeuroDynamic leads"></span><span class="sr">NeuroDynamic leads</span>',
     "both":'<span class="k both" title="Shared"></span><span class="sr">Shared</span>',
     "you":'<span class="k you" title="Your team leads"></span><span class="sr">Your team leads</span>'}
trs = "".join(f'<tr><th scope="row">{r[0]}</th><td class="c">{K[r[1]]}</td><td class="c">{K[r[2]]}</td><td class="c">{K[r[3]]}</td></tr>' for r in own_rows)
steps = [("Contact Us","Connect with NeuroDynamic to discuss your system."),
         ("A written outline","What each phase would involve for that system, and what it would replace."),
         ("A proposal","The price, the length of each phase and the handover date, in writing."),
         ("Build, Operate, Transform","With checks at the end of each phase that both sides sign.")]
hw = f'''
<section class="pagehead"><div class="wrap">
<p class="nd-kicker" data-in>How we work</p>
<h1 class="nd-h1" data-in>Every engagement is planned around the day we leave</h1>
<p class="nd-lead" data-in>We agree the handover date and what your team must be able to do before we start. Then we work toward it in three phases.</p>
</div></section>

<section class="sec wash" aria-labelledby="p-h"><div class="wrap">
<p class="nd-kicker" data-in>The three phases</p><h2 class="nd-h2" id="p-h" data-in>What happens in each phase, and how it ends</h2>
<svg class="drawline" id="dl" viewBox="0 0 1152 60" role="img" aria-label="One line in three parts: Build, Operate, Transform. The last ring fills when the platform is handed over">
<line class="base" x1="0" y1="20" x2="1152" y2="20"/>
<path class="run" d="M0 20H1152" pathLength="1"/>
<circle cx="192" cy="20" r="6"/><circle cx="576" cy="20" r="6"/><circle class="h" cx="960" cy="20" r="6"/>
</svg>
<div class="phasecols">
<div data-in><p class="nd-h3" style="color:var(--ink)">Build</p><p>Can we stand this up securely?</p><h3>What we do</h3><ul><li>Design the architecture with your architects</li><li>Build the platform as code in your accounts</li><li>Pair your engineers with ours from week one</li></ul><p class="exit"><b>Ends with</b>A running platform and its architecture record</p></div>
<div data-in><p class="nd-h3" style="color:var(--ink)">Operate</p><p>Can we keep it reliable and compliant?</p><h3>What we do</h3><ul><li>Run it with you on one shared rota</li><li>Write a runbook for every fix</li><li>Report on service levels each month</li></ul><p class="exit"><b>Ends with</b>Runbooks, service levels and governance records</p></div>
<div data-in><p class="nd-h3" style="color:var(--ink)">Transform</p><p>Can your people own it?</p><h3>What we do</h3><ul><li>Your team leads, we stand behind them</li><li>Train on your own systems, not slides</li><li>Move access and documents to you</li></ul><p class="exit"><b>Ends with</b>A trained team and a signed handover</p></div>
</div>
</div></section>

<section class="sec" aria-labelledby="o-h"><div class="wrap">
<div class="intro"><div><p class="nd-kicker" data-in>Who does what</p><h2 class="nd-h2" id="o-h" data-in>Responsibility moves to your team, one row at a time</h2></div>
<p data-in>The same table goes into every proposal, filled in for your system. You can see in advance when each job becomes yours.</p></div>
<div class="tablewrap" data-in><table class="own"><thead><tr><th scope="col">Job</th><th scope="col" class="c" style="text-align:center">Build</th><th scope="col" style="text-align:center">Operate</th><th scope="col" style="text-align:center">Transform</th></tr></thead><tbody>{trs}</tbody></table></div>
<div class="legend"><span><span class="k us" style="display:inline-block;width:12px;height:12px;border-radius:50%;border:1.25px solid var(--ink);background:var(--ink)"></span>NeuroDynamic leads</span><span><span style="display:inline-block;width:12px;height:12px;border-radius:50%;border:1.25px solid var(--ink);background:linear-gradient(90deg,var(--ink) 50%,transparent 50%)"></span>Shared</span><span><span style="display:inline-block;width:12px;height:12px;border-radius:50%;border:1.25px solid var(--signal-text);background:var(--signal)"></span>Your team leads</span></div>
</div></section>

{v3.handover_band()}
<section class="sec" aria-labelledby="st-h"><div class="wrap intro" style="margin-bottom:0">
<div><p class="nd-kicker" data-in>Getting started</p><h2 class="nd-h2" id="st-h" data-in>From first call to a signed plan</h2></div>
<ol class="nd-steps" style="grid-column:7 / span 6" data-in>{"".join(f"<li><b>{a}</b><p>{b}</p></li>" for a,b in steps)}</ol>
</div></section>
'''
page("how-we-work.html","How we work · NeuroDynamic","Build, Operate, Transform: how NeuroDynamic plans every engagement around the handover to your team.",hw)

# ---------------- ABOUT ----------------
about = f'''
<section class="pagehead"><div class="wrap">
<p class="nd-kicker" data-in>About Us</p>
<h1 class="nd-h1" data-in>Creating impact through partnerships and innovation</h1>
<p class="nd-lead" data-in>NeuroDynamic is a Saudi owned consultancy focused on delivering technical excellence in the Kingdom. Pioneering the Build, Operate and Transform model, we commit to redefine how technology is delivered by raising the standards and capabilities of our clients. Come to us for innovation, stay with us for engineering superiority.</p>
</div></section>

<section class="sec" style="padding-top:24px" aria-labelledby="a-h"><div class="wrap">
<div class="intro" style="margin-bottom:0"><div><h2 class="nd-h2" id="a-h" data-in style="font-size:36px">What do we do?</h2></div>
<div class="prose" style="grid-column:7 / span 6" data-in>
<p>NeuroDynamic builds software. We can deliver the full stack from infrastructure automation to an end user experience. Our team includes global pioneers in DevOps, automation, and modernization.</p>
</div></div>
<div class="traits three">
<div data-in><h3 class="nd-h4">Cloud Architecture</h3><p>We design scalable, cost-optimized solutions on AWS, Azure, and private cloud.</p></div>
<div data-in><h3 class="nd-h4">AI Infrastructure</h3><p>We create sustainable infrastructure powering AI workloads, including renewable-powered data centers.</p></div>
<div data-in><h3 class="nd-h4">Talent Development</h3><p>We transfer global expertise to Saudi engineers complemented by technical workshops to upskill your teams.</p></div>
</div></div></section>

{v3.belief_band()}
<section class="split rev" id="why" aria-labelledby="w-h">
{v2.photo("board","ph split-ph")}
<div class="split-txt"><h2 class="nd-h2" id="w-h" data-in style="font-size:36px">Why NeuroDynamic</h2>
<div class="nd-replaces" style="margin-top:20px;grid-template-columns:minmax(0,1fr)">
<article data-in><h3 class="nd-h4" style="margin:0">Saudi-Based Execution</h3><p class="nd-small">Local presence with global technical expertise for enterprise and government technology initiatives.</p></article>
<article data-in><h3 class="nd-h4" style="margin:0">Cross-Functional Capability</h3><p class="nd-small">Cloud, DevOps, integrations, AI infrastructure, automation, and enterprise operations working as one system.</p></article>
<article data-in><h3 class="nd-h4" style="margin:0">Build, Operate, and Transform</h3><p class="nd-small">From architecture and implementation to governance, operations, and continuous improvement.</p></article>
<article data-in><h3 class="nd-h4" style="margin:0">Security and Reliability</h3><p class="nd-small">Operational models designed to support reliability, continuity, escalation, and controlled change.</p></article>
<article data-in><h3 class="nd-h4" style="margin:0">Critical Sector Experience</h3><p class="nd-small">Supporting technology environments across defense, finance, education, energy, healthcare, and logistics.</p></article>
</div></div>
</section>

{v2.team()}
'''
page("about.html","About Us · NeuroDynamic","NeuroDynamic is a Saudi owned consultancy focused on delivering technical excellence in the Kingdom.",about)


# ---------------- INSIGHTS ----------------
ins = f'''
<section class="pagehead"><div class="wrap">
<p class="nd-kicker" data-in>Insights</p>
<h1 class="nd-h1" data-in>Practical guides for teams that run critical systems</h1>
<p class="nd-lead" data-in>Short reads from our engineering work on cloud, AI infrastructure, security and handover. {flag("Drafts for your review")}</p>
</div></section>
<section class="sec" style="padding-top:8px"><div class="wrap"><div class="icards">{insight_cards(articles.ARTICLES)}</div></div></section>
'''
page("insights.html","Insights · NeuroDynamic","Practical guides from NeuroDynamic on cloud, AI infrastructure, security and handover.",ins)
for x in articles.ARTICLES:
    others = [o for o in articles.ARTICLES if o is not x]
    art = f'''
<article class="post">
<header class="pagehead"><div class="wrap">
<p class="nd-kicker" data-in><a href="insights.html">Insights</a> · {x['topic']} · {x['mins']} min read</p>
<h1 class="nd-h1" data-in>{x['title']}</h1>
<p class="nd-lead" data-in>{x['summary']}</p>
<p class="byline" data-in>NeuroDynamic engineering · 18 Dec 2026 {flag("Draft for your review")}</p>
</div></header>
<div class="wrap"><div class="postbody">{x['body']}</div></div>
</article>
<section class="sec wash" aria-labelledby="more-h"><div class="wrap">
<p class="nd-kicker" data-in>Keep reading</p><h2 class="nd-h2" id="more-h" data-in style="font-size:36px">More guides</h2>
<div class="icards two">{insight_cards(others)}</div>
</div></section>
'''
    page(f"insight-{x['slug']}.html", f"{x['title']} · NeuroDynamic", x['summary'], art)

# ---------------- CONTACT ----------------
FORM = contact_form(); ASIDE = contact_aside()
contact = f'''
<section class="pagehead"><div class="wrap">
<p class="nd-kicker" data-in>Contact Us</p>
<h1 class="nd-h1" data-in>Contact Us</h1>
<p class="nd-lead" data-in>Connect with NeuroDynamic to discuss cloud infrastructure, AI operations, DevOps, integrations, and enterprise governance for your organization.</p>
<p class="offer" data-in>Start with a 30-minute call with our team. You leave with a roadmap, at no cost.</p>
</div></section>
<section class="sec" style="padding-top:8px"><div class="wrap contact">
{FORM}
{ASIDE}
</div></section>
'''
page("contact.html","Contact Us · NeuroDynamic","Connect with NeuroDynamic to discuss cloud infrastructure, AI operations, DevOps, integrations, and enterprise governance for your organization.",contact, close=False)

thanks = f'''
<section class="pagehead" style="min-height:52vh"><div class="wrap">
<p class="nd-kicker" data-in>Message sent</p>
<h1 class="nd-h1" data-in>Thank you, your message is with our engineers</h1>
<p class="nd-lead" data-in>We will reply to the email you gave us. While you wait, you can read how an engagement runs.</p>
<div class="nd-acts" style="margin-top:32px" data-in><a class="nd-btn" href="how-we-work.html">See how we work {GO}</a><a class="nd-tlink" href="index.html">Back to the homepage {GO}</a></div>
</div></section>
'''
page("thank-you.html","Thank you · NeuroDynamic","Your message to NeuroDynamic has been sent.",thanks, close=False)
# shells for the live repository (Hugo fills the title and the Markdown body)
legal = '''
<section class="pagehead"><div class="wrap"><h1 class="nd-h1" data-in>__ND_TITLE__</h1></div></section>
<section class="sec" style="padding-top:8px"><div class="wrap"><div class="postbody legal">__ND_CONTENT__</div></div></section>
'''
page("legal-shell.html","__ND_TITLE__ · NeuroDynamic","__ND_DESC__",legal, close=False)
nf = f'''
<section class="pagehead" style="min-height:52vh"><div class="wrap">
<p class="nd-kicker" data-in>Page not found</p>
<h1 class="nd-h1" data-in>We couldn't find that page</h1>
<p class="nd-lead" data-in>The address may have changed when the site was updated.</p>
<div class="nd-acts" style="margin-top:32px" data-in><a class="nd-btn" href="index.html">Back to the homepage {GO}</a><a class="nd-tlink" href="contact.html">Contact Us {GO}</a></div>
</div></section>
'''
page("404.html","Page not found · NeuroDynamic","This page could not be found.",nf, close=False)
print("built", sorted(f for f in os.listdir(OUT) if f.endswith(".html")))
