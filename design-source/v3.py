# v0.3 parts: Kingdom hero (option 26), one page per service, services phase map, handover checklist band, about facts
import html
from logos import LOGOS
LG = {n: g for n, g, _ in LOGOS}

def svc_file(sid): return f"service-{sid}.html"

HERO_CANVAS = '<canvas class="kfield" aria-hidden="true"></canvas>'

# per-service detail: steps (title, text), tools, faqs, photo, related
DETAIL = {
 "devops": dict(
  steps=[("Set up","Pipelines, environments defined as code and the container platform go into your accounts, with your engineers in the repository from the first week."),
         ("Run","We run releases with your team, fix what slows them down, and write down every change to how the platform is built."),
         ("Hand over","Your engineers own the pipelines and the platform code, and run releases without us in the room.")],
  tools=["Kubernetes","Docker","Terraform","GitLab","Red Hat","AWS"],
  faqs=[("Can you work with the tools we already use?","Yes. We start from what you have and replace a tool only when it blocks the work, with the reason in writing."),
        ("Will releases stop while you rebuild the pipeline?","No. The new pipeline runs beside the old one until your team is ready to switch.")],
  photo="code", related=["cloud","security"]),
 "assessment": dict(
  steps=[("Look","We interview your people, read the code and the architecture, and watch how releases and incidents really happen."),
         ("Report","We present the findings to your leaders and engineers together, with each risk ranked by what it would cost you."),
         ("Plan","You keep a plan your team can act on with or without us, and the evidence behind every finding.")],
  tools=["AWS","Microsoft Azure","Google Cloud","Oracle Cloud","Kubernetes"],
  faqs=[("How long does an assessment take?","It depends on the size of the system. We agree the scope and the date of the readout before we start."),
        ("Do we have to hire you for the work that follows?","No. The plan is written so your own team, or another supplier, can deliver it.")],
  photo="board", related=["cloud","product"]),
 "product": dict(
  steps=[("Plan","We agree the scope, the first release and who on your side owns each part, before any code is written."),
         ("Deliver","We build in short cycles in your repositories, with your engineers pairing with ours, until a working release is in production."),
         ("Hand over","Code, tests and documents sit in your accounts, and your engineers have shipped changes on their own.")],
  tools=["GitLab","Docker","Kubernetes","AWS","Microsoft Azure","Datadog"],
  faqs=[("Who owns the code?","You do, from the first commit. It lives in your repositories, under your accounts."),
        ("Can our engineers join the build?","Yes, and we plan for it. They pair with ours from the first week.")],
  photo="pair", related=["devops","talent"]),
 "cloud": dict(
  steps=[("Design","We design the target platform with your architects, including where data must live and what it will cost to run."),
         ("Move","We move systems in planned steps, each with a tested way back, so nothing is switched over blind."),
         ("Hand over","Your team runs the platform, reads the cost reports and approves changes to the architecture.")],
  tools=["AWS","Microsoft Azure","Google Cloud","Oracle Cloud","Huawei Cloud","Alibaba Cloud","Terraform"],
  faqs=[("Can our data stay inside the Kingdom?","We design for where your data has to live. Several providers run cloud regions in the Kingdom today, and private infrastructure is also an option."),
        ("Do you work with one cloud provider only?","No. We work with AWS, Azure and private infrastructure, and choose with you based on your rules and costs.")],
  photo="cable", related=["devops","observability"]),
 "observability": dict(
  steps=[("Instrument","We add metrics, logs and traces to the systems that matter, and agree with your team which questions they must answer."),
         ("Run","Alerts reach the right person with a runbook attached, and we tune them until people trust them."),
         ("Hand over","Your team owns the dashboards, the alerts and the data pipelines, and changes them without us.")],
  tools=["Datadog","Databricks","Kubernetes","AWS","Google Cloud"],
  faqs=[("Will we be flooded with alerts?","We start with a small set tied to what your users feel, and add more only when a real incident shows a gap."),
        ("Where is the monitoring data kept?","Where your rules require. We plan storage and how long data is kept with you, before we collect anything.")],
  photo="meet", related=["security","cloud"]),
 "security": dict(
  steps=[("Build in","Security checks go into every pipeline, and policies are written as code so they run on every change."),
         ("Run","We track each finding until it is fixed, and keep the evidence an auditor will ask for as the work happens."),
         ("Hand over","Your team owns the checks, the policies and the evidence, and runs the next audit themselves.")],
  tools=["GitLab","Kubernetes","Terraform","Red Hat","AWS","Microsoft Azure"],
  faqs=[("Will security checks slow our releases?","They add some time to each change. We tune them with your team so the slow checks run where they cost least."),
        ("Do you help with audits?","We keep evidence as the work happens, so it is ready when an auditor asks. Which standards apply is agreed with you at the start.")],
  photo="cable", related=["devops","observability"]),
 "talent": dict(
  steps=[("Pair","Your engineers work beside ours on the real platform every day, not in a separate classroom."),
         ("Teach","Workshops built around your own systems fill the gaps we see while pairing."),
         ("Sign off","When your team can run the platform alone, both sides sign the handover.")],
  tools=[],
  faqs=[("Is training a separate project?","It can be. It works best inside a delivery project, where people learn on the systems they will run."),
        ("How do you know a team is ready?","We agree the checklist at the start: the jobs your team must do alone. The handover is signed when every item is done.")],
  photo="meet", related=["product","devops"]),
}

