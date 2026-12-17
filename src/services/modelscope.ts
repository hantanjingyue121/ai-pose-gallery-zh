// ModelScope 魔搭 API-Inference 生图通道
// 接口形态以官方 modelscope-mcp-server（src/modelscope_mcp_server/tools/aigc.py）为准：
//   POST {base}/v1/images/generations，头 X-ModelScope-Async-Mode: true，
//     body { model, prompt, image_url? }（image_url 单图，图生图；不传为文生图）
//   GET  {base}/v1/tasks/{task_id}，头 X-ModelScope-Task-Type: image_generation，
//     task_status: SUCCEED（output_images[0]）/ FAILED（errors.message）/ 其余继续轮询
// size / negative_prompt 为魔搭 AIGC 通用可选参数，设置了才传。

export const MODELSCOPE_DEFAULT_BASE_URL = 'https://api-inference.modelscope.cn'
export const MODELSCOPE_MODEL = 'Qwen/Qwen-Image-2.1'
export const MODELSCOPE_MODELS = [
  { value: MODELSCOPE_MODEL, label: MODELSCOPE_MODEL },
  { value: 'custom', label: '自定义模型 ID' },
]

export type ModelScopeFetch = (url: string, init: RequestInit) => Promise<Response>

export function normalizeModelScopeBase(baseUrl: string): string {
  const base = (baseUrl.trim() || MODELSCOPE_DEFAULT_BASE_URL).replace(/\/+$/, '')
  return base.replace(/\/v1$/, '')
}

export function buildModelScopePayload(params: {
  model: string
  prompt: string
  imageUrl?: string
  negativePrompt?: string
  size?: string
}): Record<string, string> {
  const payload: Record<string, string> = { model: params.model, prompt: params.prompt }
  if (params.imageUrl) payload.image_url = params.imageUrl
  if (params.negativePrompt?.trim()) payload.negative_prompt = params.negativePrompt.trim()
  if (params.size) payload.size = params.size
  return payload
}

/** 把上游错误翻成用户能懂的话：额度/审查/鉴权单独点名，其余保留原文 */
export function describeModelScopeError(status: number, json: any): string {
  const raw =
    json?.errors?.message || json?.error?.message || json?.message || json?.code || ''
  const text = String(raw)
  if (/魔粒|额度|余额|insufficient|quota|balance/i.test(text)) {
    return `魔粒额度不足：${text}（每天登录魔搭可领短期魔粒）`
  }
  if (/审核|审查|敏感|违规|content|moderation|safety|policy/i.test(text)) {
    return `被平台审查拦截：${text}（魔搭是官方原版模型，有内容审查，露骨提示词会被拦）`
  }
  if (status === 401 || status === 403 || /token|unauthor|鉴权|实名/i.test(text)) {
    return `鉴权失败（HTTP ${status}）：${text || '请检查 Token 是否正确、魔搭账号是否已绑定实名阿里云账号'}`
  }
  return text || `请求失败 (HTTP ${status})`
}

export async function generateWithModelScope(params: {
  baseUrl: string
  apiKey: string
  model: string
  prompt: string
  imageUrl?: string
  negativePrompt?: string
  size?: string
  fetchImpl: ModelScopeFetch
  onProgress?: (message: string) => void
  signal?: AbortSignal
  pollIntervalMs?: number
  timeoutMs?: number
}): Promise<string> {
  const base = normalizeModelScopeBase(params.baseUrl)
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${params.apiKey}`,
  }
  const submitRes = await params.fetchImpl(`${base}/v1/images/generations`, {
    method: 'POST',
    headers: { ...headers, 'X-ModelScope-Async-Mode': 'true' },
    body: JSON.stringify(buildModelScopePayload(params)),
    signal: params.signal,
  })
  const submitJson: any = await submitRes.json().catch(() => null)
  if (!submitRes.ok) {
    throw new Error(`[ModelScope] ${describeModelScopeError(submitRes.status, submitJson)}`)
  }
  const taskId = submitJson?.task_id
  if (!taskId) {
    // 个别模型可能同步返回图片
    const direct = submitJson?.output_images?.[0] || submitJson?.data?.[0]?.url
    if (direct) return direct
    throw new Error(`[ModelScope] 提交成功但未返回 task_id：${JSON.stringify(submitJson).slice(0, 200)}`)
  }

  const pollIntervalMs = params.pollIntervalMs ?? 3000
  const deadline = Date.now() + (params.timeoutMs ?? 300_000)
  for (;;) {
    if (params.signal?.aborted) throw new Error('已取消等待（任务可能仍在魔搭后台运行，会照常扣魔粒）')
    if (Date.now() > deadline) {
      throw new Error(`[ModelScope] 等待超时（任务 ${taskId} 可能仍在后台运行，会照常扣魔粒；稍后可在魔搭查看）`)
    }
    await new Promise((r) => setTimeout(r, pollIntervalMs))
    const res = await params.fetchImpl(`${base}/v1/tasks/${encodeURIComponent(taskId)}`, {
      method: 'GET',
      headers: { ...headers, 'X-ModelScope-Task-Type': 'image_generation' },
      signal: params.signal,
    })
    const json: any = await res.json().catch(() => null)
    if (!res.ok) {
      throw new Error(`[ModelScope] 查询任务失败：${describeModelScopeError(res.status, json)}`)
    }
    const status = json?.task_status
    if (status === 'SUCCEED') {
      const url = json?.output_images?.[0]
      if (!url) throw new Error('[ModelScope] 任务成功但未返回图片地址')
      return url
    }
    if (status === 'FAILED' || status === 'CANCELED') {
      throw new Error(`[ModelScope] ${describeModelScopeError(200, json)}`)
    }
    params.onProgress?.(`魔搭生成中（${status || '排队'}）…`)
  }
}
