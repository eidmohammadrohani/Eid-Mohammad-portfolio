import defaults from '../src/defaults.json';
const OWNER_EMAIL='eidmohammadrohani@gmail.com';
const key='portfolio/content.json';
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...extra}});
const admin=req=>(req.headers.get('oai-authenticated-user-email')||'').toLowerCase()===OWNER_EMAIL&&!!req.headers.get('oai-authenticated-user-id');
const object=value=>Boolean(value)&&typeof value==='object'&&!Array.isArray(value);
const validHttps=value=>{if(typeof value!=='string'||value.length>2000||/[\u0000-\u0020\u007f]/.test(value))return false;try{const url=new URL(value);return url.protocol==='https:'&&!!url.hostname&&!url.username&&!url.password;}catch{return false;}};
const validImage=value=>typeof value==='string'&&/^(\/eid-kharoti.jpg|\/media\/[a-f0-9-]+\.(jpg|png|webp))$/.test(value);
function validate(data){
 if(!object(data)||!object(data.profile)||!object(data.words?.en)||!object(data.words?.ps)||!Array.isArray(data.projects))throw Error('Missing portfolio fields.');
 if(JSON.stringify(data).length>250000)throw Error('Content is too large.');
 for(const [key,value] of Object.entries(data.profile)){
  if(Array.isArray(value)){if(value.length>40||value.some(item=>typeof item!=='string'||item.length>100))throw Error('Use up to 40 skills per group, with 100 characters per skill.');}
  else if(typeof value!=='string'||value.length>1000)throw Error('Invalid profile field: '+key+'.');
 }
 for(const key of ['frontend','backend','tools'])if(!Array.isArray(data.profile[key]))throw Error('Missing skills group: '+key+'.');
 if(!/^\+?\d{8,15}$/.test(data.profile.phone)||!/^\d{8,15}$/.test(data.profile.whatsapp))throw Error('Use international phone numbers.');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.profile.email))throw Error('Invalid email.');
 if(!validHttps(data.profile.github))throw Error('GitHub must be a valid HTTPS link.');
 if(!validImage(data.profile.photo))throw Error('Upload a valid portrait.');
 if(data.socials!==undefined){
  if(!Array.isArray(data.socials)||data.socials.length>16)throw Error('Use up to 16 social links.');
  const ids=new Set();
  for(const social of data.socials){
   if(!object(social)||typeof social.id!=='string'||!social.id||social.id.length>100||ids.has(social.id))throw Error('Social link IDs must be unique.');
   ids.add(social.id);
   if(!['github','linkedin','facebook','instagram','x','telegram','youtube','website'].includes(social.platform))throw Error('Choose a supported social platform.');
   if(typeof social.label!=='string'||social.label.length>100)throw Error('Social labels must contain up to 100 characters.');
   if(social.url!==''&&!validHttps(social.url))throw Error('Social links must be valid HTTPS addresses.');
  }
 }
 if(data.settings!==undefined){
  if(!object(data.settings)||!['en','ps'].includes(data.settings.defaultLanguage)||!['light','dark'].includes(data.settings.defaultTheme)||typeof data.settings.showAvailability!=='boolean')throw Error('Choose valid language, theme and availability settings.');
 }
 if(data.projects.length>30)throw Error('Maximum 30 projects.');
 const ids=new Set();
 for(const project of data.projects){
  if(!object(project)||typeof project.id!=='string'||!project.id||project.id.length>100||ids.has(project.id))throw Error('Project IDs must be unique.');
  ids.add(project.id);
  for(const key of ['name','category','type','color','icon','headline','desc','psDesc','detail','psDetail'])if(typeof project[key]!=='string'||project[key].length>6000)throw Error('Invalid project field: '+key+'.');
  if(!project.name.trim())throw Error('Each project needs a name.');
  if(!['web','management'].includes(project.category)||!['mint','lavender','sand'].includes(project.color))throw Error('Choose a valid project category and color.');
  for(const key of ['url','repo'])if(project[key]!==undefined&&project[key]!==''&&!validHttps(project[key]))throw Error('Project links must be valid HTTPS addresses.');
  if(project.image!==undefined&&project.image!==''&&!validImage(project.image))throw Error('Upload a valid project cover image.');
  if(project.status!==undefined&&!['concept','in-progress','completed'].includes(project.status))throw Error('Choose a valid project status.');
  for(const key of ['featured','visible'])if(project[key]!==undefined&&typeof project[key]!=='boolean')throw Error('Invalid project visibility setting.');
  if(project.psHeadline!==undefined&&(typeof project.psHeadline!=='string'||project.psHeadline.length>6000))throw Error('Invalid Pashto project headline.');
 }
 for(const language of ['en','ps'])for(const value of Object.values(data.words[language]))if(typeof value!=='string'||value.length>6000)throw Error('Text fields must contain up to 6000 characters.');
 return data;
}
export default {async fetch(req,env){try{
 const url=new URL(req.url);const path=url.pathname;
 if(path==='/api/session')return json({admin:admin(req),email:admin(req)?OWNER_EMAIL:null});
 if(path==='/api/content'&&req.method==='GET'){const obj=await env.BUCKET.get(key);return json(obj?await obj.json():defaults,200,{'etag':obj?.httpEtag||'"initial"'});}
 if(path==='/api/content'&&req.method==='PUT'){
 if(!admin(req))return json({error:'Admin sign-in required.'},401);
 if(req.headers.get('origin')!==url.origin)return json({error:'Invalid origin.'},403);
 if(Number(req.headers.get('content-length'))>300000)return json({error:'Content is too large.'},413);
 const data=validate(await req.json());const current=await env.BUCKET.get(key);const match=req.headers.get('if-match');
 if(!match||match!==(current?.httpEtag||'"initial"'))return json({error:'Content changed elsewhere. Reload before saving.'},409);
 data.revision=(current?(await current.json()).revision:0)+1;data.updatedAt=new Date().toISOString();
 const saved=await env.BUCKET.put(key,JSON.stringify(data),current?{onlyIf:{etagMatches:current.etag},httpMetadata:{contentType:'application/json'}}:{onlyIf:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/json'}});
 if(!saved)return json({error:'Content changed elsewhere. Reload before saving.'},409);
 return json(data,200,{etag:saved.httpEtag});
 }
 if(path==='/api/upload'&&req.method==='POST'){
 if(!admin(req))return json({error:'Admin sign-in required.'},401);if(req.headers.get('origin')!==url.origin)return json({error:'Invalid origin.'},403);
 const bytes=new Uint8Array(await req.arrayBuffer());if(bytes.length>3*1024*1024)return json({error:'Photo must be under 3 MB.'},413);
 let ext=bytes[0]===255&&bytes[1]===216&&bytes[2]===255?'jpg':bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71?'png':String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP'?'webp':null;
 if(!ext)return json({error:'Only JPG, PNG or WebP photos are supported.'},400);const id=crypto.randomUUID()+'.'+ext;await env.BUCKET.put('photos/'+id,bytes,{httpMetadata:{contentType:'image/'+(ext==='jpg'?'jpeg':ext)}});return json({url:'/media/'+id});
 }
 if(path.startsWith('/media/')){if(!/^\/media\/[a-f0-9-]+\.(jpg|png|webp)$/.test(path))return new Response('Not found',{status:404});const obj=await env.BUCKET.get('photos/'+path.slice(7));if(!obj)return new Response('Not found',{status:404});return new Response(obj.body,{headers:{'content-type':obj.httpMetadata?.contentType||'image/jpeg','cache-control':'public,max-age=31536000,immutable','x-content-type-options':'nosniff'}});}
 if(path.startsWith('/api/'))return json({error:'Not found.'},404);
 return env.ASSETS.fetch(req);
 }catch(e){return json({error:e.message==='Admin sign-in required.'?e.message:'Unable to process request. '+(e.message||'')},400);}}};
