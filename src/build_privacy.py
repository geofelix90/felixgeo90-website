"""Builds site/privacy/index.html from src/privacy_body.html using the article page shell."""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('ba', os.path.join(HERE, 'build_articles.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
body = open(os.path.join(HERE, 'privacy_body.html')).read()
os.makedirs(os.path.join(HERE, '..', 'site', 'privacy'), exist_ok=True)
open(os.path.join(HERE, '..', 'site', 'privacy', 'index.html'), 'w').write(m.shell('Privacy & Cookies | Felix George', 'How felixgeo90.com uses cookies and analytics, and how to change your choice.', 'https://felixgeo90.com/privacy/', body, {"@context": "https://schema.org", "@type": "WebPage", "name": "Privacy & cookies"}, 1, 'website'))
print('privacy ok')
