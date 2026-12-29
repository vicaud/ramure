// Fabrique Ramure pour Linux : node linux.mjs. Sortent Ramure.AppImage (toutes distributions) et Ramure.deb (Debian, Ubuntu, Mint).
// Il faut mksquashfs, dpkg-deb et dl/runtime-x86_64 (AppImage/type2-runtime).
import fs from 'fs';import path from 'path';import {execFileSync as x} from 'child_process';import {packager} from '@electron/packager';
const v=JSON.parse(fs.readFileSync('app/package.json')).version,E=/electronVersion:'([\d.]+)/.exec(fs.readFileSync('pack.mjs','utf8'))[1],zip=`dl/electron-v${E}-linux-x64.zip`;
await packager({dir:'app',out:'out',overwrite:true,platform:'linux',arch:'x64',electronVersion:E,...(fs.existsSync(zip)?{electronZipDir:'dl'}:{}),asar:true,name:'Ramure',executableName:'ramure'});
const P='out/Ramure-linux-x64';for(const f of fs.readdirSync(P+'/locales'))if(!/^(fr|en-US)\.pak$/.test(f))fs.rmSync(`${P}/locales/${f}`);
const bureau=exe=>`[Desktop Entry]\nType=Application\nName=Ramure\nComment=Mind maps and documents\nComment[fr]=Cartes mentales et documents\nExec=${exe}\nIcon=ramure\nTerminal=false\nCategories=Office;\nStartupWMClass=ramure\n`;
const neuf=d=>{fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});return d},put=(f,t,m=0o644)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,t);fs.chmodSync(f,m)};
// ---------- AppImage ----------
const A=neuf('out/AppDir');x('cp',['-a',P+'/.',A]);put(A+'/ramure.desktop',bureau('ramure'));fs.copyFileSync('telephone/icone-512.png',A+'/ramure.png');fs.symlinkSync('ramure.png',A+'/.DirIcon');
// certaines distributions interdisent le bac à sable de Chromium hors d'un paquet installé : on ne s'en passe que là
put(A+'/AppRun',`#!/bin/sh\nICI="$(dirname "$(readlink -f "$0")")"\nif unshare -Ur true 2>/dev/null; then exec "$ICI/ramure" "$@"; else exec "$ICI/ramure" --no-sandbox "$@"; fi\n`,0o755);
fs.rmSync('out/r.sfs',{force:true});x('mksquashfs',[A,'out/r.sfs','-root-owned','-noappend','-comp','zstd','-Xcompression-level','19','-quiet','-no-progress'],{stdio:'inherit'});
fs.writeFileSync('Ramure.AppImage',Buffer.concat([fs.readFileSync('dl/runtime-x86_64'),fs.readFileSync('out/r.sfs')]));fs.chmodSync('Ramure.AppImage',0o755);
// ---------- deb ----------
const D=neuf('out/deb');fs.mkdirSync(D+'/opt',{recursive:true});x('cp',['-a',P,D+'/opt/Ramure']);fs.chmodSync(D+'/opt/Ramure/chrome-sandbox',0o4755);
put(D+'/usr/share/applications/ramure.desktop',bureau('/usr/bin/ramure'));put(D+'/usr/share/icons/hicolor/512x512/apps/ramure.png',fs.readFileSync('telephone/icone-512.png'));fs.mkdirSync(D+'/usr/bin');fs.symlinkSync('/opt/Ramure/ramure',D+'/usr/bin/ramure');
put(D+'/etc/apparmor.d/ramure','abi <abi/4.0>,\ninclude <tunables/global>\nprofile ramure /opt/Ramure/ramure flags=(unconfined) {\n  userns,\n  include if exists <local/ramure>\n}\n');
const Mo=Math.round(+x('du',['-sk',D]).toString().split('\t')[0]);
put(D+'/DEBIAN/control',`Package: ramure\nVersion: ${v}\nArchitecture: amd64\nMaintainer: vicaud <338663798+vicaud@users.noreply.github.com>\nInstalled-Size: ${Mo}\nSection: editors\nPriority: optional\nDepends: libgtk-3-0t64 | libgtk-3-0, libnss3, libxss1, libxtst6, libatspi2.0-0t64 | libatspi2.0-0, libasound2t64 | libasound2, libgbm1, libsecret-1-0, xdg-utils\nHomepage: https://github.com/vicaud/ramure\nDescription: Mind maps and documents\n Each map is also a document. Everything stays on your computer.\n`);
put(D+'/DEBIAN/conffiles','/etc/apparmor.d/ramure\n');put(D+'/DEBIAN/postinst','#!/bin/sh\n[ -f /sys/kernel/security/apparmor/profiles ] && [ -f /etc/apparmor.d/abi/4.0 ] && apparmor_parser -r /etc/apparmor.d/ramure 2>/dev/null\nupdate-desktop-database -q 2>/dev/null\nexit 0\n',0o755);
x('dpkg-deb',['--root-owner-group','-Zxz','-b',D,'Ramure.deb'],{stdio:'inherit'});
for(const f of['Ramure.AppImage','Ramure.deb'])console.log(f,(fs.statSync(f).size/1e6).toFixed(1)+' Mo');
