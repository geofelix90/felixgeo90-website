"""Builds site/insights/ (index + one page per article) from the ARTICLES list below.
Articles are adapted from Felix George's LinkedIn data center cooling series (December 2026)."""
import os, json, html
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'site', 'insights')
SITE = 'https://felixgeo90.com'
V = '20261214c'
FAV = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230F766E'/%3E%3Ctext x='16' y='21' font-family='Arial' font-weight='700' font-size='14' text-anchor='middle' fill='white'%3EFG%3C/text%3E%3C/svg%3E"
LI = 'https://www.linkedin.com/feed/update/urn:li:activity:{}/'

ARTICLES = [
 dict(slug='data-center-pue-energy-overhead', date='2026-12-10', part=1, urn='7536701982506475521',
  tag='EFFICIENCY · PUE', title='Your data center probably spends more energy fighting heat than you think',
  seo='What Is PUE? Data Center Energy Overhead Explained',
  desc='PUE explained: total facility power divided by IT power. The global average is about 1.54; the best fleets reach 1.09. Where the overhead goes, and how to close the gap.',
  tool=('pue', 'PUE calculator', 'Work out your PUE, DCiE, annual energy, cost and CO₂.'),
  body='''<p class="intro">The industry measure for this is PUE: total facility power divided by IT power. A PUE of 1.0 would mean every watt goes to compute.</p>
<h2>Where the industry stands</h2>
<p>Uptime Institute's 2025 survey put the global average at 1.54, and it has barely moved for six years. Google reports 1.09 across its fleet (trailing twelve months, Q2 2026).</p>
<p>Put simply: for every 1 kW of IT load, the average site spends about 0.54 kW on overhead. Google spends about 0.09 kW.</p>
<h2>Where the overhead goes</h2>
<p>In most facilities, the biggest share of that overhead is cooling: chillers, fans, pumps, and cold air that gets made and then wasted.</p>
<h2>How the gap gets closed</h2>
<p>The gap isn't closed by one big purchase. It's closed by a lot of boring, measurable decisions about airflow, temperature and controls. This series goes through them one piece at a time:</p>
<ul><li><a href="../hot-cold-aisle-containment/">Containment</a></li><li><a href="../ashrae-server-inlet-temperature-setpoints/">Setpoints</a></li><li><a href="../free-cooling-economizers-gulf/">Free cooling</a></li><li><a href="../liquid-cooling-ai-racks/">Liquid cooling</a></li></ul>
<p><b>Do you know the PUE of the facility you work in?</b> If not, the calculator below is a good place to start.</p>'''),
 dict(slug='hot-cold-aisle-containment', date='2026-12-11', part=2, urn='7537064358636417024',
  tag='DATA HALL · CONTAINMENT', title='The cheapest cooling upgrade in most data halls costs less than a server',
  seo='Hot and Cold Aisle Containment: The Cheapest Cooling Upgrade',
  desc='Why aisle containment is the cheapest data center cooling upgrade: five practical steps, and why slowing fans saves so much (fan power falls with the cube of speed).',
  tool=('rack-heat-load', 'Rack heat load calculator', 'Convert rack kW to BTU/h, tons and the airflow your cooling must move.'),
  body='''<p class="intro">It's containment.</p>
<p>Without it, cold supply air and hot exhaust mix in the room. The cooling units then push colder air, or more of it, just so the worst rack gets what it needs.</p>
<h2>The fix, in five steps</h2>
<ol><li>Arrange racks hot aisle / cold aisle, fronts facing fronts.</li><li>Close off one aisle: doors at the ends, plus a roof or chimneys.</li><li>Fit blanking panels in every empty U. One missing panel lets hot exhaust loop straight back into server inlets.</li><li>Seal cable cutouts in floor tiles with brush grommets.</li><li>Make sure perforated tiles are actually in the cold aisle, not in the hot aisle or next to a cooling unit.</li></ol>
<h2>What containment unlocks</h2>
<p>Once the air stops mixing, two things open up: you can raise the supply temperature, and you can slow the fans.</p>
<p>Fan power falls roughly with the cube of fan speed. Run the fans 20% slower and they use about half the power. That second effect is where a lot of the savings hide.</p>
<p><b>Hot aisle or cold aisle containment: which does your site use, and why?</b></p>'''),
 dict(slug='ashrae-server-inlet-temperature-setpoints', date='2026-12-12', part=3, urn='7537426881063673856',
  tag='SETPOINTS · ASHRAE', title='Cold rooms feel safe. Mostly they’re just expensive',
  seo='Data Center Temperature Setpoints: ASHRAE 18–27 °C Inlet Range',
  desc='Many data halls run 18–20 °C at the server inlet, but ASHRAE recommends 18–27 °C. How raising setpoints saves chiller energy, and how to do it safely.',
  tool=('pue', 'PUE calculator', 'See how cooling energy changes your PUE and annual cost.'),
  body='''<p class="intro">A lot of data halls are still kept cold enough to need a jacket. 18 to 20 °C at the server inlet is common.</p>
<h2>What the servers are built for</h2>
<p>ASHRAE's recommended inlet range for most IT equipment is 18 to 27 °C. The servers are built for it.</p>
<h2>Why every degree counts</h2>
<p>Every degree you raise the supply temperature lets the chillers work less and adds hours of free cooling across the year.</p>
<h2>How to raise setpoints safely</h2>
<p>Only do it once airflow is under control (see <a href="../hot-cold-aisle-containment/">containment</a>). Go up a degree or two at a time, watch the hottest racks, and check that server fans don't ramp up and eat the savings.</p>
<p><b>Cold rooms feel safe. Mostly they're just expensive.</b></p>'''),
 dict(slug='free-cooling-economizers-gulf', date='2026-12-13', part=4, urn='7537789299233214464',
  tag='EFFICIENCY · FREE COOLING', title='Free cooling isn’t only for cold countries',
  seo='Free Cooling in Hot Climates: Economizers for Gulf Data Centers',
  desc='Air-side, water-side and evaporative economizers explained, and how Gulf data centers in Qatar still gain free cooling hours with warmer chilled-water loops.',
  tool=('pue', 'PUE calculator', 'Estimate the energy and cost saved by a lower PUE.'),
  body='''<p class="intro">The idea is simple: when outside conditions allow, use them instead of running compressors.</p>
<h2>Three common ways to do it</h2>
<ul><li><b>Air-side economizers</b> bring in filtered outside air, directly or through a heat exchanger.</li><li><b>Water-side economizers</b> use a cooling tower or dry cooler to chill the water loop with the chiller off.</li><li><b>Evaporative or adiabatic systems</b> use evaporating water to drop the air temperature.</li></ul>
<h2>What about the Gulf?</h2>
<p>In Northern Europe, a well-designed site can run on economizers for most of the year.</p>
<p>In the Gulf, where summer afternoons regularly pass 40 °C, you won't get that. But it isn't zero. Winter months, night hours and a warmer chilled water loop all add economizer hours.</p>
<p>That's the link most people miss: higher setpoints (see <a href="../ashrae-server-inlet-temperature-setpoints/">setpoints</a>) are what make free cooling worth it. The warmer your loop runs, the more hours the weather can do the job.</p>
<h2>Two things to watch</h2>
<ul><li>Water use for evaporative systems in water-stressed regions: track WUE next to PUE.</li><li>Dust and filtration for air-side systems.</li></ul>
<p><b>How many economizer hours did your site get last year?</b></p>'''),
 dict(slug='liquid-cooling-ai-racks', date='2026-12-14', part=5, urn='7538151443187326976',
  tag='AI · LIQUID COOLING', title='Air cooling is running out of road, and AI racks are the reason',
  seo='Liquid Cooling for AI Racks: Direct-to-Chip vs Immersion',
  desc='AI racks now exceed 100 kW. Why liquid carries heat far better than air, direct-to-chip vs immersion cooling, warm-water benefits and the risks to plan for.',
  tool=('rack-heat-load', 'Rack heat load calculator', 'See how rack density changes heat load and airflow.'),
  body='''<p class="intro">Not long ago, 5 to 10 kW per rack was normal. Some current AI racks are designed for well over 100 kW. Moving that much heat with air takes enormous airflow and loud, power-hungry fans.</p>
<h2>Why liquid</h2>
<p>Liquid simply carries heat better. Per unit of volume, water holds roughly 3,500 times more heat than air for the same temperature rise.</p>
<h2>The two main approaches</h2>
<h3>Direct-to-chip (cold plates)</h3>
<p>Coolant flows through plates mounted on the CPUs and GPUs. Most of the heat is captured at the source; the rest is still handled by air. It fits a fairly standard rack, and it's where most AI deployments are heading.</p>
<h3>Immersion</h3>
<p>Whole servers sit in a tank of dielectric fluid. Nearly all the heat is captured and the server fans disappear, but it needs different racks, handling and maintenance routines.</p>
<h2>An underrated bonus</h2>
<p>Liquid systems can run on warm water. That means more <a href="../free-cooling-economizers-gulf/">free cooling</a> hours and heat that's warm enough to reuse.</p>
<h2>It isn't all upside</h2>
<p>Leak risk, fluid management, new skills for the ops team, and mixed air and liquid halls for years to come.</p>
<p><b>Is your team running liquid cooling yet, or still planning?</b></p>'''),
]
SERIES = 'Data center cooling series'