def tools(names, flag):
    if not names: return ""
    tiles = "".join(f'<li>{LG.get(n) or ""}<span>{html.escape(n)}</span></li>' for n in names)
    return f'''<section class="sec tools-sec" aria-labelledby="tl-h"><div class="wrap">
<div class="intro"><div><p class="nd-kicker" data-in>Tools</p><h2 class="nd-h2" id="tl-h" data-in style="font-size:36px">What we build it with</h2></div>
<p data-in>Chosen with you for your rules and your team's skills. {flag("Keep only tools you really use")}</p></div>
<ul class="tools" data-in>{tiles}</ul>
<p class="nd-source" style="margin-top:16px">Names and logos belong to their owners; showing them does not mean a partnership.</p>
</div></section>'''

def service_page(s, all_services, icon, I, GO, flag, photo):
    sid, ic, name, line, ph, dl, rp = s
    d = DETAIL[sid]
    by = {x[0]: x for x in all_services}
    chip = f'<span class="chip{" t" if ph=="Transform" else ""}"><i></i>Starts in {ph}</span>'
    cards = "".join(f'<article data-in><span class="nd-data">0{i+1}</span><p>{x}</p></article>' for i,x in enumerate(dl))
    steps = "".join(f'<div class="rstep{" ho" if t in ("Hand over","Sign off") else ""}" data-in><span class="num nd-data">Step {i+1}</span><h3 class="nd-h3">{t}</h3><p>{x}</p></div>' for i,(t,x) in enumerate(d["steps"]))
    faq = "".join(f'<div class="nd-acc-item"><button aria-expanded="false">{q}</button><div class="nd-acc-body"><div><p>{a}</p></div></div></div>' for q,a in d["faqs"])
    rel = "".join(f'<a class="relcard" href="{svc_file(r)}" data-in>{icon(I[by[r][1]])}<span class="nd-data">Starts in {by[r][4]}</span><h3 class="nd-h4">{by[r][2]}</h3><p>{by[r][3]}</p>{GO}</a>' for r in d["related"])
    return f'''
<section class="pagehead svchead"><div class="wrap">
<p class="crumb nd-data" data-in><a href="services.html">Services</a> <span aria-hidden="true">/</span> {name}</p>
<div class="svch-top" data-in>{icon(I[ic],"nd-icon lg")}{chip}</div>
<h1 class="nd-h1" data-in>{name}</h1>
<p class="nd-lead" data-in>{line}</p>
<div class="nd-acts" data-in><a class="nd-btn nd-tick" href="contact.html">Contact Us {GO}</a><a class="nd-tlink" href="services.html">All services {GO}</a></div>
<p data-in style="margin-top:20px">{flag("New page: review the copy")}</p>
</div></section>

<section class="sec get" aria-labelledby="g-h" style="padding-top:24px"><div class="wrap">
<div class="intro"><div><p class="nd-kicker" data-in>What you get</p><h2 class="nd-h2" id="g-h" data-in style="font-size:36px">Three things your team keeps</h2></div>
<p data-in>Each one is in your accounts, under your name, before we leave.</p></div>
<div class="getcards">{cards}</div>
</div></section>

<section class="nd-stage nd-ink runs" aria-labelledby="r-h"><div class="wrap">
<p class="nd-kicker" data-in>How it runs</p><h2 class="nd-h2" id="r-h" data-in>From the first week to the day it is yours</h2>
<div class="rsteps">{steps}</div>
</div></section>

<section class="split" aria-label="What it replaces">
{photo(d["photo"],"ph split-ph")}
<div class="split-txt"><p class="nd-kicker" data-in>What it replaces</p>
<p class="statement" data-in>{rp}</p></div>
</section>

{tools(d["tools"], flag)}

<section class="sec wash" aria-labelledby="q-h"><div class="wrap faq">
<div><p class="nd-kicker" data-in>Questions</p><h2 class="nd-h2" id="q-h" data-in style="font-size:36px">Common questions</h2></div>
<div class="nd-acc" id="faq">{faq}</div>
</div></section>

<section class="sec" aria-labelledby="rel-h"><div class="wrap">
<p class="nd-kicker" data-in>Often paired with</p><h2 class="nd-h2" id="rel-h" data-in style="font-size:36px">Related services</h2>
<div class="rel">{rel}</div>
</div></section>
'''

