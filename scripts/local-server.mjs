import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createHmac, scryptSync, timingSafeEqual, createHash, randomBytes} from 'node:crypto';

const projectDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = (res, status, data, headers = {}) => {
  res.writeHead(status, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers});
  res.end(JSON.stringify(data));
};

export function createLocalServer({rootDirectory = projectDirectory, sourceDirectory = projectDirectory} = {}) {
  const envFile = path.join(rootDirectory, '.env');
  const dataDirectory = path.join(rootDirectory, '.data');
  const failed = new Map();
  fs.mkdirSync(dataDirectory, {recursive: true});

  function readConfig() {
    const config = {};
    if (fs.existsSync(envFile)) {
      for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
        const index = line.indexOf('=');
        if (index > 0) config[line.slice(0, index).trim()] = line.slice(index + 1).trim();
      }
    }
    return config;
  }
  const configured = config => Boolean(config.LOCAL_PASSWORD_HASH && config.LOCAL_SESSION_SECRET);
  const sign = (value, secret) => createHmac('sha256', secret).update(value).digest('hex');
  function signedIn(cookie = '', config) {
    if (!configured(config)) return false;
    const value = cookie.match(/(?:^|;\s*)eid_admin=([^;]+)/)?.[1];
    if (!value) return false;
    const [expiry, signature, extra] = value.split('.');
    if (extra || !/^\d+$/.test(expiry) || Number(expiry) < Date.now() || !/^[a-f0-9]{64}$/.test(signature || '')) return false;
    return timingSafeEqual(Buffer.from(signature), Buffer.from(sign(expiry, config.LOCAL_SESSION_SECRET)));
  }
  function sessionCookie(config) {
    const expiry = String(Date.now() + 8 * 60 * 60 * 1000);
    return `eid_admin=${expiry}.${sign(expiry, config.LOCAL_SESSION_SECRET)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`;
  }
  function isLoopbackRequest(req, origin) {
    const hostname = new URL(origin).hostname;
    return ['localhost', '127.0.0.1', '[::1]'].includes(hostname.toLowerCase()) &&
      ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  }
  function passwordMatches(password, config) {
    if (!configured(config) || typeof password !== 'string' || password.length > 200) return false;
    const [salt, hash] = config.LOCAL_PASSWORD_HASH.split(':');
    if (!/^[a-f0-9]{32}$/.test(salt || '') || !/^[a-f0-9]{128}$/.test(hash || '')) return false;
    return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, 'hex'));
  }

  const bucket = {
    async get(key) {
      const file = path.join(dataDirectory, key);
      if (!fs.existsSync(file)) return null;
      const bytes = fs.readFileSync(file);
      const etag = createHash('sha256').update(bytes).digest('hex');
      return {etag, httpEtag: `"${etag}"`, body: bytes,
        httpMetadata: {contentType: key.endsWith('.png') ? 'image/png' : key.endsWith('.webp') ? 'image/webp' : 'image/jpeg'},
        json: async () => JSON.parse(bytes.toString())};
    },
    async put(key, data, options = {}) {
      const file = path.join(dataDirectory, key);
      // Check and write without an await so concurrent local saves cannot both win.
      const previous = fs.existsSync(file) ? {etag: createHash('sha256').update(fs.readFileSync(file)).digest('hex')} : null;
      if (options.onlyIf?.etagMatches && previous?.etag !== options.onlyIf.etagMatches) return null;
      if (options.onlyIf?.etagDoesNotMatch === '*' && previous) return null;
      fs.mkdirSync(path.dirname(file), {recursive: true});
      fs.writeFileSync(file + '.tmp', data);
      fs.renameSync(file + '.tmp', file);
      return this.get(key);
    }
  };
  const source = fs.readFileSync(path.join(sourceDirectory, 'server/worker.js'), 'utf8')
    .replace("import defaults from '../src/defaults.json';", 'const defaults=' + fs.readFileSync(path.join(sourceDirectory, 'src/defaults.json'), 'utf8') + ';');
  const workerPromise = import('data:text/javascript;base64,' + Buffer.from(source).toString('base64')).then(module => module.default);
  const assets = {async fetch(req) {
    let pathname = new URL(req.url).pathname;
    const base = path.join(sourceDirectory, 'dist/client');
    if (['/', '/admin', '/admin/'].includes(pathname)) pathname = '/index.html';
    const file = path.resolve(base, '.' + pathname);
    if (!file.startsWith(base + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      return new Response('Run npm run build before npm start.', {status: 404});
    }
    const type = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff': 'font/woff', '.woff2': 'font/woff2'}[path.extname(file)] || 'application/octet-stream';
    return new Response(fs.readFileSync(file), {headers: {'content-type': type, 'x-content-type-options': 'nosniff'}});
  }};

  return http.createServer(async (req, res) => {
    try {
      const origin = 'http://' + req.headers.host;
      const pathname = new URL(req.url, origin).pathname;
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        // Only this adapter can supply the hosted worker's trusted identity headers.
        if (value && !key.startsWith('oai-')) headers.set(key, Array.isArray(value) ? value.join(',') : value);
      }
      let size = 0;
      const chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 3 * 1024 * 1024 + 1000) return json(res, 413, {error: 'Upload must be under 3 MB.'});
        chunks.push(chunk);
      }
      const body = Buffer.concat(chunks);
      let config = readConfig();

      if (pathname === '/api/setup' && req.method === 'POST') {
        if (req.headers.origin !== origin || !isLoopbackRequest(req, origin)) {
          return json(res, 403, {error: 'Create your admin account from localhost on this computer.'});
        }
        if (fs.existsSync(envFile)) return json(res, 409, {error: 'Admin is already configured. Sign in with your password.'});
        let input;
        try { input = JSON.parse(body.toString()); } catch { return json(res, 400, {error: 'Enter a password and confirmation.'}); }
        if (!input || typeof input !== 'object' || Array.isArray(input) || typeof input.password !== 'string' || input.password.length < 12 || input.password.length > 200 || input.password !== input.confirmation) {
          return json(res, 400, {error: 'Passwords must match and contain 12 to 200 characters.'});
        }
        const salt = randomBytes(16).toString('hex');
        config = {LOCAL_PASSWORD_HASH: `${salt}:${scryptSync(input.password, salt, 64).toString('hex')}`, LOCAL_SESSION_SECRET: randomBytes(32).toString('hex')};
        try {
          fs.writeFileSync(envFile, `LOCAL_PASSWORD_HASH=${config.LOCAL_PASSWORD_HASH}\nLOCAL_SESSION_SECRET=${config.LOCAL_SESSION_SECRET}\n`, {mode: 0o600, flag: 'wx'});
        } catch (error) {
          if (error.code === 'EEXIST') return json(res, 409, {error: 'Admin is already configured. Sign in with your password.'});
          throw error;
        }
        return json(res, 201, {ok: true}, {'set-cookie': sessionCookie(config)});
      }
      if (pathname === '/api/login' && req.method === 'POST') {
        if (req.headers.origin !== origin) return json(res, 403, {error: 'Invalid origin.'});
        const ip = req.socket.remoteAddress;
        const recent = (failed.get(ip) || []).filter(time => Date.now() - time < 600000);
        failed.set(ip, recent);
        if (recent.length >= 8) return json(res, 429, {error: 'Too many attempts. Try again in 10 minutes.'});
        let password;
        try { password = JSON.parse(body.toString()).password; } catch { password = ''; }
        if (!passwordMatches(password, config)) {
          recent.push(Date.now());
          return json(res, 401, {error: configured(config) ? 'Incorrect password.' : 'Create your admin password first.'});
        }
        failed.delete(ip);
        return json(res, 200, {ok: true}, {'set-cookie': sessionCookie(config)});
      }
      if (pathname === '/api/logout' && req.method === 'POST') {
        if (req.headers.origin !== origin) return json(res, 403, {error: 'Invalid origin.'});
        return json(res, 200, {ok: true}, {'set-cookie': 'eid_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});
      }
      const auth = signedIn(req.headers.cookie, config);
      if (auth) {
        headers.set('oai-authenticated-user-id', 'local-owner');
        headers.set('oai-authenticated-user-email', 'eidmohammadrohani@gmail.com');
      }
      if (pathname === '/api/session') return json(res, 200, {admin: auth, local: true, configured: configured(config)});
      const worker = await workerPromise;
      const response = await worker.fetch(new Request(origin + req.url, {method: req.method, headers, ...(!['GET', 'HEAD'].includes(req.method) ? {body} : {})}), {BUCKET: bucket, ASSETS: assets});
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      console.error('Local request failed:', error.message);
      if (!res.headersSent) json(res, 500, {error: 'Local server error. Please try again.'});
      else res.end();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const server = createLocalServer();
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? 'Port 3001 is already in use. Stop the other portfolio server and run npm run dev again.' : error.message);
    process.exitCode = 1;
  });
  server.listen(3001, '127.0.0.1', () => console.log('Local data server: http://127.0.0.1:3001'));
}
