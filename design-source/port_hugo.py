"""Port the built draft (/home/user/site) into the live Hugo repository as launch-ready pages.

Each page becomes a standalone Hugo layout (layouts/_default/nd-*.html, layouts/index.html, layouts/404.html)
plus a content file whose front matter picks that layout and keeps today's addresses.
Draft-only things are stripped here: draft bar, yellow tags, stand-in captions, the artifact form helper.
Usage: python3 -I port_hugo.py <built site dir> <repo dir>
"""
import os, re, sys, shutil, html

SRC, REPO = sys.argv[1], sys.argv[2]
SITE = "https://www.neurodynamic.sa"
SHOW_LINKEDIN = os.environ.get("ND_LINKEDIN", "")      # company page URL once Abadi confirms it
SHOW_IDS = os.environ.get("ND_SHOW_IDS") == "1"         # unified number and VAT in the footer / contact page
LAY = os.path.join(REPO, "layouts")
CON = os.path.join(REPO, "content", "english")

def url_of(name):
    n = name[:-5]
    if n == "index": return "/"
    if n.startswith("service-"): return f"/services/{n[8:]}/"
    if n.startswith("insight-"): return f"/insights/{n[8:]}/"
    return f"/{n}/"

PAGES = ["index", "services", "about", "contact", "how-we-work", "insights", "thank-you"] + \
        sorted(f[:-5] for f in os.listdir(SRC) if re.match(r"(service|insight)-[a-z-]+\.html$", f))

def pretty(s):
    s = re.sub(r'(?<=["\'(])((?:service|insight)-[a-z-]+|index|services|about|contact|how-we-work|insights|thank-you)\.html',
               lambda m: url_of(m.group(1) + ".html"), s)
    s = re.sub(r'(?<=["\'])(css|js|img|fonts)/', r'/\1/', s)
    s = s.replace(f"{SITE}/privacy-policy/", "/privacy-policy/").replace(f"{SITE}/terms-conditions/", "/terms-conditions/")
    return s

def launch(s):
    s = re.sub(r'<meta name="claude:search"[^>]*>\n', '', s)
    s = re.sub(r'<div class="draftbar">.*?</div>\n', '', s)
    s = re.sub(r'\s*<span class="flag">[^<]*</span>', '', s)
    s = s.replace('<figcaption>Stock photo, stand-in</figcaption>', '')
    s = re.sub(r'<script type="module">const h=self\.claude\?\.hot.*?</script>\n', '', s, flags=re.S)
    s = re.sub(r"<script>\{const f=document\.querySelector\('form\[name=contact\]'\).*?</script>\n", '', s, flags=re.S)
    s = s.replace('<span class="ar-next">العربية: coming next</span>', '')
    if SHOW_LINKEDIN:
        s = s.replace('https://www.linkedin.com/company/neurodynamic', SHOW_LINKEDIN)
    else:
        s = re.sub(r'<li><a href="https://www\.linkedin\.com/company/neurodynamic"[^>]*>LinkedIn</a>\s*</li>', '', s)
    if not SHOW_IDS:
        s = re.sub(r'<span>Unified number \d+</span><span>VAT \d+</span>', '', s)
        s = re.sub(r'<dt>Company</dt><dd>.*?</dd>', '', s, flags=re.S)
    return s

import json as _json
ORG_LD = _json.dumps({"@context": "https://schema.org", "@graph": [
 {"@type": "Organization", "@id": SITE + "/#org", "name": "NeuroDynamic", "alternateName": "نيرو دايناميك", "url": SITE + "/",
  "logo": SITE + "/img/logo-512.png", "image": SITE + "/img/share.jpg", "email": "info@neurodynamic.sa",
  "description": "NeuroDynamic helps organizations design, operate, and modernize cloud, AI, and enterprise systems.",
  "address": {"@type": "PostalAddress", "streetAddress": "King Abdulaziz Road, Al Arid", "addressLocality": "Riyadh", "postalCode": "13342", "addressCountry": "SA"},
  "areaServed": {"@type": "Country", "name": "Saudi Arabia"}},
 {"@type": "WebSite", "@id": SITE + "/#site", "url": SITE + "/", "name": "NeuroDynamic", "inLanguage": "en", "publisher": {"@id": SITE + "/#org"}}]}, ensure_ascii=False)

