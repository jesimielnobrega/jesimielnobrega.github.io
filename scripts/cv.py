"""Gera o currículo (PT e EN, uma página A4) e a imagem de partilha.

Uso: python3 scripts/cv.py   (precisa de playwright e do Google Chrome)
"""
import asyncio, base64, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p: base64.b64encode((ROOT / p).read_bytes()).decode()
FONT = b64('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')
HEAD = b64('node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2')
PHOTO = b64('public/assets/retrato.webp')
FACE = f"@font-face{{font-family:A;src:url(data:font/woff2;base64,{FONT});font-weight:200 800}}@font-face{{font-family:H;src:url(data:font/woff2;base64,{HEAD});font-weight:300 700}}*{{box-sizing:border-box;margin:0}}"

CV = {
 'PT': dict(lang='pt-AO', role='Líder técnico e programador fullstack',
  intro='Lidero a equipa técnica da SOSOFT, em Luanda. Construo, do primeiro desenho à entrega em produção, sistemas para o Ministério da Educação, a província de Luanda, escolas, empresas e lojas.',
  h=['Experiência','Sistemas','Formação','Com que trabalho','Línguas','Contacto'],
  exp=[('Líder técnico e programador sénior','SOSOFT, actual','Arquitectura, distribuição do trabalho pela equipa, revisão e entrega em produção dos sistemas que se seguem.'),
       ('Programador freelancer','ESSJ','Acesso ETP e sistema de correcção de provas.'),
       ('Apoio técnico e desenvolvimento','AGIM Corporate, nove meses','Suporte aos utilizadores e loja online da empresa.')],
  sys=[('Acesso ETP','acessoetp.ao','Inscrição e admissão ao ensino técnico-profissional em 21 províncias: 231 925 inscrições em 2026/2027. Liderança técnica.'),
       ('SIPE','sipe.ao','Sistema Integrado Provincial da Educação, em funcionamento em Luanda, com nove módulos.'),
       ('PIGA','piga.ao','Gestão académica com 28 áreas e uma base de dados por escola, em uso no portal do IPEL.'),
       ('SGE','sge.sosoft.ao','Pessoas, salários com IRT e INSS, património e despesa. A lei fica presa ao mês processado.'),
       ('REPROGEST','reprogest.sosoft.ao','Balcão, caixa e papel de reprografias, na nuvem ou na loja sem internet.'),
       ('Portal do IPIL','portal.ipil.ao','Portal escolar do Instituto Politécnico Industrial de Luanda, com aplicação Android.')],
  edu=[('Engenharia Informática','Universidade Gregório Semedo, em curso'),('Técnico de Informática','Instituto Politécnico Industrial de Luanda')],
  tools=['PHP, Laravel, Inertia','Node.js, Fastify, Prisma','React, TypeScript, Next.js','React Native','PostgreSQL, MySQL','Python, Docker, GitHub Actions','PHPStan, Pest'],
  langs=['Português, língua materna','Inglês, intermédio'],
  og='Sistemas para um país inteiro. E para o balcão de uma loja.'),
 'EN': dict(lang='en', role='Tech lead and full-stack developer',
  intro='I lead the engineering team at SOSOFT, in Luanda. I build, from the first drawing to delivery in production, systems for the Ministry of Education, the province of Luanda, schools, companies and shops.',
  h=['Experience','Systems','Education','What I work with','Languages','Contact'],
  exp=[('Tech lead and senior developer','SOSOFT, current','Architecture, assigning the work across the team, review and delivery to production of the systems listed here.'),
       ('Freelance developer','ESSJ','Acesso ETP and the exam-marking system.'),
       ('Technical support and development','AGIM Corporate, nine months','User support and the company’s online shop.')],
  sys=[('Acesso ETP','acessoetp.ao','Applications and admissions to technical education in 21 provinces: 231,925 applications in 2026/2027. Technical lead.'),
       ('SIPE','sipe.ao','Provincial Integrated Education System, running in Luanda, with nine modules.'),
       ('PIGA','piga.ao','Academic management with 28 areas and one database per school, in use at the IPEL portal.'),
       ('SGE','sge.sosoft.ao','People, payroll with Angolan tax and social security, assets and spending. The law stays tied to the month processed.'),
       ('REPROGEST','reprogest.sosoft.ao','Counter, till and paper stock for copy shops, in the cloud or offline in the shop.'),
       ('IPIL Portal','portal.ipil.ao','School portal of the Industrial Polytechnic Institute of Luanda, with an Android app.')],
  edu=[('Computer Engineering','Universidade Gregório Semedo, in progress'),('Computer technician','Industrial Polytechnic Institute of Luanda')],
  tools=['PHP, Laravel, Inertia','Node.js, Fastify, Prisma','React, TypeScript, Next.js','React Native','PostgreSQL, MySQL','Python, Docker, GitHub Actions','PHPStan, Pest'],
  langs=['Portuguese, native','English, intermediate'],
  og=''),
}

