import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildModelScopePayload,
  describeModelScopeError,
  generateWithModelScope,
  normalizeModelScopeBase,
} from '../src/services/modelscope'
import { handleProxy } from '../functions/api/proxy'
import { DEFAULT_API_CONFIG, mergeStoredConfig, shouldEnableProxyByDefault } from '../src/store/studioConfig'

test('modelscope base url normalization strips /v1 and trailing slash', () => {
  assert.equal(normalizeModelScopeBase('https://api-inference.modelscope.cn/v1'), 'https://api-inference.modelscope.cn')
  assert.equal(normalizeModelScopeBase('https://api-inference.modelscope.cn/'), 'https://api-inference.modelscope.cn')
  assert.equal(normalizeModelScopeBase(''), 'https://api-inference.modelscope.cn')
})

test('payload includes single image_url and optional params only when set', () => {
  assert.deepEqual(
    buildModelScopePayload({ model: 'Qwen/Qwen-Image-2.1', prompt: 'p', imageUrl: 'https://x/y.png', negativePrompt: 'blurry', size: '1024x1536' }),
    { model: 'Qwen/Qwen-Image-2.1', prompt: 'p', image_url: 'https://x/y.png', negative_prompt: 'blurry', size: '1024x1536' },
  )
  assert.deepEqual(buildModelScopePayload({ model: 'm', prompt: 'p' }), { model: 'm', prompt: 'p' })
})

test('error mapping names quota, moderation and auth failures', () => {
  assert.match(describeModelScopeError(400, { message: '魔粒余额不足' }), /魔粒额度不足/)
  assert.match(describeModelScopeError(400, { errors: { message: '内容审核未通过' } }), /审查拦截/)
  assert.match(describeModelScopeError(401, {}), /鉴权失败/)
  assert.equal(describeModelScopeError(500, { message: 'boom' }), 'boom')
})

test('async submit then poll until SUCCEED returns output image', async () => {
  const calls: { url: string; headers: any }[] = []
  let polls = 0
  const fetchImpl = async (url: string, init: RequestInit) => {
    calls.push({ url, headers: init.headers })
    if (url.endsWith('/v1/images/generations')) {
      return Response.json({ task_id: 't-1' })
    }
    polls++
    return Response.json(polls < 2 ? { task_status: 'RUNNING' } : { task_status: 'SUCCEED', output_images: ['https://img/out.png'] })
  }
  const url = await generateWithModelScope({
    baseUrl: 'https://api-inference.modelscope.cn/v1',
    apiKey: 'ms-test',
    model: 'Qwen/Qwen-Image-2.1',
    prompt: 'p',
    imageUrl: 'https://x/y.png',
    fetchImpl,
    pollIntervalMs: 1,
  })
  assert.equal(url, 'https://img/out.png')
  assert.equal(calls[0].url, 'https://api-inference.modelscope.cn/v1/images/generations')
  assert.equal(calls[0].headers['X-ModelScope-Async-Mode'], 'true')
  assert.equal(calls[0].headers.Authorization, 'Bearer ms-test')
  assert.equal(calls[1].headers['X-ModelScope-Task-Type'], 'image_generation')
})

test('FAILED task surfaces moderation error', async () => {
  const fetchImpl = async (url: string) =>
    url.endsWith('/v1/images/generations')
      ? Response.json({ task_id: 't-2' })
      : Response.json({ task_status: 'FAILED', errors: { message: '敏感内容拦截' } })
  await assert.rejects(
    generateWithModelScope({ baseUrl: '', apiKey: 'ms-test', model: 'm', prompt: 'p', fetchImpl, pollIntervalMs: 1 }),
    /审查拦截/,
  )
})

test('proxy allows modelscope origin and forwards async headers', async () => {
  const originalFetch = globalThis.fetch
  let seen: Headers | undefined
  globalThis.fetch = (async (_url: any, init: any) => {
    seen = new Headers(init.headers)
    return Response.json({ task_id: 't' })
  }) as typeof fetch
  try {
    const res = await handleProxy({
      request: new Request('http://local/api/proxy', {
        method: 'POST',
        headers: {
          'x-target-url': 'https://api-inference.modelscope.cn/v1/images/generations',
          'Content-Type': 'application/json',
          Authorization: 'Bearer ms-test',
          'X-ModelScope-Async-Mode': 'true',
        },
        body: '{}',
      }),
    })
    assert.equal(res.status, 200)
    assert.equal(seen?.get('x-modelscope-async-mode'), 'true')
    const blocked = await handleProxy({
      request: new Request('http://local/api/proxy', {
        method: 'POST',
        headers: { 'x-target-url': 'https://api-inference.modelscope.cn.attacker.test/v1/images/generations' },
        body: '{}',
      }),
    })
    assert.equal(blocked.status, 403)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('config defaults: modelscope provider present, proxy on by default, stored merge keeps token', () => {
  assert.equal(DEFAULT_API_CONFIG.providers.modelscope.model, 'Qwen/Qwen-Image-2.1')
  assert.equal(DEFAULT_API_CONFIG.providers.modelscope.apiKey, '')
  assert.equal(shouldEnableProxyByDefault('modelscope'), true)
  const merged = mergeStoredConfig({
    activeProvider: 'modelscope',
    providers: { modelscope: { baseUrl: 'https://api-inference.modelscope.cn', apiKey: 'ms-user', model: 'custom', customModel: 'X/Y' } },
    modelscopeParams: { size: '768x1024' },
  })
  assert.equal(merged.providers.modelscope.apiKey, 'ms-user')
  assert.equal(merged.providers.modelscope.customModel, 'X/Y')
  assert.equal(merged.modelscopeParams.size, '768x1024')
  // 旧存量配置没有 modelscope 时补默认
  const legacy = mergeStoredConfig({ activeProvider: 'comfyui', providers: {} })
  assert.equal(legacy.providers.modelscope.model, 'Qwen/Qwen-Image-2.1')
})
