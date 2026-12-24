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
<p>Next question: <a href="../direct-to-chip-cooling-reliability-ai-racks/">is direct-to-chip liquid cooling reliable enough for 100 kW AI racks?</a></p>
<p><b>Is your team running liquid cooling yet, or still planning?</b></p>'''),
 dict(slug='cctv-storage-sizing-120-days-raid-failover', date='2026-12-16', part=None, urn=None,
  tag='CCTV · STORAGE DESIGN', title='How to size CCTV storage for 120 days: RAID, hot spares and a failover unit',
  seo='How to Size CCTV Storage for 120 Days (RAID, Hot Spares, Failover)',
  desc='How to size CCTV storage for 120-day retention: space per camera, real disk capacity, RAID 5/6 groups, hot spares and a 30-day failover unit.',
  tool=('cctv-storage', 'CCTV storage calculator', 'Run your own camera count through the same method, unit by unit.'),
  body='''<p class="intro">A CCTV storage submittal looks simple: cameras times bitrate times days. In practice, the number of hard drives depends on five more decisions, and each one can move the total by 10% or more. Here is the method used in design submittals, step by step.</p>
<h2>Step 1: space per camera</h2>
<p>Start with the recording bitrate. A Full HD (2 MP) camera at 15 fps on H.264 is usually designed at about 2.5 Mbps.</p>
<p>Space per camera = bitrate × 3,600 × hours per day × days ÷ 8 ÷ 1024 ÷ 1024, in TB.</p>
<p>At 2.5 Mbps, 24 hours a day for 120 days, that gives <b>3.09 TB per camera</b>. Dividing by 1024 twice is the submittal convention: it keeps the figure in the same binary units that recorders and storage servers report.</p>
<h2>Step 2: the disk's real capacity</h2>
<p>Disks are sold in decimal terabytes. A 16 TB disk holds 16 × 1000 ÷ 1.024³ = <b>14,901 GB</b>, which is about 14.55 TB in the units from step 1. A 20 TB disk gives 18,626 GB.</p>
<h2>Step 3: data disks</h2>
<p>Data disks = required space ÷ (1 − formatting loss) ÷ real disk capacity, rounded up.</p>
<p>Formatting loss is typically 3–5% for direct streaming to storage and 5–8% for other setups. Skip it and the array fills before the retention period ends.</p>
<h2>Step 4: RAID groups and parity</h2>
<p>Disks are grouped into RAID arrays, typically up to 12 disks per group. Each group gives up one disk to parity in RAID 5, or two in RAID 6.</p>
<ul><li>An 8-bay unit: 1 RAID group</li><li>A 16- or 24-bay unit: 2 RAID groups</li><li>A 48-bay unit: 4 RAID groups</li></ul>
<p>RAID 6 survives two failed disks in a group but costs one extra disk per group. On large arrays of big disks, where rebuilds take many hours, that second parity disk is worth considering.</p>
<h2>Step 5: global hot spares</h2>
<p>A common rule is at least one global hot spare for every two RAID groups. A failed disk then starts rebuilding straight away, instead of waiting for a site visit.</p>
<h2>Step 6: fill the units</h2>
<p>Work out how many cameras one full unit holds, then fill units in turn. A 24-bay unit with 16 TB disks, RAID 5 and one hot spare has two groups of 12 and 11 disks: 21 data disks, 2 parity, 1 spare. At 3% formatting loss, that holds <b>95 cameras</b>.</p>
<h2>Step 7: the failover unit</h2>
<p>A failover unit takes over recording if any one storage unit fails. It is sized for the cameras of the largest unit, usually for a shorter retention such as 30 days.</p>
<p>For 95 cameras over 30 days: 95 × 3.09 × 30 ÷ 120 = <b>73.39 TB</b>. That needs 6 data disks, plus 1 parity and 1 hot spare: 8 disks.</p>
<h2>Worked example: 410 cameras</h2>
<p>410 Full HD cameras at 2.5 Mbps, 120 days, 16 TB disks, 24-bay units, RAID 5, 3% formatting loss:</p>
<ul><li>Recording space: 410 × 3.09 = 1,266.9 TB</li><li>Four full units of 95 cameras: 24 disks each</li><li>One unit for the last 30 cameras: 7 data + 1 parity + 1 spare = 9 disks</li><li>Main storage: 105 disks in 5 units</li><li>Failover unit for 95 cameras, 30 days: 8 disks</li><li><b>Total: 113 × 16 TB disks</b></li></ul>
<h2>ANPR cameras</h2>
<p>ANPR cameras record video and capture pictures. Add pictures per day × picture size × days for each one. For example, 2,000 pictures a day at 1 MB for 120 days adds about 0.23 TB per camera. ANPR storage is often kept on its own unit.</p>
<h2>Check the bitrate first</h2>
<p>Everything above scales with bitrate. If the real bitrate is 20% higher than designed, the storage is 20% short, for every camera, for the whole retention period. Confirm it with the camera's own figures for the actual scene before the design is final.</p>
<p><b>How do you size CCTV storage on your projects?</b></p>'''),
 dict(slug='direct-to-chip-cooling-reliability-ai-racks', date='2026-12-24', part=None, urn=None,
  tag='LIQUID COOLING · RELIABILITY', title='Is direct-to-chip liquid cooling reliable enough for 100 kW AI racks?',
  seo='Is Direct-to-Chip Liquid Cooling Reliable for 100 kW AI Racks?',
  desc='Direct-to-chip cooling can run non-stop AI training, if it is designed for failure: CDU demarcation, thermal inertia, active pump redundancy and clean coolant.',
  tool=('rack-heat-load', 'Rack heat load calculator', 'Turn rack kW into heat load, tons, airflow and cooling unit count.'),
  body='''<p class="intro">It can be, but not by default. Reliability comes from how the loop behaves in the seconds after something fails, more than from the cold plate itself.</p>