def esc(s): return html.escape(s, quote=True)
def nice_date(d):
    import datetime; return datetime.date.fromisoformat(d).strftime('%-d %B %Y')

def shell(title, desc, url, body, ld, depth, og_type='article'):
    up = '../' * depth
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#F5F7FA">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="Felix George">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/assets/og-image.jpg">
<meta name="twitter:card" content="summary_large_image"><meta name="author" content="Felix George">
<link rel="icon" href="{FAV}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}assets/site.css?v={V}">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<div class="progress"></div>
<header class="nav"><div class="wrap">
  <a class="brand" href="{up}"><img src="{up}assets/felix-george.jpg" alt="">Felix George</a>
  <nav class="links" aria-label="Main"><a href="{up}#explore">3D data center</a><a href="{up}#tools">Tools</a><a href="{up}insights/">Insights</a><a href="{up}#github">GitHub</a><a href="{up}#contact">Contact</a></nav>
  <div style="display:flex;gap:10px;align-items:center"><a class="btn pri sm" href="https://wa.me/97450956455">Let's talk</a><button class="menu-btn" aria-label="Open menu" aria-expanded="false"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B1220" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
</div></header>
<nav class="drawer" aria-label="Mobile"><a href="{up}">Home</a><a href="{up}insights/">Insights</a><a href="{up}#tools">Engineering tools</a><a href="https://wa.me/97450956455">Chat on WhatsApp</a></nav>
<main>
{body}
</main>
<footer><div class="wrap"><span>© 2026 Felix George · Doha, Qatar</span><span><a href="{up}">Home</a> · <a href="{up}insights/">Insights</a> · <a href="https://www.linkedin.com/in/felixgeorge90/" target="_blank" rel="noopener">LinkedIn</a> · <a href="https://github.com/geofelix90" target="_blank" rel="noopener">GitHub</a> · <a href="https://www.youtube.com/@felixtechtips99" target="_blank" rel="noopener">YouTube</a> · <a href="{up}privacy/">Privacy</a></span></div></footer>
<script src="{up}assets/site.js?v={V}" defer></script>
</body>
</html>
'''

AUTHOR = {"@type": "Person", "@id": SITE + "/#person", "name": "Felix George", "url": SITE + "/", "jobTitle": "Technical Lead – Critical Infrastructure"}

def article_page(a, i):
    url = f"{SITE}/insights/{a['slug']}/"
    prev = ARTICLES[i - 1] if i > 0 else None
    nxt = ARTICLES[i + 1] if i + 1 < len(ARTICLES) else None
    slug, tname, tdesc = a['tool']
    ld = [{"@context": "https://schema.org", "@type": "BlogPosting", "headline": a['title'], "description": a['desc'], "datePublished": a['date'], "dateModified": a['date'],
           "author": AUTHOR, "publisher": AUTHOR, "mainEntityOfPage": url, "image": SITE + "/assets/og-image.jpg", "isPartOf": {"@type": "CreativeWorkSeries", "name": SERIES}, "inLanguage": "en"},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"}, {"@type": "ListItem", "position": 2, "name": "Insights", "item": SITE + "/insights/"}, {"@type": "ListItem", "position": 3, "name": a['seo'], "item": url}]}]
    pn = ''
    if prev: pn += f'<a class="card" href="../{prev["slug"]}/" style="padding:20px 22px"><span class="tag">← PART {prev["part"]}</span><b style="display:block;font-family:var(--display);font-size:17px;margin-top:4px">{esc(prev["title"])}</b></a>'
    else: pn += '<span></span>'
    if nxt: pn += f'<a class="card" href="../{nxt["slug"]}/" style="padding:20px 22px;text-align:right"><span class="tag">PART {nxt["part"]} →</span><b style="display:block;font-family:var(--display);font-size:17px;margin-top:4px">{esc(nxt["title"])}</b></a>'
    body = f'''<article class="post-art">
