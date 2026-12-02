import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const src=fs.readFileSync('server/worker.js','utf8').replace("import defaults from '../src/defaults.json';",'const defaults='+fs.readFileSync('src/defaults.json','utf8')+';');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).default;
const owner={'oai-authenticated-user-id':'owner-id','oai-authenticated-user-email':'eidmohammadrohani@gmail.com',origin:'https://portfolio.example'};
function env(){const map=new Map();let version=0;return {ASSETS:{fetch:()=>new Response('asset')},BUCKET:{async get(k){return map.get(k)||null},async put(k,data,opt){const old=map.get(k);if(opt.onlyIf?.etagMatches&&old?.etag!==opt.onlyIf.etagMatches)return null;if(opt.onlyIf?.etagDoesNotMatch==='*'&&old)return null;const etag=String(++version);const obj={etag,httpEtag:'"'+etag+'"',json:async()=>JSON.parse(data),body:data,httpMetadata:opt.httpMetadata};map.set(k,obj);return obj}}}}
const req=(method,path,headers={},body)=>new Request('https://portfolio.example'+path,{method,headers,...(body!==undefined?{body:typeof body==='string'?body:JSON.stringify(body)}:{})});
test('anonymous and other accounts cannot update content or upload',async()=>{for(const headers of [{},{...owner,'oai-authenticated-user-email':'other@example.com'}]){const r=await worker.fetch(req('PUT','/api/content',headers,{}),env());assert.equal(r.status,401);const upload=await worker.fetch(req('POST','/api/upload',headers,'x'),env());assert.equal(upload.status,401)}});
test('owner edits persist and stale updates are rejected',async()=>{const e=env();let r=await worker.fetch(req('GET','/api/content'),e);const data=await r.json();data.words.en.hero='Updated professional headline';r=await worker.fetch(req('PUT','/api/content',{...owner,'if-match':'"initial"'},data),e);assert.equal(r.status,200);assert.equal((await r.json()).revision,1);const saved=await(await worker.fetch(req('GET','/api/content'),e)).json();assert.equal(saved.words.en.hero,'Updated professional headline');assert.equal((await worker.fetch(req('PUT','/api/content',{...owner,'if-match':'"initial"'},data),e)).status,409)});
test('cross-origin writes and dangerous links are rejected',async()=>{const e=env();const data=JSON.parse(fs.readFileSync('src/defaults.json'));assert.equal((await worker.fetch(req('PUT','/api/content',{...owner,origin:'https://other.example','if-match':'"initial"'},data),e)).status,403);data.profile.github='javascript:alert(1)';assert.equal((await worker.fetch(req('PUT','/api/content',{...owner,'if-match':'"initial"'},data),e)).status,400)});
test('invalid upload bytes rejected',async()=>{assert.equal((await worker.fetch(req('POST','/api/upload',owner,'not an image'),env())).status,400)});

test('dynamic social, settings and project fields persist',async()=>{
 const e=env();const data=JSON.parse(fs.readFileSync('src/defaults.json'));
 data.socials=[{id:'github',platform:'github',label:'My GitHub',url:data.profile.github},{id:'linkedin',platform:'linkedin',label:'LinkedIn',url:''}];
 data.settings={defaultLanguage:'ps',defaultTheme:'light',showAvailability:false};
 Object.assign(data.projects[0],{repo:'https://github.com/example/project',image:'/media/12345678-abcd-4000-8000-123456789012.webp',status:'completed',featured:true,visible:false,psHeadline:'زما پروژه'});
 const r=await worker.fetch(req('PUT','/api/content',{...owner,'if-match':'"initial"'},data),e);assert.equal(r.status,200);
 const saved=await(await worker.fetch(req('GET','/api/content'),e)).json();assert.deepEqual(saved.socials,data.socials);assert.deepEqual(saved.settings,data.settings);assert.equal(saved.projects[0].visible,false);assert.equal(saved.projects[0].repo,data.projects[0].repo);
});

test('malformed dynamic fields and executable links are rejected',async()=>{
 const invalid=[
  data=>{data.socials=[{id:'x',platform:'x',label:'X',url:'javascript:alert(1)'}]},
  data=>{data.socials=[{id:'x',platform:'x',label:'X',url:'https://'}]},
  data=>{data.socials=[{id:'x',platform:'unsupported',label:'X',url:'https://example.com'}]},
  data=>{data.socials=[{id:'x',platform:'x',label:'X',url:''},{id:'x',platform:'x',label:'X',url:''}]},
  data=>{data.settings={defaultLanguage:'xx',defaultTheme:'light',showAvailability:true}},
  data=>{data.projects[0].repo='data:text/html,hello'},
  data=>{data.projects[0].image='https://untrusted.example/image.png'},
  data=>{data.projects[0].visible='false'},
  data=>{data.projects[0].status='unknown'}
 ];
 for(const change of invalid){const data=JSON.parse(fs.readFileSync('src/defaults.json'));change(data);const r=await worker.fetch(req('PUT','/api/content',{...owner,'if-match':'"initial"'},data),env());assert.equal(r.status,400,JSON.stringify(data.socials||data.projects[0]));}
});
