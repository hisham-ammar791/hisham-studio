#!/usr/bin/env python3
"""Pre-upload check for hisham-studio. Run: python3 tools/check.py
Exit code 1 if anything is wrong."""
import glob, os, re, subprocess, sys, tempfile

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
problems = []

sw = open('sw.js', encoding='utf-8').read()
files = re.findall(r"'([^']+)'", re.search(r"const FILES = \[(.*?)\];", sw, re.S).group(1))
for f in files:
    if f != './' and not os.path.exists(f):
        problems.append(f'sw.js FILES lists a missing file: {f}')
sys.dont_write_bytecode = True
sys.path.insert(0, 'tools')
try:
    import stamp
    if stamp.line(sw) not in sw:
        problems.append('sw.js SUMS are out of date: run python3 tools/stamp.py')
except FileNotFoundError:
    pass
pages = sorted(glob.glob('*.html'))
scripts = sorted(j for j in glob.glob('*.js') if j != 'sw.js')
for f in pages + scripts:
    if f not in files:
        problems.append(f'{f} is not in sw.js FILES (will not work offline)')

def node_check(code, label, ext='.js'):
    with tempfile.NamedTemporaryFile('w', suffix=ext, delete=False, encoding='utf-8') as t:
        t.write(code)
    r = subprocess.run(['node', '--check', t.name], capture_output=True, text=True)
    os.unlink(t.name)
    if r.returncode:
        problems.append(f'syntax error in {label}: ' + ' | '.join(r.stderr.strip().splitlines()[:3]))

# ملفات الفولدرات الفرعية (game/*.js): لازم تبقى في sw.js وصياغتها سليمة. فيها import/export فبتتفحص كـ module
subs = sorted(j.replace(os.sep, '/') for j in glob.glob('*/**/*.js', recursive=True) if j.split(os.sep)[0] not in ('vendor', 'tools', 'node_modules'))
for j in subs:
    if j not in files:
        problems.append(f'{j} is not in sw.js FILES (will not work offline)')
    node_check(open(j, encoding='utf-8').read(), j, '.mjs')
# كل import محلي لازم ملفه يكون موجود، والأسماء المطلوبة موجودة فيه
def imports(code, label, folder):
    for names, ref in re.findall(r'''(?:^|[;\n])\s*import\s*(?:([^'"();]*?)\s*from\s*)?["'](\.[^"']+)["']''', code) + [('', r) for r in re.findall(r'''\bimport\(\s*["'](\.[^"']+)["']''', code)]:
        path = os.path.normpath(os.path.join(folder, ref.split('?')[0])).replace(os.sep, '/')
        if not os.path.exists(path):
            problems.append(f'{label} imports a missing file: {path}')
            continue
# ربط حقيقي من غير تشغيل: node بيتأكد إن كل اسم مستورد متصدّر فعلًا من ملفه
LINK = r'''const vm=require('vm'),fs=require('fs'),p=require('path'),M=new Map();
const get=f=>{if(!M.has(f))M.set(f,new vm.SourceTextModule(fs.readFileSync(f,'utf8'),{identifier:f}));return M.get(f)};
(async()=>{for(const f of process.argv.slice(1)){M.clear();try{await get(p.resolve(f)).link((s,r)=>{if(!/^\./.test(s))throw new Error('external import '+s);return get(p.resolve(p.dirname(r.identifier),s.split('?')[0]))})}catch(e){console.log(f+' | '+String(e.message).split('\n')[0])}}})()'''
def link(mods):
    if not mods: return
    r = subprocess.run(['node', '--no-warnings', '--experimental-vm-modules', '-e', LINK, '--'] + mods, capture_output=True, text=True, encoding='utf-8')
    if r.returncode:
        problems.append('module link check did not run: ' + (r.stderr.strip().splitlines() or ['?'])[-1])
    for l in r.stdout.splitlines():
        problems.append('bad import in ' + l)
link([j for j in subs if re.search(r'(?:^|[;\n])\s*(?:import|export)\b', open(j, encoding='utf-8').read())])
for j in subs + scripts:
    imports(open(j, encoding='utf-8').read(), j, os.path.dirname(j))
for j in scripts + ['sw.js']:
    node_check(open(j, encoding='utf-8').read(), j)
for h in pages:
    text = open(h, encoding='utf-8').read()
    for i, m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', text, re.S)):
        kind = (re.search(r'type=["\']?([^"\'\s>]+)', m.group(1)) or [None, ''])[1].lower()
        if m.group(2).strip() and kind in ('', 'module', 'text/javascript', 'application/javascript'):
            node_check(m.group(2), f'{h} script #{i}', '.mjs' if kind == 'module' else '.js')
            imports(m.group(2), f'{h} script #{i}', '')
    for r in set(re.findall(r'(?:src|href)=["\']([^"\'#?:$]+\.(?:js|html|png|woff2|webmanifest|pdf))["\']', text)):
        if not os.path.exists(r.lstrip('./')):
            problems.append(f'{h} refers to a missing file: {r}')

for j in scripts + pages:
    text = open(j, encoding='utf-8').read()
    if re.search(r"generativelanguage[^'\"`]*[?&]key=|BASE\+[^;]*[?&]key=", text):
        problems.append(f'{j}: Gemini key placed in the URL (use the x-goog-api-key header)')

# ملف اتغيّر عن main؟ يبقى لازم رقم النسخة وCACHE يزيدوا، وإلا الموبايلات ممكن ما تاخدش التحديث
def base(f):
    r = subprocess.run(['git', 'show', 'origin/main:' + f], capture_output=True, text=True, encoding='utf-8')
    return r.stdout if r.returncode == 0 else ''
get = lambda rx, t: (re.search(rx, t, re.S) or [None, ''])[1]
C_, V_, S_ = r"CACHE = '([^']+)'", r"CORE\.VER='([^']+)'", r'const SUMS = \{(.*?)\};'
core = open('core.js', encoding='utf-8').read()
old = base('sw.js')
if not old:
    print('note: origin/main not available, version bump not checked')
    if os.environ.get('GITHUB_ACTIONS'):
        problems.append('origin/main is not available in CI, so the version bump was not checked')
elif get(S_, old) != get(S_, sw):
    num = lambda t: int((re.findall(r'\d+$', t) or ['0'])[0])
    for name, rx, a, b in (('sw.js CACHE', C_, old, sw), ('CORE.VER', V_, base('core.js'), core)):
        if num(get(rx, b)) <= num(get(rx, a)):
            problems.append(f'files changed but {name} was not raised above main ({get(rx, a)})')
ver = re.search(r"CORE\.VER='([^']+)'", core)
print('core version:', ver.group(1) if ver else '?', '| sw cache:', re.search(r"CACHE = '([^']+)'", sw).group(1))
if problems:
    print('\nPROBLEMS:'); [print(' -', p) for p in problems]; sys.exit(1)
print('OK: no problems found')
