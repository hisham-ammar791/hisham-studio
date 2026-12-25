#!/usr/bin/env python3
"""Write the content hash of every cached file into sw.js (SUMS), so phones download only what changed.
Run after any edit, before committing: python3 tools/stamp.py"""
import hashlib, os, re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def sums(sw):
    files = re.findall(r"'([^']+)'", re.search(r"const FILES = \[(.*?)\];", sw, re.S).group(1))
    out = {}
    for f in files:
        with open('index.html' if f == './' else f, 'rb') as h:
            out[f] = hashlib.sha256(h.read()).hexdigest()[:12]
    return out


def line(sw):
    return 'const SUMS = {' + ','.join(f"'{f}':'{s}'" for f, s in sums(sw).items()) + '};'


if __name__ == '__main__':
    sw = open('sw.js', encoding='utf-8').read()
    new = re.sub(r'const SUMS = \{.*?\};', lambda m: line(sw), sw, count=1, flags=re.S)
    open('sw.js', 'w', encoding='utf-8').write(new)
    print('sw.js:', 'updated' if new != sw else 'already up to date')