<h2>Why the margin is so small</h2>
<p>A 100 kW rack puts its heat into a small volume of moving coolant. With water and a 10 K temperature rise, carrying 100 kW needs about 2.4 litres a second (100 ÷ (4.19 × 10)), or roughly 143 litres a minute. Glycol mixtures need more. Stop that flow and the chips have very little to fall back on.</p>
<p>The ASHRAE TC 9.9 bulletin on cold plate resiliency cites research where processors started throttling as little as <b>23 seconds</b> after a coolant distribution unit (CDU) pump failed. That was with medium-power processors, not today's high-power GPUs, so I would not plan on having longer than that. Diesel generators, and any manual response, do not fit comfortably inside that window.</p>
<h2>What makes it reliable</h2>
<p>The design recommendations in that bulletin are a good checklist:</p>
<ul>
<li><b>Separate the loops with a CDU.</b> The facility water and the coolant that reaches the IT equipment have different quality and pressure needs.</li>
<li><b>Add thermal inertia.</b> Put the pumps on UPS, and use thermal storage or buffer tanks to bridge the time until generators and chillers are back.</li>
<li><b>Use active redundancy on the pumps.</b> The spare pump should already be running and simply speed up. ITE makers have seen coolant temperature jump by as much as 27 °C during a pump changeover without it.</li>
<li><b>Model the transients.</b> Where there is no test data, simulate what happens to flow and temperature when a component drops out.</li>
<li><b>Follow the IT maker's limits</b> for supply temperature, flow, pressure, coolant quality and wetted materials.</li>
<li><b>Consider cooler coolant for the densest zone.</b> A lower supply temperature can add ride-through time before throttling starts.</li>
</ul>
<h2>Operations matter as much as design</h2>
<ul>
<li><b>Coolant quality.</b> Cold plate channels can be 50 microns or smaller, so filtration and chemistry need a named owner and regular testing.</li>
<li><b>Commissioning.</b> Test hydraulically and thermally, with thermal test vehicles or real IT equipment. Load banks alone may not behave like the final racks.</li>
<li><b>Workload steps.</b> Ramp large jobs up and down in blocks, so the cooling plant can keep up.</li>
<li><b>Load migration.</b> Where another site is available, plan the move against the real time-to-throttle.</li>
</ul>
<h2>Do not forget the air side</h2>
<p>Cold plates do not capture all the heat. If a 100 kW rack sends 80% to liquid (an example figure; ask the maker for yours), 20 kW still has to be removed by air. That is a dense air-cooled rack in its own right.</p>
<h2>Questions to ask before you sign off</h2>
<ul>
<li>How many seconds do we have at full load if flow stops, according to the IT maker?</li>
<li>Which parts of the loop are on UPS, and has a changeover been tested under load?</li>
<li>Can we isolate one leaking branch without stopping the others?</li>
<li>Who owns coolant chemistry, and how often is it tested?</li>
</ul>
<p>Training jobs can usually restart from a checkpoint, but a stopped cluster is still expensive. Decide how much interruption the business can accept, then design the cooling to match.</p>
<p><small>Source for the recommendations and test figures: T. Davidson, D. Quirk, J. Seter and D. Demetriou, “Liquid Cooling: Resiliency Guidance for Cold Plate Deployments”, <a href="https://dlbassociates.com/publications/2024-12-liquid-cooling-resiliency-cold-plate-deployments-a4fb5a13b968.pdf" target="_blank" rel="noopener">ASHRAE Journal, December 2024</a>, summarising the ASHRAE TC 9.9 technical bulletin.</small></p>'''),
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
<meta name="theme-color" content="#050816">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}"><meta property="og:site_name" content="Felix George">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/assets/og-brand.png">
<meta name="twitter:card" content="summary_large_image"><meta name="author" content="Felix George">
<link rel="icon" href="{FAV}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}assets/site.css?v={V}"><link rel="stylesheet" href="{up}assets/fx.css?v=4" media="screen">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<div class="progress"></div>
<header class="nav"><div class="wrap">
  <a class="brand" href="{up}"><img src="{up}assets/logo.svg" alt="">Felix George</a>
  <nav class="links" aria-label="Main"><a href="{up}#explore">3D data center</a><a href="{up}#tools">Tools</a><a href="{up}insights/">Insights</a><a href="{up}#github">GitHub</a><a href="{up}#contact">Contact</a></nav>
  <div style="display:flex;gap:10px;align-items:center"><a class="btn pri sm" href="https://wa.me/97450956455">Let's talk</a><button class="menu-btn" aria-label="Open menu" aria-expanded="false"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0B1220" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
</div></header>
<nav class="drawer" aria-label="Mobile"><a href="{up}">Home</a><a href="{up}insights/">Insights</a><a href="{up}#tools">Engineering tools</a><a href="https://wa.me/97450956455">Chat on WhatsApp</a></nav>
<main>
{body}
</main>
<footer><div class="wrap"><span>© 2026 Felix George · Doha, Qatar</span><span><a href="{up}">Home</a> · <a href="{up}insights/">Insights</a> · <a href="https://www.linkedin.com/in/felixgeorge90/" target="_blank" rel="noopener">LinkedIn</a> · <a href="https://github.com/geofelix90" target="_blank" rel="noopener">GitHub</a> · <a href="https://www.youtube.com/@FelixGeorgeDC" target="_blank" rel="noopener">YouTube</a> · <a href="{up}privacy/">Privacy</a></span></div></footer>
<script src="{up}assets/site.js?v={V}" defer></script>
<script src="{up}assets/fx.js?v=1" defer></script>
<script src="{up}assets/updates.js?v=1" defer></script>
</body>
</html>
'''

