import fs from 'fs';
import {packager} from '@electron/packager';
console.log(await packager({dir:'app',out:'out',overwrite:true,platform:'win32',arch:'x64',electronVersion:'45.8.2',...(fs.existsSync('dl')?{electronZipDir:'dl'}:{}),icon:'icon.ico',asar:true,name:'Ramure',appCopyright:'Ramure',win32metadata:{CompanyName:'Ramure',FileDescription:'Ramure',ProductName:'Ramure'}}));
// seules les langues utiles restent
for(const f of fs.readdirSync('out/Ramure-win32-x64/locales'))if(!/^(fr|en-US)\.pak$/.test(f))fs.rmSync('out/Ramure-win32-x64/locales/'+f);
