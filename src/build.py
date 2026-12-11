import re, base64, subprocess, sys, os
P='/tmp/deps/node_modules/'
ph=P+'@phosphor-icons/web/src/'
tpl=open('/home/claude/src/template.html').read()
v1=open('/tmp/v1.html').read()
a=v1.rfind('/* ====', 0, v1.index('1. ТОХИРГОО')); b=v1.rfind('/* ====', 0, v1.index('5. UI'))
core=v1[a:b].rstrip()
html=tpl.replace('/*__CORE_JS__*/', core).replace('/*__FEATURES_CSS__*/', open('/home/claude/src/features.css').read()).replace('/*__FEATURES_JS__*/', (open('/home/claude/src/features.js').read()+open('/home/claude/src/trip.js').read()))
names=sorted(set(re.findall(r'ph-([a-z0-9-]+)', html)) - {'fill','duotone','bold'})
styles={'regular':('Phosphor','ph','Phosphor.woff2'),'fill':('Phosphor-Fill','ph-fill','Phosphor-Fill.woff2'),
        'duotone':('Phosphor-Duotone','ph-duotone','Phosphor-Duotone.woff2'),'bold':('Phosphor-Bold','ph-bold','Phosphor-Bold.woff2')}
css=[]; missing=set(names)
for st,(fam,cls,fn) in styles.items():
    src=open(ph+st+'/style.css').read(); rules=[]; cps=set()
    for n in names:
        for m in re.finditer(r'\.'+re.escape(cls)+r'\.ph-'+re.escape(n)+r':(before|after)\s*\{([^}]*)\}', src):
            body=m.group(2); cp=re.search(r'content:\s*"\\([0-9a-f]+)"',body).group(1); cps.add(cp)
            rules.append(f'.{cls}.ph-{n}:{m.group(1)}{{{" ".join(body.split())}}}'); missing.discard(n)
    out=f'/tmp/sub-{st}.woff2'
    subprocess.run(['pyftsubset',ph+st+'/'+fn,'--unicodes='+','.join('U+'+c for c in cps),'--flavor=woff2','--output-file='+out,'--layout-features=','--no-hinting'],check=True)
    b64=base64.b64encode(open(out,'rb').read()).decode()
    css.append(f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{b64}) format("woff2");font-display:block}}')
    css.append(f'.{cls}{{font-family:"{fam}"!important;font-style:normal;font-weight:normal;line-height:1;display:inline-block;-webkit-font-smoothing:antialiased;speak:never}}')
    if st=='duotone': css.append('.ph-duotone{position:relative}')
    css+=rules
font=[]
for f,rng in [('manrope-cyrillic-wght-normal.woff2','U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'),('manrope-latin-wght-normal.woff2','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'),('manrope-cyrillic-ext-wght-normal.woff2','U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F')]:
    b64=base64.b64encode(open(P+'@fontsource-variable/manrope/files/'+f,'rb').read()).decode()
    font.append(f'@font-face{{font-family:"Manrope Variable";font-style:normal;font-display:swap;font-weight:200 800;src:url(data:font/woff2;base64,{b64}) format("woff2-variations");unicode-range:{rng}}}')
html=html.replace('/*__FONT_CSS__*/','\n'.join(font)).replace('/*__ICON_CSS__*/','\n'.join(css))
open(sys.argv[1] if len(sys.argv)>1 else '/home/claude/miat-bluesky-prototype.html','w').write(html)
print('icons',len(names),'missing',sorted(missing),'size KB',len(html)//1024)
