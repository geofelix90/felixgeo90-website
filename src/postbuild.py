"""Injects the Google tag (Analytics) into every HTML page under site/. Safe to run repeatedly."""
import os, glob
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', 'site')
TAG_ID = 'GTM-KJFJDZ56'
SNIP = f'''<!-- Google tag --><script async src="https://www.googletagmanager.com/gtm.js?id={TAG_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());</script><!-- /Google tag -->'''
n = 0
for f in glob.glob(os.path.join(SITE, '**', '*.html'), recursive=True):
    if os.path.basename(f).startswith('google'): continue
    s = open(f).read()
    if '<!-- Google tag -->' in s:
        a = s.index('<!-- Google tag -->'); b = s.index('<!-- /Google tag -->') + len('<!-- /Google tag -->')
        s = s[:a] + SNIP + s[b:]
    else:
        s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + SNIP, 1)
    open(f, 'w').write(s); n += 1
print('tagged', n, 'pages')
