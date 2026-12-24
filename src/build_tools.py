"""Builds site/tools/*/index.html from src/tools/*/body.html (page shell, SEO meta, JSON-LD, FAQ)."""
import json, html
import os
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.join(HERE,'..','site')
SITE='https://felixgeo90.com'
FAV="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230F766E'/%3E%3Ctext x='16' y='21' font-family='Arial' font-weight='700' font-size='14' text-anchor='middle' fill='white'%3EFG%3C/text%3E%3C/svg%3E"
TOOLS=[
 dict(slug='cctv-storage',tab='CCTV storage',title='CCTV Storage Calculator: 120-Day Retention, RAID & Failover | Felix George',
  h1='CCTV storage calculator',kicker='TOOL 01 · CCTV STORAGE',
  desc='Free CCTV storage calculator for 120-day retention. Cameras and bitrate, NVR and 12 to 102-bay JBOD units, RAID 5/6 groups, global hot spares, a 30-day failover unit and ANPR capture storage, with a full HDD schedule.',
  lead='Size CCTV storage the way design submittals do: recording space per camera, data disks after formatting loss, RAID groups, global hot spares, a 30-day failover unit and ANPR storage, unit by unit.',
  faq=[('How much storage does a Full HD camera need for 120 days?','At 2.5 Mbps recording 24 hours a day, one camera needs about 3.09 TB for 120 days, using the common submittal method of dividing by 1024 twice.'),
       ('What is a failover storage unit?','A standby unit that takes over recording if any one storage unit fails. It is sized for the cameras of the largest unit, usually for a shorter retention such as 30 days.'),
       ('Why is a 16 TB disk counted as about 14.5 TB?','Disks are sold in decimal terabytes, but systems report binary units. A 16 TB disk gives 16 × 1000 ÷ 1.024³ = 14,901 GB, about 14.55 TB.'),
       ('How many hot spares are needed?','A common rule is at least one global hot spare for every two RAID groups, so a 24-bay unit with two RAID 5 groups has one hot spare.')]),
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
 dict(slug='rack-heat-load',tab='Heat load',title='Rack Heat Load Calculator: kW to BTU/h, Tons & CFM | Felix George',
  h1='Rack heat load calculator',kicker='TOOL 04 · COOLING',
  desc='Free data center heat load calculator. Convert rack kW to BTU/h, refrigeration tons and airflow (CFM, m³/h), and size N+1 or 2N cooling units.',
  lead='Turn rack power into heat load, BTU/h, refrigeration tons and the airflow your cooling has to move, then size the cooling units with redundancy.',
  faq=[('How do I convert kW to BTU/h?','Multiply by 3,412. A 10 kW rack produces about 34,100 BTU/h of heat, because nearly all IT power becomes heat.'),
       ('How many kW is one refrigeration ton?','One ton of refrigeration (TR) is 12,000 BTU/h, or about 3.517 kW of heat removal.'),
       ('How much airflow does a rack need?','Airflow in CFM is roughly BTU/h divided by 1.08 × ΔT in °F. A 10 kW rack with a 12 °C (21.6 °F) temperature rise needs about 1,460 CFM.')]),
 dict(slug='generator-sizing',tab='Generator',title='Data Center Generator Sizing Calculator (kVA, N+1, 2N, Fuel) | Felix George',
  h1='Generator sizing calculator',kicker='TOOL 05 · STANDBY POWER',
  desc='Free generator sizing calculator for data centers. Size kVA from UPS, cooling and other loads with derating, margin, N/N+1/2N sets and fuel storage.',
  lead='Size standby generators from the UPS, cooling and building loads, with derating for hot climates, a design margin, N, N+1 or 2N sets, and the fuel to store.',
  faq=[('How do you size a generator for a data center?','Add the UPS input (IT load divided by UPS efficiency, plus battery recharge), cooling and other loads, convert to kVA with the power factor, then add margin and derate for site temperature and altitude.'),
       ('How much fuel does a data center need on site?','Uptime Institute requires at least 12 hours of on-site fuel for every Tier; many owners specify 24 to 72 hours.'),
       ('Why derate generators in Qatar?','Generator output falls at high ambient temperature. Summer temperatures in the Gulf often exceed the rating conditions, so use the manufacturer\u2019s derating curve.')]),
 dict(slug='cable-tray-fill',tab='Tray fill',title='Cable Tray Fill Calculator (Cat6A, Fibre, Power) | Felix George',
  h1='Cable tray fill calculator',kicker='TOOL 06 · STRUCTURED CABLING',
  desc='Free cable tray fill calculator. Mix Cat6, Cat6A, fibre and power cables, check fill % against your limit and see the minimum tray width.',
  lead='Mix data, fibre and power cables, check the fill against your limit, and see how many more cables fit and the minimum tray width you need.',
  faq=[('How is cable tray fill calculated?','Add up each cable\u2019s cross-sectional area (\u03c0 × diameter² ÷ 4 × quantity) and divide by the tray\u2019s width × loading depth.'),
       ('What is the maximum cable tray fill?','It depends on the standard and the project specification. Many specifications cap fill at 40–50% to leave room for heat dissipation and future cables.'),
       ('What is the diameter of a Cat6A cable?','Typically 6–8 mm depending on the construction. Unshielded Cat6A is often around 7.5 mm; always use the datasheet value.')]),
 dict(slug='tier-checklist',tab='Tier checklist',title='Data Center Tier Gap Checklist (Tier I–IV Self-Assessment) | Felix George',
  h1='Tier gap checklist',kicker='TOOL 07 · RESILIENCE',
  desc='Free Uptime Tier I–IV self-assessment. Tick your power, cooling and fuel features to see your indicative Tier and the gaps to the next level.',
  lead='Tick what your power, cooling and fuel systems have today to get an indicative Tier and a list of the gaps to reach the next level.',
  faq=[('What are the four data center Tiers?','Tier I Basic Capacity, Tier II Redundant Capacity, Tier III Concurrently Maintainable and Tier IV Fault Tolerant, as defined by Uptime Institute.'),
       ('What decides a site\u2019s Tier?','The weakest system. A Tier IV power design with Tier II cooling gives a Tier II site.'),
       ('Is this a Tier Certification?','No. Only Uptime Institute can certify a design or facility. This checklist is a quick self-assessment to find gaps.')]),

]
def page(t):
    body=open(os.path.join(HERE,'tools',t['slug'],'body.html')).read()
    url=f"{SITE}/tools/{t['slug']}/"
    ld=[{"@context":"https://schema.org","@type":"WebApplication","name":html.unescape(t['h1']).capitalize(),"url":url,"description":t['desc'],"applicationCategory":"EngineeringApplication","operatingSystem":"Any (web browser)","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"author":{"@type":"Person","name":"Felix George","url":SITE+"/"}},
        {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":SITE+"/"},{"@type":"ListItem","position":2,"name":"Tools","item":SITE+"/#tools"},{"@type":"ListItem","position":3,"name":html.unescape(t['h1']).capitalize(),"item":url}]},
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in t['faq']]}]
    drawer=''.join(f'<a href="../{x["slug"]}/">{x["tab"]}</a>' for x in TOOLS)
    tabs=''.join(f'<a href="../{x["slug"]}/"{" class=\"on\" aria-current=\"page\"" if x is t else ""}>{x["tab"]}</a>' for x in TOOLS)
    faq=''.join(f'<details class="card" style="padding:20px 24px"><summary style="cursor:pointer;font-weight:600;font-size:16px;min-height:28px">{q}</summary><p style="margin:10px 0 0">{a}</p></details>' for q,a in t['faq'])
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#050816">
<title>{t['title']}</title>
<meta name="description" content="{t['desc']}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Felix George">
<meta property="og:title" content="{t['title']}"><meta property="og:description" content="{t['desc']}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/assets/og-brand.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{SITE}/assets/og-brand.png">
<link rel="icon" href="{FAV}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/site.css?v=20261214g"><link rel="stylesheet" href="../../assets/fx.css?v=1" media="screen">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>
</head>
<body>
<div class="progress"></div>
<header class="nav"><div class="wrap">
  <a class="brand" href="../../"><img src="../../assets/logo.svg" alt="">Felix George</a>
  <nav class="links" aria-label="Main"><a href="../../#explore">3D data center</a><a href="../../#tools">Tools</a><a href="../../#expertise">Expertise</a><a href="../../insights/">Insights</a><a href="../../#github">GitHub</a><a href="../../#contact">Contact</a></nav>
  <div style="display:flex;gap:10px;align-items:center"><a class="btn pri sm" href="https://wa.me/97450956455">Let's talk</a><button class="menu-btn" aria-label="Open menu" aria-expanded="false"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B1220" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
</div></header>
<nav class="drawer" aria-label="Mobile"><a href="../../">Home</a>{drawer}<a href="../../insights/">Insights</a><a href="https://wa.me/97450956455">Chat on WhatsApp</a></nav>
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
<footer><div class="wrap"><span>© 2026 Felix George · Doha, Qatar</span><span><a href="../../">Home</a> · <a href="https://www.linkedin.com/in/felixgeorge90/" target="_blank" rel="noopener">LinkedIn</a> · <a href="https://github.com/geofelix90" target="_blank" rel="noopener">GitHub</a> · <a href="https://www.youtube.com/@felixtechtips99" target="_blank" rel="noopener">YouTube</a> · <a href="../../privacy/">Privacy</a></span></div></footer>
<script src="../../assets/site.js?v=20261214g" defer></script>
<script src="../../assets/share.js?v=20261214g" defer></script>
<script src="../../assets/tool-anim.js?v=20261214g" defer></script>
<script src="../../assets/fx.js?v=1" defer></script>
</body>
</html>
'''
for t in TOOLS:
    open(f"{ROOT}/tools/{t['slug']}/index.html",'w').write(page(t))
print('ok')
