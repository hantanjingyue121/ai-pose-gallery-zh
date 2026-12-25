import { handleProxy, type ProxyEnv } from './functions/api/proxy'

export interface Env extends ProxyEnv {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>
  }
}

async function appFetch(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)

  // Handle /api/proxy CORS forwarding for DashScope (Qwen) & Volcengine Ark (Doubao)
  if (url.pathname === '/api/proxy') {
    if (request.method === 'POST' || request.method === 'GET') {
      return handleProxy({ request, env })
    }
    return new Response(JSON.stringify({ error: { message: 'Method Not Allowed' } }), {
      status: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    })
  }

  // Fallback to static assets binding
  return env.ASSETS.fetch(request)
}


// ---- 整站访问密码门（fyrz_auth，与星空同一密码；哈希复用）----
// 改密码：把新密码做 SHA-256 后替换 PASS_HASH 重新部署（旧 cookie 自动失效）。
const PASS_HASH = "aeddfb2f34171e5190640cfd99b13260f3b4b318c2fabb48b2a130b447b45ea0";
const COOKIE_NAME = "fyrz_auth";
const COOKIE_DOMAIN = ".fanyurizi.com";
const REMEMBER_MAX_AGE = 15552000; // 180 天

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function authToken() {
  return sha256Hex(PASS_HASH + ":fyrz-auth-v1");
}

function safeNext(next: unknown): string {
  if (typeof next !== "string") return "/";
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/";
  if (next.startsWith("/__auth") || next.startsWith("/__logout")) return "/";
  return next;
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function loginPage(next: string, error: boolean, status?: number): Response {
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>姿势工作台</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100svh; display: flex; align-items: center; justify-content: center;
    padding: 24px 16px; color: #e8ecf8;
    font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
    background:
      radial-gradient(1px 1px at 12% 22%, #fff 50%, transparent 51%),
      radial-gradient(1.5px 1.5px at 78% 14%, #cfe0ff 50%, transparent 51%),
      radial-gradient(1px 1px at 34% 68%, #fff 50%, transparent 51%),
      radial-gradient(1px 1px at 88% 56%, #ffe9c4 50%, transparent 51%),
      radial-gradient(1.5px 1.5px at 58% 84%, #fff 50%, transparent 51%),
      radial-gradient(1px 1px at 22% 88%, #cfe0ff 50%, transparent 51%),
      radial-gradient(1px 1px at 66% 36%, #fff 50%, transparent 51%),
      radial-gradient(1px 1px at 44% 10%, #ffe9c4 50%, transparent 51%),
      radial-gradient(ellipse 90% 60% at 50% 115%, rgba(64,72,160,.45), transparent 60%),
      linear-gradient(180deg, #05070f 0%, #0a0e24 55%, #101736 100%);
  }
  .card { width: 100%; max-width: 360px; text-align: center; }
  .star { font-size: 30px; color: #ffd98a; text-shadow: 0 0 18px rgba(255,217,138,.8); }
  h1 { margin: 14px 0 8px; font-size: 26px; letter-spacing: .14em; font-weight: 600; }
  p.sub { color: #9aa6c8; font-size: 14px; letter-spacing: .06em; margin-bottom: 28px; }
  form { display: flex; flex-direction: column; gap: 14px; }
  input[type="password"] {
    width: 100%; padding: 13px 16px; font-size: 16px; color: #e8ecf8;
    background: rgba(255,255,255,.06); border: 1px solid rgba(170,185,235,.35);
    border-radius: 12px; outline: none; text-align: center; letter-spacing: .08em;
  }
  input[type="password"]:focus { border-color: #ffd98a; box-shadow: 0 0 0 3px rgba(255,217,138,.18); }
  button {
    width: 100%; padding: 13px 16px; font-size: 16px; letter-spacing: .3em; cursor: pointer;
    color: #1a1405; background: linear-gradient(180deg, #ffe3a3, #f5c86e);
    border: none; border-radius: 12px; font-weight: 600;
  }
  button:hover { filter: brightness(1.06); }
  label.remember {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    color: #9aa6c8; font-size: 14px; cursor: pointer; user-select: none;
  }
  label.remember input { width: 16px; height: 16px; accent-color: #f5c86e; }
  .err { color: #ff9d9d; font-size: 14px; min-height: 20px; }
</style>
</head>
<body>
  <main class="card">
    <div class="star">✦</div>
    <h1>姿势工作台</h1>
    <p class="sub">未对外开放，请输入访问密码</p>
    <form method="post" action="/__auth">
      <input type="text" name="username" autocomplete="username" value="fyrz-visitor" hidden>
      <input type="hidden" name="next" value="${escapeAttr(next)}">
      <input type="password" name="password" autocomplete="current-password" placeholder="访问密码" autofocus required>
      <label class="remember"><input type="checkbox" name="remember" value="1" checked>记住我，下次免输入</label>
      <div class="err">${error ? "密码不对，再试一次" : ""}</div>
      <button type="submit">进 入</button>
    </form>
  </main>
</body>
</html>`;
  return new Response(html, {
    status: status ?? (error ? 401 : 200),
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

function parseCookies(request: Request): Record<string, string> {
  const out: Record<string, string> = {};
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}


async function gateFetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname === "/__logout") {
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/",
        "Set-Cookie": `${COOKIE_NAME}=; Domain=${COOKIE_DOMAIN}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (url.pathname === "/__auth") {
    if (request.method !== "POST") {
      return Response.redirect(new URL("/", url).toString(), 303);
    }
    const form = await request.formData();
    const password = String(form.get("password") || "");
    const remember = form.get("remember") === "1";
    const next = safeNext(String(form.get("next") || "/"));
    const hash = await sha256Hex(password);
    if (hash !== PASS_HASH) {
      await new Promise((r) => setTimeout(r, 800));
      return loginPage(next, true);
    }
    const token = await authToken();
    const cookie =
      `${COOKIE_NAME}=${token}; Domain=${COOKIE_DOMAIN}; Path=/; HttpOnly; Secure; SameSite=Lax` +
      (remember ? `; Max-Age=${REMEMBER_MAX_AGE}` : "");
    return new Response(null, {
      status: 303,
      headers: { Location: next, "Set-Cookie": cookie, "Cache-Control": "no-store" },
    });
  }

  const cookies = parseCookies(request);
  if (cookies[COOKIE_NAME] && cookies[COOKIE_NAME] === (await authToken())) {
    return appFetch(request, env);
  }

  const next = safeNext(url.pathname + url.search);
  const isApiOrWrite =
    url.pathname.startsWith("/api/") || (request.method !== "GET" && request.method !== "HEAD");
  return loginPage(next, false, isApiOrWrite ? 401 : 200);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return gateFetch(request, env, ctx)
  },
}
