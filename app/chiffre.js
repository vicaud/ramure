// Chiffrement du compte, côté PC. L'iPhone a sa propre version, dans telephone/web.js : le format est le même.
const C=require('crypto'),zlib=require('zlib');
const memo={};
function creds(code){if(!memo[code]){const k=C.scryptSync(code,'ramure-compte-v1',80,{N:32768,r:8,p:1,maxmem:67108864});memo[code]={id:k.subarray(0,16).toString('hex'),token:k.subarray(16,48).toString('hex'),key:k.subarray(48)}}return memo[code]}
function seal(k,id,o){const iv=C.randomBytes(12),c=C.createCipheriv('aes-256-gcm',k.key,iv);c.setAAD(Buffer.from(id));const d=Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(o))),c.final()]);return Buffer.concat([iv,c.getAuthTag(),d]).toString('base64')}
function unseal(k,id,t){const b=Buffer.from(t,'base64'),d=C.createDecipheriv('aes-256-gcm',k.key,b.subarray(0,12));d.setAAD(Buffer.from(id));d.setAuthTag(b.subarray(12,28));return JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(b.subarray(28)),d.final()]),{maxOutputLength:50e6}))}
const empreinte=o=>C.createHash('sha256').update(JSON.stringify([o.r,o.s])).digest('hex');
module.exports={creds,seal,unseal,empreinte,hasard:n=>C.randomInt(n)};