def seo(s, canon, title_expr=None):
    m = re.search(r'<meta name="description" content="([^"]*)">', s)
    t = re.search(r'<title>(.*?)</title>', s).group(1)
    d = m.group(1) if m else ""
    tags = (f'\n<link rel="canonical" href="{canon}">'
            f'\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="NeuroDynamic">'
            f'\n<meta property="og:title" content="{t}">\n<meta property="og:description" content="{d}">'
            f'\n<meta property="og:url" content="{canon}">\n<meta property="og:locale" content="en_US">'
            f'\n<meta property="og:image" content="{SITE}/img/share.jpg">\n<meta property="og:image:type" content="image/jpeg">'
            f'\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">'
            f'\n<meta property="og:image:alt" content="NeuroDynamic: enterprise infrastructure for national-scale operations">'
            f'\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="{t}">'
            f'\n<meta name="twitter:description" content="{d}">\n<meta name="twitter:image" content="{SITE}/img/share.jpg">')
    if canon.rstrip("/") == SITE:
        tags += '\n<script type="application/ld+json">' + ORG_LD + '</script>'

    return s.replace(m.group(0), m.group(0) + tags, 1) if m else s

def tpl_escape(s):
    return s.replace("{{", '{{ "{{" }}')

def front(**kw):
    out = ["---"]
    for k, v in kw.items():
        if v is None: continue
        if isinstance(v, bool): out.append(f"{k}: {str(v).lower()}")
        elif isinstance(v, str): out.append(f'{k}: "{v}"')
        else: out.append(f"{k}: {v}")
    return "\n".join(out) + "\n---\n"

os.makedirs(os.path.join(LAY, "_default"), exist_ok=True)
os.makedirs(CON, exist_ok=True)
for name in PAGES:
    raw = open(os.path.join(SRC, name + ".html"), encoding="utf-8").read()
    url = url_of(name + ".html")
    s = seo(pretty(launch(raw)), SITE + url)
    title = html.unescape(re.search(r'<title>(.*?)</title>', s).group(1))
    desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)">', s).group(1))
    if name == "index":
        open(os.path.join(LAY, "index.html"), "w", encoding="utf-8").write(tpl_escape(s))
        open(os.path.join(CON, "_index.md"), "w", encoding="utf-8").write(front(title=title, description=desc))
        continue
    lay = "nd-" + name
    open(os.path.join(LAY, "_default", lay + ".html"), "w", encoding="utf-8").write(tpl_escape(s))
    fm = dict(title=title.replace(" · NeuroDynamic", ""), description=desc, layout=lay, draft=False)
    if name.startswith(("service-", "insight-")) or name in ("how-we-work", "insights", "thank-you"):
        fm["url"] = url
    txt = front(**fm)
    if name == "thank-you":
        txt = txt.replace("\n---\n", "\nsitemap:\n  disable: true\n---\n", 1) if False else txt[:-4] + "sitemap:\n  disable: true\n---\n"
    open(os.path.join(CON, name + ".md"), "w", encoding="utf-8").write(txt)

# Privacy Policy and Terms keep their Markdown; our shell supplies header, footer and type
shell = seo(pretty(launch(open(os.path.join(SRC, "legal-shell.html"), encoding="utf-8").read())), "__CANON__")
shell = tpl_escape(shell)
shell = (shell.replace("__ND_TITLE__ · NeuroDynamic", "{{ .Title }} · NeuroDynamic")
              .replace("__ND_TITLE__", "{{ .Title }}")
              .replace("__ND_DESC__", "{{ .Description }}")
              .replace("__ND_CONTENT__", "{{ .Content }}")
              .replace("__CANON__", SITE + "{{ .RelPermalink }}"))
open(os.path.join(LAY, "_default", "nd-legal.html"), "w", encoding="utf-8").write(shell)
LEGAL_DESC = {"privacy-policy": "How NeuroDynamic collects, uses and protects personal data under the Saudi Personal Data Protection Law.",
              "terms-conditions": "The terms and conditions for using the NeuroDynamic website."}
for n, d in LEGAL_DESC.items():
    p = os.path.join(CON, n + ".md")
    body = open(p, encoding="utf-8").read()
    fm_end = body.index("---", 3) + 3
    old = body[:fm_end]
    t = re.search(r'title:\s*"([^"]*)"', old).group(1)
    open(p, "w", encoding="utf-8").write(front(title=t, description=d, layout="nd-legal", draft=False) + body[fm_end:].lstrip("\n").join(["\n", ""]))

nf = seo(pretty(launch(open(os.path.join(SRC, "404.html"), encoding="utf-8").read())), SITE + "/404.html")
open(os.path.join(LAY, "404.html"), "w", encoding="utf-8").write(tpl_escape(nf))

# static assets served as they are
for d in ("css", "js", "fonts", "img"):
    dst = os.path.join(REPO, "static", d)
    if os.path.isdir(dst): shutil.rmtree(dst)
    shutil.copytree(os.path.join(SRC, d), dst)
print("ported", len(PAGES), "pages + legal shell + 404")
