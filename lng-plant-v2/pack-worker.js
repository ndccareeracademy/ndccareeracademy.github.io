/* NDC LNG Plant 2.0 static package reader. Scope: this directory only. */
const SIZE=600000, ROOT=new URL(self.registration.scope), RELEASE='ndc-lng-v200-20261226';
const chunks=new Map();
let manifest;
self.addEventListener('install', event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event=>event.waitUntil(self.clients.claim()));
function getIndex(){
  if(!manifest){manifest=fetch(new URL('pack-index.json',ROOT),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Indeks tidak tersedia');return r.json()}).catch(e=>{manifest=null;throw e})}
  return manifest;
}
function loadChunk(i){
  if(!chunks.has(i)){
    const file='pack/part-'+String(i).padStart(3,'0')+'.b64';
    const p=fetch(new URL(file,ROOT)).then(async r=>{
      if(!r.ok)throw Error('Paket tidak tersedia: '+i);
      const s=atob((await r.text()).trim()), data=new Uint8Array(s.length);
      for(let j=0;j<s.length;j++)data[j]=s.charCodeAt(j);
      return data;
    }).catch(e=>{chunks.delete(i);throw e});
    chunks.set(i,p);
  }
  return chunks.get(i);
}
async function extract(entry){
  const [start,length,expected,method]=entry;
  const first=Math.floor(start/SIZE),last=Math.floor((start+Math.max(0,length-1))/SIZE);
  const data=new Uint8Array(length);
  const parts=await Promise.all(Array.from({length:last-first+1},(_,i)=>loadChunk(first+i)));
  let written=0;
  parts.forEach((part,i)=>{const offset=(first+i)*SIZE,lo=Math.max(0,start-offset),hi=Math.min(part.length,start+length-offset);if(hi>lo){data.set(part.subarray(lo,hi),written);written+=hi-lo;}});
  if(written!==length)throw Error('Paket tidak lengkap');
  let out;
  if(method===0)out=data;
  else if(method===8)out=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  else throw Error('Kompresi tidak didukung');
  if(out.length!==expected)throw Error('Ukuran aset tidak cocok');
  return out;
}
async function serve(req,relative){
  try{
    const idx=await getIndex();
    const path=(relative===''||relative==='tour.html')?'index.html':relative;
    const entry=idx[path];
    if(!entry)return fetch(req);
    // NDC-OD-02F: keep catalog navigation on the current host; preserve packed binary assets.
    const compatText=path==='index.html'||/^js\/.+\.m?js$/i.test(path);
    let total=entry[2];
    const headers=new Headers({'Content-Type':entry[4],'Accept-Ranges':'bytes','Cache-Control':'no-cache','X-NDC-Release':RELEASE});
    if(req.method==='HEAD'&&!compatText){headers.set('Content-Length',String(total));return new Response(null,{headers});}
    let data=await extract(entry);
    if(compatText){
      const source=new TextDecoder().decode(data);
      let corrected=source.replaceAll('https://ndccareeracademy.github.io/virtual-industrial-tour.html','/virtual-industrial-tour.html');
      // NDC-OD-02H: verified equivalent reference destinations only; preserve original simulation and binary data.
      const referenceCorrections=[["https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9211494","https://patents.google.com/patent/US9211494B2/en"],["https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7396388","https://patents.google.com/patent/US7396388B2/en"],["https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12181216","https://patents.justia.com/patent/12181216"],["https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11067226","https://patents.google.com/patent/US11067226B2/en"],["https://sigtto.org/media/3457/sigtto-2021-esd-systems.pdf","https://www.sigtto.org/publications/esd-systems/"]];
      for(const [oldURL,newURL] of referenceCorrections)corrected=corrected.replaceAll(oldURL,newURL);
      if(corrected!==source){data=new TextEncoder().encode(corrected);total=data.length;}
    }
    if(req.method==='HEAD'){headers.set('Content-Length',String(total));return new Response(null,{headers});}
    const range=req.headers.get('range');
    if(range){
      const m=/^bytes=(\d*)-(\d*)$/.exec(range);
      if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
      let start=m[1]?Number(m[1]):Math.max(0,total-Number(m[2]));
      let end=m[1]&&m[2]?Math.min(total-1,Number(m[2])):total-1;
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=total||end<start||start<0)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
      headers.set('Content-Range','bytes '+start+'-'+end+'/'+total);headers.set('Content-Length',String(end-start+1));
      return new Response(data.slice(start,end+1),{status:206,headers});
    }
    // NDC Visitor Analytics: add only a deferred tag to rendered tour HTML.
    // Preserve package bytes, binary assets, range handling and navigation behavior.
    if(req.mode==='navigate' && path==='index.html' && /text\/html/i.test(entry[4])){
      try{
        const html=new TextDecoder('utf-8',{fatal:true}).decode(data);
        if(!html.includes('/ndc-visitor-analytics.js')){
          const patched=html.replace(/<head(?:\s[^>]*)?>/i,m=>m+'<script defer src="/ndc-visitor-analytics.js?v=20261231"></script>');
          if(patched!==html){
            const encoded=new TextEncoder().encode(patched);
            headers.set('Content-Length',String(encoded.length));
            return new Response(encoded,{status:200,headers});
          }
        }
      }catch(_){/* analytics must never block a tour */}
    }
    headers.set('Content-Length',String(total));
    return new Response(data,{status:200,headers});
  }catch(e){
    const isDocument=req.mode==='navigate';
    const msg=isDocument?'<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NDC LNG Plant</title><body style="background:#10243a;color:#eaf5ff;font:18px system-ui;padding:24px"><h1>NDC LNG Plant</h1><p>Paket bahan pembelajaran belum berhasil dimuat. Pastikan koneksi internet aktif dan browser menggunakan versi terbaru, kemudian muat ulang halaman.</p><p><a style="color:#a5dcff" href="../virtual-industrial-tour.html">Kembali ke katalog</a></p></body></html>':'Aset NDC tidak dapat dimuat. Muat ulang halaman.';
    return new Response(msg,{status:503,headers:{'Content-Type':isDocument?'text/html; charset=utf-8':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
  }
}
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname)||!['GET','HEAD'].includes(req.method))return;
  let relative;
  try{relative=decodeURIComponent(u.pathname.slice(ROOT.pathname.length))}catch(e){return}
  if(relative.startsWith('pack/')||relative==='pack-index.json'||relative==='pack-worker.js')return;
  event.respondWith(serve(req,relative));
});
