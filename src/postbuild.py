"""Injects the Google tag (Analytics) and AdSense ownership meta into every HTML page under site/. Safe to run repeatedly."""
import os, glob
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', 'site')
TAG_ID = 'GTM-KJFJDZ56'
ADSENSE = '<meta name="google-adsense-account" content="ca-pub-5556419446228195">'
SNIP = f'''<!-- Google tag --><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('consent','default',{{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500}});</script><script async src="https://www.googletagmanager.com/gtm.js?id={TAG_ID}"></script><script>gtag('js',new Date());</script><!-- /Google tag -->'''
n = 0
for f in glob.glob(os.path.join(SITE, '**', '*.html'), recursive=True):
    if os.path.basename(f).startswith('google'): continue
    s = open(f).read()
    if '<!-- Google tag -->' in s:
        a = s.index('<!-- Google tag -->'); b = s.index('<!-- /Google tag -->') + len('<!-- /Google tag -->')
        s = s[:a] + SNIP + s[b:]
    else:
        s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + SNIP, 1)
    if 'google-adsense-account' not in s:
        s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + ADSENSE, 1)
    rel = os.path.relpath(SITE, os.path.dirname(f)).replace(os.sep, '/')
    rel = '' if rel == '.' else rel + '/'
    if 'consent.js' not in s:
        s = s.replace('</body>', f'<script src="{rel}assets/consent.js?v=1" defer></script>\n</body>', 1)
    open(f, 'w').write(s); n += 1
print('tagged', n, 'pages')
