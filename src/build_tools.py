"""Builds site/tools/*/index.html from src/tools/*/body.html (page shell, SEO meta, JSON-LD, FAQ)."""
import json, html
import os
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.join(HERE,'..','site')
SITE='https://felixgeo90.com'
FAV="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230F766E'/%3E%3Ctext x='16' y='21' font-family='Arial' font-weight='700' font-size='14' text-anchor='middle' fill='white'%3EFG%3C/text%3E%3C/svg%3E"
TOOLS=[
 dict(slug='cctv-storage',tab='CCTV storage',title='CCTV Storage Calculator for MOI-SSD Qatar (120 Days) | Felix George',
  h1='CCTV storage calculator',kicker='TOOL 01 · MOI-SSD QATAR',
  desc='Free CCTV storage calculator for Qatar MOI-SSD 120-day retention. Full HD cameras at 2.5 Mbps, 8/16-bay NVR or 24/48-bay JBOD, RAID 5/6, with or without hot spare.',
  lead='Size CCTV storage for Qatar’s 120-day MOI-SSD retention. Enter the number of Full HD cameras and bitrate, pick an NVR or JBOD, RAID 5/6 and hot spare, and get storage, unit and disk counts.',
  faq=[('How long must CCTV recordings be kept in Qatar?','Under Law No. 9 of 2011, enforced by the MOI Security Systems Department (SSD), CCTV recordings must be kept for 120 days.'),
       ('How much storage does a Full HD camera need for 120 days?','At 2.5 Mbps, typical for 1080p at 15 fps with H.264, one camera needs about 3.2 TB for 120 days of 24/7 recording. H.265 cuts that by around 40%.'),
       ('Should I use RAID 5 or RAID 6 for CCTV?','RAID 6 survives two disk failures per group, which is safer for large arrays of high-capacity disks with long rebuild times. RAID 5 gives more usable capacity per disk.')]),
 dict(slug='pue',tab='PUE',title='PUE Calculator: Data Center Power Usage Effectiveness | Felix George',
  h1='PUE calculator',kicker='TOOL 02 · ENERGY EFFICIENCY',
  desc='Free data center PUE calculator. Enter IT, cooling and electrical loss loads to get PUE, DCiE, annual energy, cost and CO2, plus savings from a target PUE.',
  lead='Turn IT, cooling and electrical losses into PUE and DCiE, see where the power goes, and estimate the energy, cost and CO₂ saved by reaching a target PUE.',
  faq=[('What is PUE?','Power Usage Effectiveness is total facility power divided by IT equipment power. A PUE of 1.0 would mean every watt goes to IT; real facilities are higher because of cooling and electrical losses.'),
       ('What is a good PUE?','Below 1.4 is efficient for most facilities; below 1.2 is excellent. Hot climates such as Qatar make low PUE harder because cooling works harder for more of the year.'),
       ('What is DCiE?','Data Center infrastructure Efficiency is the inverse of PUE, shown as a percentage: IT power divided by total facility power.')]),
 dict(slug='ups-runtime',tab='UPS runtime',title='UPS Load & Battery Runtime Calculator (VRLA / Li-ion) | Felix George',
  h1='UPS load &amp; runtime calculator',kicker='TOOL 03 · CRITICAL POWER',
  desc='Free UPS load and battery runtime calculator. Check UPS loading and estimate runtime for VRLA or lithium-ion battery strings with a runtime-vs-load curve.',
  lead='Check how loaded your UPS is and estimate how long the batteries will carry the critical load, for VRLA or lithium-ion strings.',
  faq=[('How is UPS battery runtime calculated?','Battery current is the load divided by inverter efficiency and DC bus voltage. Runtime then follows the battery’s discharge curve; this tool approximates it with Peukert’s law.'),
       ('What UPS load percentage is recommended?','Many designs keep normal UPS load at or below about 80% to leave headroom for growth, inrush and redundancy schemes such as N+1 or 2N.'),
       ('Why use an aging factor?','Battery capacity falls over its life. Sizing with an 80% factor makes sure the bank still meets the runtime at end of life.')]),
]
def page(t):
    body=open(os.path.join(HERE,'tools',t['slug'],'body.html')).read()
    url=f"{SITE}/tools/{t['slug']}/"
    ld=[{"@context":"https://schema.org","@type":"WebApplication","name":html.unescape(t['h1']).capitalize(),"url":url,"description":t['desc'],"applicationCategory":"EngineeringApplication","operatingSystem":"Any (web browser)","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"author":{"@type":"Person","name":"Felix George","url":SITE+"/"}},
        {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":SITE+"/"},{"@type":"ListItem","position":2,"name":"Tools","item":SITE+"/#tools"},{"@type":"ListItem","position":3,"name":html.unescape(t['h1']).capitalize(),"item":url}]},
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in t['faq']]}]
    tabs=''.join(f'<a href="../{x["slug"]}/"{" class=\"on\" aria-current=\"page\"" if x is t else ""}>{x["tab"]}</a>' for x in TOOLS)
    faq=''.join(f'<details class="card" style="padding:20px 24px"><summary style="cursor:pointer;font-weight:600;font-size:16px;min-height:28px">{q}</summary><p style="margin:10px 0 0">{a}</p></details>' for q,a in t['faq'])
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#F5F7FA">
<title>{t['title']}</title>
<meta name="description" content="{t['desc']}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Felix George">
<meta property="og:title" content="{t['title']}"><meta property="og:description" content="{t['desc']}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/assets/og-image.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{SITE}/assets/og-image.jpg">
<link rel="icon" href="{FAV}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/site.css?v=20261214b">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>
<body>
<div class="progress"></div>
<header class="nav"><div class="wrap">
  <a class="brand" href="../../"><img src="../../assets/felix-george.jpg" alt="">Felix George</a>
  <nav class="links" aria-label="Main"><a href="../../#explore">3D data center</a><a href="../../#tools">Tools</a><a href="../../#expertise">Expertise</a><a href="../../#github">GitHub</a><a href="../../#contact">Contact</a></nav>
  <div style="display:flex;gap:10px;align-items:center"><a class="btn pri sm" href="https://wa.me/97450956455">Let's talk</a><button class="menu-btn" aria-label="Open menu" aria-expanded="false"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B1220" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
