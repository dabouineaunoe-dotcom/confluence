#!/usr/bin/env python3
"""Construit le wiki Kirving.

1. Convertit l'export Confluence (import/inventory.json, import/raw/*.md|.meta.json,
   import/ancestors_other.json) en data/seed.json.
2. Assemble src/shell.html, src/css/*.css et src/js/*.js en index.html.

Usage : python3 build/build.py
"""
import json, os, re, html, glob, datetime
import markdown

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMP = os.path.join(ROOT, 'import')
CF_HOME_PAGES = {'458918': 'Kirving', '153125020': '~712020508b697573a545d69e6bc4ae7e1a7cf7', '153223368': '~71202058d105ec17b04c9aacc5de76591bd278'}
SPACES = [
    {'key': 'Kirving', 'name': 'Kirving', 'color': '#006ca3', 'type': 'global',
     'desc': 'Base de connaissance, documentation VPLM, développement, IA, référentiels clients et formations'},
    {'key': '~712020508b697573a545d69e6bc4ae7e1a7cf7', 'name': 'DABOUINEAU Noé', 'color': '#c07229', 'type': 'personal', 'desc': 'Espace personnel'},
    {'key': '~71202058d105ec17b04c9aacc5de76591bd278', 'name': 'Christelle FAURE', 'color': '#5689b6', 'type': 'personal', 'desc': 'Espace personnel'},
]


def load(p, d=None):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return d


def emoji(hexs):
    if not hexs:
        return ''
    try:
        return ''.join(chr(int(h, 16)) for h in re.split(r'[-_ ]', hexs) if h)
    except Exception:
        return ''


def md2html(md):
    if not md or not md.strip():
        return ''
    md = md.replace('\r\n', '\n')
    out = markdown.markdown(md, extensions=['tables', 'fenced_code', 'sane_lists'], output_format='html')
    # listes de tâches  - [ ] / - [x]
    def task(m):
        done = m.group(1).lower() == 'x'
        return '<li data-done="%s">' % ('1' if done else '0')
    out2 = re.sub(r'<li>\s*(?:<p>)?\s*\[([ xX])\]\s*', task, out)
    if out2 != out:
        out2 = re.sub(r'<ul>(\s*<li data-done)', r'<ul class="tasks">\1', out2)
    return out2


def text_of(h):
    t = re.sub(r'<[^>]+>', ' ', h or '')
    return re.sub(r'\s+', ' ', html.unescape(t)).strip()


def main():
    inv = load(os.path.join(IMP, 'inventory.json'), [])
    anc_other = load(os.path.join(IMP, 'ancestors_other.json'), {})
    nodes = []
    missing = 0
    for it in inv:
        i = str(it['id'])
        meta = load(os.path.join(IMP, 'raw', i + '.meta.json'), {}) or {}
        mdp = os.path.join(IMP, 'raw', i + '.md')
        body = open(mdp, encoding='utf-8').read() if os.path.exists(mdp) else None
        hp = os.path.join(IMP, 'raw', i + '.html')
        raw_html = open(hp, encoding='utf-8').read() if os.path.exists(hp) else None
        if raw_html is None and body is not None and (str(meta.get('bodyFormat') or '').lower() == 'html' or (it['type'] == 'live_doc' and body.lstrip().startswith('<'))):
            raw_html = body
        if raw_html is not None:
            body = ''
        anc = meta.get('ancestors') if isinstance(meta.get('ancestors'), list) else None
        if anc is None:
            a = anc_other.get(i)
            anc = a if isinstance(a, list) else []
        if it['type'] in ('page', 'live_doc', 'blogpost') and body is None:
            missing += 1
        parent = str(anc[-1]['id']) if anc else None
        h = raw_html if raw_html is not None else (md2html(body) if body is not None else '')
        ex = text_of(h)[:260] if h else (it.get('excerpt') or '')
        n = {
            'id': i, 'type': it['type'], 'title': meta.get('title') or it.get('title') or '',
            'space': it.get('spaceKey') or 'Kirving', 'parent': parent,
            'emoji': emoji(meta.get('titleEmoji')), 'html': h, 'excerpt': ex,
            'status': meta.get('contentState') or '', 'labels': [],
            'author': meta.get('author') or '', 'created': meta.get('created') or '',
            'updated': it.get('lastModified') or meta.get('updated') or '',
            'version': meta.get('version') or 1, 'src': it.get('url') or '',
        }
        if i in CF_HOME_PAGES:
            n['home'] = True
        nodes.append(n)
    ids = {n['id'] for n in nodes}
    for n in nodes:  # parent inconnu -> racine de l'espace
        if n['parent'] and n['parent'] not in ids:
            n['parent'] = None
    seed = {'meta': {'source': 'kirving.atlassian.net', 'importedAt': datetime.date.today().isoformat(), 'count': len(nodes)},
            'spaces': SPACES, 'nodes': nodes}
    os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
    with open(os.path.join(ROOT, 'data', 'seed.json'), 'w', encoding='utf-8') as f:
        json.dump(seed, f, ensure_ascii=False, separators=(',', ':'))
    print('seed: %d éléments, %d documents sans contenu, %.1f Mo' % (len(nodes), missing, os.path.getsize(os.path.join(ROOT, 'data', 'seed.json')) / 1048576))

    icons = load(os.path.join(ROOT, 'build', 'icons.json'), {})
    rd = lambda p: open(p, encoding='utf-8').read()
    css = '\n'.join(rd(f) for f in sorted(glob.glob(os.path.join(ROOT, 'src', 'css', '*.css'))))
    js = '\n'.join(rd(f) for f in sorted(glob.glob(os.path.join(ROOT, 'src', 'js', '*.js'))))
    js = js.replace('__ICONS__', json.dumps(icons, separators=(',', ':')).replace('<', '\\u003c'))
    out = rd(os.path.join(ROOT, 'src', 'shell.html')).replace('/*__CSS__*/', css).replace('/*__JS__*/', js)
    with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(out)
    print('index.html: %.0f Ko' % (len(out.encode()) / 1024))

if __name__ == '__main__':
    main()