<div class="wrap narrow">
  <nav class="crumb" aria-label="Breadcrumb"><a href="../../">Home</a> / <a href="../">Insights</a> / Part {a['part']}</nav>
  <div class="eyebrow">{a['tag']} · PART {a['part']} OF {len(ARTICLES)}</div>
  <h1>{esc(a['title'])}</h1>
  <div class="byline"><img src="../../assets/felix-george.jpg" alt=""><div><b>Felix George</b><span>Technical Lead – Critical Infrastructure · <time datetime="{a['date']}">{nice_date(a['date'])}</time></span></div></div>
  <div class="prose">{a['body']}</div>
  <a class="card toolcta" href="../../tools/{slug}/"><span class="tag">TRY THE TOOL</span><b>{tname} →</b><span>{tdesc}</span></a>
  <p class="orig">First published as a <a href="{LI.format(a['urn'])}" target="_blank" rel="noopener">LinkedIn post</a>. Join the discussion there.</p>
  <div class="pn">{pn}</div>
</div>
</article>'''
    return shell(f"{a['seo']} | Felix George", a['desc'], url, body, ld, 2)

def index_page():
    url = SITE + '/insights/'
    ld = [{"@context": "https://schema.org", "@type": "Blog", "name": "Insights by Felix George", "url": url, "description": "Practical notes on data center cooling, power and design.", "author": AUTHOR,
           "blogPost": [{"@type": "BlogPosting", "headline": a['title'], "url": f"{SITE}/insights/{a['slug']}/", "datePublished": a['date']} for a in ARTICLES]}]
    cards = ''.join(f'''<a class="card post rv" href="{a['slug']}/"><span class="tag">{a['tag']} · PART {a['part']}</span><h3>{esc(a['title'])}</h3><p>{esc(a['desc'])}</p><span style="font-size:13px;color:var(--mute)"><time datetime="{a['date']}">{nice_date(a['date'])}</time> · Read article →</span></a>''' for a in ARTICLES)
    body = f'''<section class="tool-hero"><div class="wrap">
  <nav class="crumb" aria-label="Breadcrumb"><a href="../">Home</a> / Insights</nav>
  <div class="eyebrow">INSIGHTS</div>
  <h1>Notes on data center cooling, power and design.</h1>
  <p class="lead" style="margin-top:16px">Short, practical articles from the field. Start with the five-part {SERIES.lower()}.</p>
</div></section>
<section class="wrap" style="padding:20px 24px 80px"><div class="grid g3">{cards}</div></section>'''
    return shell('Insights: Data Center Cooling, Power & Design Articles | Felix George', 'Practical articles on data center PUE, containment, temperature setpoints, free cooling and liquid cooling for AI racks, by Felix George in Doha, Qatar.', url, body, ld, 1, 'website')

os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w').write(index_page())
for i, a in enumerate(ARTICLES):
    d = os.path.join(OUT, a['slug']); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w').write(article_page(a, i))
print('articles:', len(ARTICLES))
