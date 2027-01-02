# L'icône de Nuaji, partout : python3 icone.py
from playwright.sync_api import sync_playwright
from PIL import Image
import io
def svg(px,sw,r,rx=0,pad=0,z=1,fond=True):
    return f'''<svg style="display:block" xmlns="http://www.w3.org/2000/svg" width="{px}" height="{px}" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6DFFF"/><stop offset="1" stop-color="#62BBF4"/></linearGradient></defs>
{f'<rect x="{pad}" y="{pad}" width="{256-2*pad}" height="{256-2*pad}" rx="{rx}" fill="url(#g)"/>' if fond else ''}<g transform="translate(128 130) scale({z}) translate(-128 -130)"><g fill="none" stroke="#07304A" stroke-width="{sw}" stroke-linecap="round"><path d="M128 78V178"/><path d="M68 176V154Q68 126 96 126H160Q188 126 188 154V176"/></g>
<circle cx="128" cy="78" r="{r*1.35}" fill="#fff"/><g fill="#07304A"><circle cx="128" cy="182" r="{r}"/><circle cx="68" cy="182" r="{r}"/><circle cx="188" cy="182" r="{r}"/></g></g></svg>'''
with sync_playwright() as p:
    b=p.chromium.launch()
    def im(n,**k):
        g=b.new_page(viewport={'width':n,'height':n});g.set_content('<body style="margin:0;overflow:hidden">'+svg(n,**k));i=Image.open(io.BytesIO(g.screenshot(omit_background=True)));g.close();return i.convert('RGBA')
    S=[(16,18,20,2),(24,16,19,4),(32,15,18,4),(48,13,17,8),(64,12,17,8),(128,12,17,8),(256,12,17,8)];l=[im(n,sw=sw,r=r,rx=60,pad=pad) for n,sw,r,pad in S]
    l[-1].save('icon.ico',sizes=[(s[0],)*2 for s in S],append_images=l[:-1]);l[-1].save('app/icon.png')
    for n in(180,512):im(n,sw=12,r=17,z=.95).convert('RGB').save(f'telephone/icone-{n}.png')
    im(192,sw=12,r=17,rx=60,pad=6).save('android/res/mipmap-xxxhdpi/icone.png');im(432,sw=12,r=17,z=.66,fond=False).save('android/res/mipmap-xxxhdpi/dessin.png')
    o=Image.new('RGB',(900,300),'#eee');o.paste(Image.open('telephone/icone-512.png').resize((290,290)),(0,0));x=Image.open('app/icon.png').resize((290,290));o.paste(x,(300,0),x);y=620
    for i in l[:4]:o.paste(i,(y,100),i);y+=i.width+16
    o.save('/tmp/s.png')