def phase_map(all_services, icon, I, GO):
    cols = ""
    for ph, q in [("Build","Can we stand this up securely?"),("Operate","Can we keep it reliable and compliant?"),("Transform","Can our people own it?")]:
        items = "".join(f'<li><a href="{svc_file(s[0])}">{icon(I[s[1]])}<span>{s[2]}</span>{GO}</a></li>' for s in all_services if s[4]==ph)
        cols += f'<div class="pcol" data-in><p class="nd-kicker">Starts in</p><h3 class="nd-h3">{ph}</h3><p class="q">{q}</p><ul>{items}</ul></div>'
    return f'''<section class="nd-stage nd-ink pmap" aria-labelledby="pm-h"><div class="wrap">
<p class="nd-kicker" data-in>Build, Operate, and Transform</p><h2 class="nd-h2" id="pm-h" data-in>From architecture and implementation to governance, operations, and continuous improvement</h2>
<div class="pcols">{cols}</div></div></section>'''

HANDOVER = [
 ("Repositories and pipelines","In your accounts, with your engineers as owners"),
 ("Cloud accounts and admin access","Moved to named people on your side"),
 ("Runbooks","One for every fix we made while running it"),
 ("The on-call rota","Your engineers on it, with us standing behind them until sign-off"),
 ("The architecture record","Every major decision, with the reason it was made"),
 ("Training records","What each engineer has run alone, checked by both sides"),
]
def handover_band():
    items = "".join(f'<li data-in><span class="tick" aria-hidden="true"></span><div><b>{a}</b><p>{b}</p></div></li>' for a,b in HANDOVER)
    return f'''<section class="nd-stage nd-ink hcheck" aria-labelledby="hc-h"><div class="wrap">
<div class="hc-grid"><div><p class="nd-kicker" data-in>The signed handover</p><h2 class="nd-h2" id="hc-h" data-in>What your team holds on the last day</h2>
<p class="nd-lead" data-in style="margin-top:20px">Both sides sign it. Until every line is true, we stay.</p></div>
<ul class="hlist">{items}</ul></div></div></section>'''

def belief_band():
    return '''<section class="nd-stage nd-ink belief" aria-label="What we believe"><div class="wrap">
<p class="nd-kicker" data-in>What we believe</p>
<p class="statement" id="stmt">We believe learning is the only sustainable advantage in the rapidly evolving technology landscape and support Saudi sovereignty by building locally while training Saudi talent with global expertise</p>
</div></section>'''