AUTHOR = {"@type": "Person", "@id": SITE + "/#person", "name": "Felix George", "url": SITE + "/", "jobTitle": "Technical Lead – Critical Infrastructure"}

def article_page(a, i):
    url = f"{SITE}/insights/{a['slug']}/"
    SER = [x for x in ARTICLES if x['part']]
    j = SER.index(a) if a['part'] else -1
    prev = SER[j - 1] if j > 0 else None
    nxt = SER[j + 1] if 0 <= j < len(SER) - 1 else None
    slug, tname, tdesc = a['tool']
    ld = [{"@context": "https://schema.org", "@type": "BlogPosting", "headline": a['title'], "description": a['desc'], "datePublished": a['date'], "dateModified": a['date'],
           "author": AUTHOR, "publisher": AUTHOR, "mainEntityOfPage": url, "image": SITE + "/assets/og-brand.png", "inLanguage": "en"},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"}, {"@type": "ListItem", "position": 2, "name": "Insights", "item": SITE + "/insights/"}, {"@type": "ListItem", "position": 3, "name": a['seo'], "item": url}]}]
    if a['part']: ld[0]["isPartOf"] = {"@type": "CreativeWorkSeries", "name": SERIES}
    pn = ''
    if prev: pn += f'<a class="card" href="../{prev["slug"]}/" style="padding:20px 22px"><span class="tag">← PART {prev["part"]}</span><b style="display:block;font-family:var(--display);font-size:17px;margin-top:4px">{esc(prev["title"])}</b></a>'
    else: pn += '<span></span>'
    if nxt: pn += f'<a class="card" href="../{nxt["slug"]}/" style="padding:20px 22px;text-align:right"><span class="tag">PART {nxt["part"]} →</span><b style="display:block;font-family:var(--display);font-size:17px;margin-top:4px">{esc(nxt["title"])}</b></a>'
    body = f'''<article class="post-art">
<div class="wrap narrow">
  <nav class="crumb" aria-label="Breadcrumb"><a href="../../">Home</a> / <a href="../">Insights</a> / {('Part ' + str(a['part'])) if a['part'] else 'Article'}</nav>
  <div class="eyebrow">{a['tag']}{(' · PART ' + str(a['part']) + ' OF ' + str(len(SER))) if a['part'] else ''}</div>
  <h1>{esc(a['title'])}</h1>
  <div class="byline"><img src="../../assets/felix-george.jpg" alt=""><div><b>Felix George</b><span>Technical Lead – Critical Infrastructure · <time datetime="{a['date']}">{nice_date(a['date'])}</time></span></div></div>
  <div class="prose">{a['body']}</div>
  <a class="card toolcta" href="../../tools/{slug}/"><span class="tag">TRY THE TOOL</span><b>{tname} →</b><span>{tdesc}</span></a>
  {('<p class="orig">First published as a <a href="' + LI.format(a['urn']) + '" target="_blank" rel="noopener">LinkedIn post</a>. Join the discussion there.</p>') if a['urn'] else '<p class="orig">Questions or a different method on your projects? <a href="https://www.linkedin.com/in/felixgeorge90/" target="_blank" rel="noopener">Message me on LinkedIn</a>.</p>'}
  {('<div class="pn">' + pn + '</div>') if a['part'] else ''}
</div>
</article>'''
    return shell(f"{a['seo']} | Felix George", a['desc'], url, body, ld, 2)

def index_page():
    url = SITE + '/insights/'
    ld = [{"@context": "https://schema.org", "@type": "Blog", "name": "Insights by Felix George", "url": url, "description": "Practical notes on data center cooling, power and design.", "author": AUTHOR,
           "blogPost": [{"@type": "BlogPosting", "headline": a['title'], "url": f"{SITE}/insights/{a['slug']}/", "datePublished": a['date']} for a in ARTICLES]}]
    cards = ''.join(f'''<a class="card post rv" href="{a['slug']}/"><span class="tag">{a['tag']}{(' · PART ' + str(a['part'])) if a['part'] else ''}</span><h3>{esc(a['title'])}</h3><p>{esc(a['desc'])}</p><span style="font-size:13px;color:var(--mute)"><time datetime="{a['date']}">{nice_date(a['date'])}</time> · Read article →</span></a>''' for a in sorted(ARTICLES, key=lambda x: x['date'], reverse=True))
    body = f'''<section class="tool-hero"><div class="wrap">
  <nav class="crumb" aria-label="Breadcrumb"><a href="../">Home</a> / Insights</nav>
  <div class="eyebrow">INSIGHTS</div>
  <h1>Notes on data center cooling, power, CCTV and design.</h1>
  <p class="lead" style="margin-top:16px">Short, practical articles from the field. Newest first, including the five-part {SERIES.lower()}.</p>
</div></section>
<section class="wrap" style="padding:20px 24px 80px"><div class="grid g3">{cards}</div><div id="updates"></div></section>'''
    return shell('Insights: Data Center Cooling, Power & Design Articles | Felix George', 'Practical articles on data center PUE, containment, setpoints, free cooling, liquid cooling for AI racks and CCTV storage sizing, by Felix George in Doha, Qatar.', url, body, ld, 1, 'website')

os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w').write(index_page())
for i, a in enumerate(ARTICLES):
    d = os.path.join(OUT, a['slug']); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w').write(article_page(a, i))
print('articles:', len(ARTICLES))
