// Fabrique Nuaji.dmg, à lancer sur un Mac : node mac.mjs. Une seule app pour les puces Apple et Intel.
// Sans compte développeur Apple, la signature est locale : macOS demande une autorisation à la première ouverture.
import fs from 'fs';import path from 'path';import {execFileSync as x} from 'child_process';import {packager} from '@electron/packager';
const E=/electronVersion:'([\d.]+)/.exec(fs.readFileSync('pack.mjs','utf8'))[1],v=JSON.parse(fs.readFileSync('app/package.json')).version,sh=(c,...a)=>x(c,a,{stdio:'inherit'});
// l'icône, à toutes les tailles
fs.rmSync('out/i.iconset',{recursive:true,force:true});fs.mkdirSync('out/i.iconset',{recursive:true});for(const n of[16,32,128,256,512])for(const k of[1,2])x('sips',['-z',n*k,n*k,'mac-icone.png','--out',`out/i.iconset/icon_${n}x${n}${k>1?'@2x':''}.png`].map(String));sh('iconutil','-c','icns','-o','out/nuaji.icns','out/i.iconset');
const[d]=await packager({dir:'app',out:'out',overwrite:true,platform:'darwin',arch:'universal',electronVersion:E,icon:'out/nuaji.icns',asar:true,name:'Nuaji',appBundleId:'app.ramure.mac',appVersion:v,buildVersion:v,appCategoryType:'public.app-category.productivity',appCopyright:'Nuaji',darwinDarkModeSupport:true,extendInfo:{CFBundleDevelopmentRegion:'fr',CFBundleLocalizations:['fr','en']}});
const A=path.join(d,'Nuaji.app');
// seules les langues utiles restent
for(const r of[A+'/Contents/Resources',A+'/Contents/Frameworks/Electron Framework.framework/Versions/A/Resources'])for(const f of fs.readdirSync(r))if(/\.lproj$/.test(f)&&!/^(fr|en)\.lproj$/.test(f))fs.rmSync(path.join(r,f),{recursive:true});
sh('codesign','--force','--deep','--sign','-',A);sh('codesign','--verify','--deep','--strict',A);
console.log('macOS minimum',x('plutil',['-extract','LSMinimumSystemVersion','raw',A+'/Contents/Info.plist']).toString().trim(),x('lipo',['-archs',A+'/Contents/MacOS/Nuaji']).toString().trim());
fs.rmSync('out/dmg',{recursive:true,force:true});fs.mkdirSync('out/dmg');sh('ditto',A,'out/dmg/Nuaji.app');fs.symlinkSync('/Applications','out/dmg/Applications');fs.rmSync('Nuaji.dmg',{force:true});
for(let i=0;;i++)try{sh('hdiutil','create','-volname','Nuaji','-srcfolder','out/dmg','-ov','-format','ULMO','Nuaji.dmg');break}catch(e){if(i>3)throw e;x('sleep',['5'])}
console.log('Nuaji.dmg',(fs.statSync('Nuaji.dmg').size/1e6).toFixed(1)+' Mo');
