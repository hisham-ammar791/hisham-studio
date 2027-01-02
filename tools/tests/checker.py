# الفاحص نفسه بيمسك الغلط؟ نسخة مؤقتة من المشروع، وكل مرة غلطة واحدة متعمدة. مش محتاج متصفح
# تشغيل: python3 tools/tests/checker.py
import os,re,shutil,subprocess,sys,tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));R=[]
def ok(n,c,e=''): R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,str(e)[-400:] if not c else '',flush=True)
T=tempfile.mkdtemp();W=os.path.join(T,'w')
E={k:v for k,v in os.environ.items() if k!='GITHUB_ACTIONS'}
sh=lambda *a,env=None:subprocess.run(a,cwd=W,capture_output=True,text=True,encoding='utf-8',env=env or E)
rd=lambda f:open(os.path.join(W,f),encoding='utf-8').read()
def wr(f,t): open(os.path.join(W,f),'w',encoding='utf-8').write(t)
def add(f,t): wr(f,rd(f)+t)
def up(f,rx): wr(f,re.sub(rx,lambda m:m[1]+str(int(m[2])+1),rd(f),count=1))
CA,VR=r"(CACHE = 'hisham-studio-v)(\d+)",r"(CORE\.VER='html-pro)(\d+)"
try:
    shutil.copytree(ROOT,W,ignore=shutil.ignore_patterns('.git','__pycache__','*.pyc'))
    for c in (('init','-q','-b','main'),('add','-A'),('-c','user.name=t','-c','user.email=t@t','commit','-qm','x'),('update-ref','refs/remotes/origin/main','HEAD')): assert sh('git',*c).returncode==0,c
    def case(n,f,want,bump=True,env=None):
        sh('git','checkout','-q','--','.');sh('git','clean','-fdq');f()
        if bump: up('sw.js',CA);up('core.js',VR)
        sh('python3','tools/stamp.py');r=sh('python3','tools/check.py',env=env);ok(n,(r.returncode==0) if want is None else (r.returncode==1 and want in r.stdout),r.stdout+r.stderr)
    case('نسخة سليمة زي main: بتعدي',lambda:None,None,False)
    case('تعديل سليم برقم أعلى: بيعدي',lambda:add('game/verbs.js','\n// x\n'),None)
    case('غلطة في game/verbs.js بتوقف الفحص',lambda:add('game/verbs.js','\nconst = 1;('),'syntax error in game/verbs.js')
    case('غلطة في game/app.js بتوقف الفحص',lambda:add('game/app.js','\n}}}'),'syntax error in game/app.js')
    case('غلطة في core.js بتوقف الفحص',lambda:add('core.js','\n}}}'),'syntax error in core.js')
    # مراجعة Dot على cfcf98a5
    case('استيراد ملف مش موجود في game/app.js',lambda:add('game/app.js',"\nimport './nope.js';\n"),'game/app.js imports a missing file: game/nope.js')
    case('استيراد اسم مش متصدّر',lambda:add('game/app.js',"\nimport {nopeName} from './verbs.js';\n"),'nopeName')
    case('استيراد متغير داخلي مش متصدّر',lambda:add('game/app.js',"\nimport {grid as gg} from './engine.js';\n"),'grid')
    case('ملف غلط في فولدر أعمق',lambda:(os.makedirs(os.path.join(W,'game/deep/er')),wr('game/deep/er/x.js','const = 1;(')),'syntax error in game/deep/er/x.js')
    case('سكريبت قصير غلط في صفحة',lambda:wr('index.html',rd('index.html').replace('</body>','<script>const = 1</script></body>')),'syntax error in index.html')
    case('بيانات JSON في صفحة مش بتتحسب سكريبت',lambda:wr('index.html',rd('index.html').replace('</body>','<script type="application/json">{"a":1}</script></body>')),None)
    case('ملف لعبة جديد مش في sw.js',lambda:wr('game/zz.js','export default 1'),'game/zz.js is not in sw.js')
    case('ملف اتغيّر من غير رفع النسخة',lambda:add('game/verbs.js','\n// x\n'),'CACHE was not raised',False)
    case('CACHE اترفع وCORE.VER لأ',lambda:(add('game/verbs.js','\n// x\n'),up('sw.js',CA)),'CORE.VER was not raised',False)
    case('CORE.VER اترفع وCACHE لأ',lambda:up('core.js',VR),'CACHE was not raised',False)
    sh('git','update-ref','-d','refs/remotes/origin/main')
    case('GitHub من غير main للمقارنة: بيقف',lambda:None,'origin/main is not available',False,dict(E,GITHUB_ACTIONS='true'))
    case('جهازي من غير main للمقارنة: بيعدي بملاحظة',lambda:None,None,False)
    D=os.path.join(ROOT,'tools','tests');bad=[f for f in os.listdir(D) if f.endswith('.py') and f!='fake_drive.py' and not re.search(r'sys\.exit\(0 if (R|len\(R\)>\d+) and all\(R\) else 1\)',open(os.path.join(D,f),encoding='utf-8').read())]
    ok('كل اختبار بيفشل لو ما نفّذش ولا حالة',not bad,bad)
finally: shutil.rmtree(T,ignore_errors=True)
print(f'{sum(R)}/{len(R)}');sys.exit(0 if R and all(R) else 1)
