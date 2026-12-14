# felixgeo90.com

Source for **[felixgeo90.com](https://felixgeo90.com)**, the personal site of Felix George, Technical Lead – Critical Infrastructure (Doha, Qatar).

It's a static site with no build framework and no backend. Everything runs in the browser.

## Engineering tools

| Tool | Live | What it does |
|---|---|---|
| **CCTV storage calculator (MOI-SSD)** | [/tools/cctv-storage/](https://felixgeo90.com/tools/cctv-storage/) | Sizes CCTV storage for Qatar's 120-day MOI-SSD retention. Inputs: number of cameras, Full HD, bitrate (default 2.5 Mbps), retention days, growth margin, 8/16-bay NVR or 24/48-bay JBOD, RAID 5/6, with or without hot spare, and disk size. Output: required TB, an HDD summary (data / parity / hot spare, plus the minimum disks needed), units needed, and a 16-way comparison of chassis × RAID × hot spare. |
| **PUE calculator** | [/tools/pue/](https://felixgeo90.com/tools/pue/) | Calculates PUE and DCiE from IT, cooling, electrical losses and other loads. Shows a rating gauge, a power breakdown, annual energy, cost and CO₂, and the savings from reaching a target PUE. |
| **UPS load & runtime calculator** | [/tools/ups-runtime/](https://felixgeo90.com/tools/ups-runtime/) | Shows UPS load % and battery runtime for VRLA or Li-ion strings (Peukert estimate), plus 15 / 30 / 60-minute runtime targets: the largest load the bank can carry and the battery size needed for your load. Includes a runtime-vs-load chart. |

### Calculation notes

- **CCTV:** storage = cameras × bitrate × 24 h × days × (1 + margin). Usable capacity per unit = (disks − parity − hot spares) × disk size × 93%. 24- and 48-bay JBODs are split into RAID groups of up to 12 disks; a 48-bay JBOD gets 2 hot spares.
- **PUE:** total facility power ÷ IT power (ISO/IEC 30134-2). DCiE = 1 / PUE.
- **UPS:** battery current = load ÷ efficiency ÷ DC bus voltage. Runtime uses Peukert's law (k = 1.15 VRLA, 1.05 Li-ion, 10-hour rating), an aging factor, and 90% usable depth for Li-ion.

All results are estimates for early design and presales. Confirm with vendor tools, the latest MOI-SSD manual, and manufacturer discharge tables before final design.

## Interactive 3D data center

`site/assets/dc3d.js` uses three.js r128 (self-hosted) to draw an isometric data center that switches between **Uptime Tier I–IV** topologies. It shows N / N+1 / 2N UPS, CRAH, chillers and generators, A/B power paths, and the Tier IV compartment wall. Tapping a system explains its role at the selected tier.

## Repository layout

```
site/                 # what gets published (Netlify publish directory)
  index.html          # homepage
  tools/*/index.html  # generated tool pages
  assets/             # css, js, three.js, images, og-image
  sitemap.xml robots.txt 404.html _headers
src/
  tools/*/body.html   # calculator markup + logic (edit these)
  build_tools.py      # wraps each body in the page shell, SEO meta, JSON-LD and FAQ
netlify.toml
```

## Editing a tool

1. Edit `src/tools/<tool>/body.html`. For titles, descriptions or FAQs, edit `src/build_tools.py`.
2. Run `python3 src/build_tools.py`.
3. Preview with `cd site && python3 -m http.server`, then open http://localhost:8000.
4. Commit and deploy.

## Deploying

If the Netlify site is linked to this repo, it builds from `site/` (see `netlify.toml`) on every push to `main`. Otherwise, drag the `site/` folder onto the site's **Deploys** page in Netlify.
