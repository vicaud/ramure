# Essai sur un vrai Android (émulateur) : installe, coupe le réseau, écrit, relance. Les captures vont dans essai/.
import subprocess as S,time,re,os
os.makedirs('essai',exist_ok=True);A=lambda *a:S.run(['adb',*a],capture_output=True,text=True,timeout=120).stdout;n=0;J=[]
def cap(nom):
    global n
    open(f'essai/{n}-{nom}.png','wb').write(S.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout);n+=1
def vu():
    for _ in range(4):
        A('shell','uiautomator','dump','/sdcard/v.xml');x=A('shell','cat','/sdcard/v.xml')
        if '<node' in x:return x
        time.sleep(2)
    return ''
def touche(t):
    for _ in range(3):
        x=vu();m=[q for q in re.findall(r'<node[^>]*?>',x) if f'text="{t}"' in q or f'content-desc="{t}"' in q]
        if m:
            a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[-1]).groups());A('shell','input','tap',str((a+c)//2),str((b+d)//2));time.sleep(2);J.append('touché '+t);return True
        time.sleep(2)
    J.append('ABSENT '+t);return False
A('install','-r','Nuaji.apk');A('logcat','-c');A('shell','svc','wifi','disable');A('shell','svc','data','disable');time.sleep(3)
A('shell','am','start','-W','-n','app.ramure/.Ecran');time.sleep(12)
if 'responding' in vu():touche('Wait');time.sleep(3)
cap('ouverture')
if touche('Start with an empty map') or touche('Partir d’une carte vide'):time.sleep(2);cap('clavier');A('shell','input','text','Hors%sligne');time.sleep(1);cap('ecrit');A('shell','input','keyevent','66');time.sleep(2);cap('touches')
if touche('My maps') or touche('Mes cartes'):cap('mes-cartes');A('shell','input','keyevent','4');time.sleep(1)
touche('Hors ligne')
if touche('Below') or touche('En dessous'):A('shell','input','text','Dessous');time.sleep(1);cap('dessous');A('shell','input','keyevent','4');time.sleep(2);cap('retour-clavier')
touche('Document');cap('document');A('shell','am','force-stop','app.ramure');time.sleep(1);A('shell','am','start','-W','-n','app.ramure/.Ecran');time.sleep(8);cap('relance')
A('shell','svc','wifi','enable');A('shell','svc','data','enable')
open('essai/journal.txt','w').write('\n'.join(J)+'\n\n'+A('shell','dumpsys','package','com.google.android.webview')[:1500]+'\n\n'+'\n'.join(q for q in A('logcat','-d').split('\n') if re.search('chromium|AndroidRuntime|app.ramure',q))[-9000:])