</div></header>
<nav class="drawer" aria-label="Mobile"><a href="../../">Home</a><a href="../cctv-storage/">CCTV storage calculator</a><a href="../pue/">PUE calculator</a><a href="../ups-runtime/">UPS runtime calculator</a><a href="https://wa.me/97450956455">Chat on WhatsApp</a></nav>
<main>
<section class="tool-hero"><div class="wrap">
  <nav class="crumb" aria-label="Breadcrumb"><a href="../../">Home</a> / <a href="../../#tools">Tools</a> / {t['tab']}</nav>
  <div class="eyebrow">{t['kicker']}</div>
  <h1>{t['h1']}</h1>
  <p class="lead" style="margin-top:16px">{t['lead']}</p>
  <div class="tabs">{tabs}</div>
</div></section>
{body}
<section class="wrap" style="padding:20px 24px 60px">
  <h2 style="font-size:32px;margin-bottom:20px">Frequently asked questions</h2>
  <div class="grid" style="gap:12px">{faq}</div>
  <div class="card" style="margin-top:24px;display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between">
    <div style="display:flex;gap:16px;align-items:center"><img src="../../assets/felix-george.jpg" alt="Felix George" style="width:64px;height:64px;border-radius:50%;object-fit:cover"><div><b style="font-family:var(--display);font-size:20px">Built by Felix George</b><p style="margin:2px 0 0">Technical Lead – Critical Infrastructure · RCDD · ATD · PMP · CPP</p></div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn pri" href="https://wa.me/97450956455">Discuss your project</a><a class="btn ghost" href="https://github.com/geofelix90" target="_blank" rel="noopener">GitHub</a></div>
  </div>
</section>
</main>
<footer><div class="wrap"><span>© 2026 Felix George · Doha, Qatar</span><span><a href="../../">Home</a> · <a href="https://www.linkedin.com/in/felixgeorge90/" target="_blank" rel="noopener">LinkedIn</a> · <a href="https://github.com/geofelix90" target="_blank" rel="noopener">GitHub</a></span></div></footer>
<script src="../../assets/site.js?v=20261214b" defer></script>
</body>
</html>
'''
for t in TOOLS:
    open(f"{ROOT}/tools/{t['slug']}/index.html",'w').write(page(t))
print('ok')