def page(d):
    ex=''.join(f'<div class=i><h3>{a}</h3><b>{b}</b><p>{c}</p></div>' for a,b,c in d['exp'])
    sy=''.join(f'<div class=i><h3>{a}</h3>'+(f'<a href="https://{b}">{b}</a>' if b else '')+f'<p>{c}</p></div>' for a,b,c in d['sys'])
    ed=''.join(f'<p><b>{a}</b><br>{b}</p>' for a,b in d['edu'])
    li=lambda xs:''.join(f'<p>{x}</p>' for x in xs)
    h=d['h']
    return f'''<!doctype html><html lang={d['lang']}><meta charset=utf-8><title>Jesimiel Nóbrega, CV</title><style>{FACE}
@page{{size:A4;margin:0}}body{{width:210mm;height:297mm;font:400 10.5pt/1.42 A;color:#10142a;display:grid;grid-template-columns:62mm 1fr;-webkit-print-color-adjust:exact}}
aside{{background:#0d1330;color:#eef0f8;padding:0 8mm 10mm}}.ph{{height:72mm;margin:0 -8mm 7mm;background:url(data:image/webp;base64,{PHOTO}) 50% 0/108% auto no-repeat,radial-gradient(circle at 50% 60%,#4d6bff,#1a2670 75%)}}
aside h2{{font-size:12pt;color:#9db0ff;margin:6mm 0 2mm}}aside p{{margin-bottom:1.4mm;font-size:10pt}}aside a{{color:inherit;text-decoration:none}}
main{{padding:12mm 13mm 8mm 11mm}}h1{{font:700 31pt/1 H;letter-spacing:-.035em}}.r{{font-weight:600;font-size:13pt;margin-top:2.5mm}}.in{{margin-top:4mm}}
main h2{{color:#3450e0;font:700 15pt/1 H;letter-spacing:-.02em;margin:7.5mm 0 3mm;border-top:.6mm solid #10142a;padding-top:3mm}}
.i{{display:grid;grid-template-columns:1fr auto;gap:0 4mm;margin-bottom:2.7mm;align-items:baseline}}.i h3{{font:700 12pt/1.3 H}}.i b,.i a{{font-size:9.5pt;font-weight:600;color:#10142a}}.i p{{grid-column:1/-1}}</style>
<aside><div class=ph></div><h2>{h[5]}</h2><p><a href="mailto:jesimielnobrega25@gmail.com">jesimielnobrega25@gmail.com</a></p><p>+244 942 031 240</p><p>Luanda, Angola</p><p><a href="https://jesimielnobrega.vercel.app">jesimielnobrega.vercel.app</a></p><p><a href="https://github.com/jesimielnobrega">github.com/jesimielnobrega</a></p><p><a href="https://www.linkedin.com/in/jesimielnobrega/">linkedin.com/in/jesimielnobrega</a></p>
<h2>{h[3]}</h2>{li(d['tools'])}<h2>{h[2]}</h2>{ed}<h2>{h[4]}</h2>{li(d['langs'])}</aside>
<main><h1>Jesimiel Nóbrega</h1><p class=r>{d['role']}</p><p class=in>{d['intro']}</p><h2>{h[0]}</h2>{ex}<h2>{h[1]}</h2>{sy}</main></html>'''

OG = f'''<!doctype html><meta charset=utf-8><style>{FACE}body{{width:1200px;height:630px;background:radial-gradient(520px at 77% 55%,#4d6bff,#0b1030 85%),#0b1030;color:#fff;font-family:A;position:relative;overflow:hidden}}
img{{position:absolute;right:30px;bottom:-70px;width:560px;-webkit-mask:linear-gradient(90deg,transparent,#000 10% 90%,transparent)}}
h1{{position:absolute;left:64px;top:104px;width:660px;font:700 84px/1 H;letter-spacing:-.04em}}h1 b{{color:#ffb35c}}p{{position:absolute;left:68px;bottom:62px;font:700 27px/1.4 A;color:#dfe5ff}}</style>
<img src="data:image/webp;base64,{PHOTO}"><h1>Construo sistemas para <b>um país inteiro</b></h1><p>Jesimiel Nóbrega<br>Líder técnico na SOSOFT, Luanda</p>'''

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for k, d in CV.items():
            pg = await b.new_page(); await pg.set_content(page(d)); await pg.evaluate('document.fonts.ready')
            await pg.pdf(path=str(ROOT / f'public/cv/CV-JesimielNobrega-{k}.pdf'), format='A4', print_background=True)
        pg = await b.new_page(viewport={'width': 1200, 'height': 630}); await pg.set_content(OG); await pg.evaluate('document.fonts.ready')
        await pg.screenshot(path=str(ROOT / 'public/partilha.jpg'), type='jpeg', quality=88)
        await b.close()

asyncio.run(main())
