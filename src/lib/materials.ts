import type { ImageProviderId, MaterialItem, MaterialKind, RecipeState } from '@/types/gallery'

/**
 * 六个小素材库的槽位元数据与纯逻辑（来源/许可见 docs/materials-sources.md）。
 * 发型、场景为正式槽位；表情、光影、道具、家具为附加素材槽位。
 * 每类单选，顺序即参考图发送顺序与提示词拼装顺序。
 */
export const MATERIAL_KINDS: MaterialKind[] = ['hair', 'expression', 'scene', 'light', 'prop', 'furniture']

export const MATERIAL_META: Record<MaterialKind, { label: string; title: string; count: number; formal: boolean }> = {
  hair: { label: '发型', title: '发型库', count: 122, formal: true },
  expression: { label: '表情', title: '表情库', count: 95, formal: false },
  scene: { label: '场景', title: '场景库', count: 64, formal: true },
  light: { label: '光影', title: '光影库', count: 50, formal: false },
  prop: { label: '道具', title: '道具库', count: 32, formal: false },
  furniture: { label: '家具', title: '家具库', count: 41, formal: false },
}

export function isMaterialKind(value: unknown): value is MaterialKind {
  return typeof value === 'string' && (MATERIAL_KINDS as string[]).includes(value)
}

/** 已选素材（按固定顺序，过滤空槽） */
export function selectedMaterials(recipe: RecipeState): MaterialItem[] {
  return MATERIAL_KINDS.map((kind) => recipe.materials?.[kind]).filter((x): x is MaterialItem => Boolean(x))
}

export function materialAngle(item: MaterialItem) {
  return item.angles[item.selectedAngle ?? 0] || item.angles[0]
}

export function materialThumb(item: MaterialItem): string {
  return materialAngle(item)?.thumb || item.thumb
}

export function materialImage(item: MaterialItem): string {
  return materialAngle(item)?.image || item.image
}

/**
 * 哪些服务商不发送素材参考图、只把素材写进提示词：
 * - 魔搭 ModelScope：API 只支持单张 image_url；
 * - PixAI：固定人像/服装/姿势三图；
 * - 本地 ComfyUI：工作流只有人像/服装/姿势/拼图节点，素材进提示词
 *   （拼图节点存在时素材会出现在参考拼图里）。
 * 其余多图协议（Gemini/GPT/Qwen/Doubao）素材图随参考图一并发送。
 */
export function materialsPromptOnly(provider: ImageProviderId): boolean {
  return provider === 'modelscope' || provider === 'pixai' || provider === 'comfyui'
}

/** 素材提示词子句。imageIndex 为参考图序号；null 表示纯文字描述（不占图位）。 */
export function materialClause(item: MaterialItem, imageIndex: number | null): string {
  const label = MATERIAL_META[item.kind].label
  const angle = materialAngle(item)
  const angleText = angle?.label ? `（${angle.label}）` : ''
  const desc = item.zh && item.zh !== item.name ? `${item.name}：${item.zh}` : item.name
  if (imageIndex === null) {
    return `• ${label}：${desc}${angleText}。`
  }
  const role: Record<MaterialKind, string> = {
    hair: `人物的发型与发色按图${imageIndex}的发型参考呈现，只参考发型，不复制图${imageIndex}人物的脸与服装`,
    expression: `人物的面部表情按图${imageIndex}的表情参考呈现（${desc}），只参考表情，不复制灰色头模外观`,
    scene: `画面场景按图${imageIndex}的场景参考布置（${desc}），人物自然融入该环境`,
    light: `画面光影按图${imageIndex}的光影参考呈现（${desc}）`,
    prop: `画面中加入图${imageIndex}的道具（${desc}），位置与人物动作自然协调`,
    furniture: `画面中加入图${imageIndex}的家具（${desc}），与人物比例和场景透视协调`,
  }
  return `• ${label}：${role[item.kind]}${angleText}。`
}

/** 中英提示词复制文本 */
export function materialPromptText(item: MaterialItem, lang: 'zh' | 'en'): string {
  const angle = materialAngle(item)
  if (lang === 'en') {
    return [item.en || item.name, angle?.labelEn].filter(Boolean).join(', ')
  }
  return [item.zh || item.name, angle?.label].filter(Boolean).join('，')
}

// ---------------------------------------------------------------------------
// 收藏与最近（localStorage；条目只存素材 id，展示时回查图库数据）
// ---------------------------------------------------------------------------

const FAV_KEY = 'pose_atlas_material_favorites_v1'
const RECENT_KEY = 'pose_atlas_material_recent_v1'
const SCHEMES_KEY = 'pose_atlas_schemes_v1'
export const RECENT_LIMIT = 60

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function writeIds(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {}
}

export function loadFavorites(): string[] {
  return readIds(FAV_KEY)
}

export function toggleFavoriteId(ids: string[], id: string): string[] {
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]
  writeIds(FAV_KEY, next)
  return next
}

export function loadRecent(): string[] {
  return readIds(RECENT_KEY)
}

/** 最近浏览：新条目置顶、去重、截断 */
export function pushRecentId(ids: string[], id: string, limit = RECENT_LIMIT): string[] {
  const next = [id, ...ids.filter((x) => x !== id)].slice(0, limit)
  writeIds(RECENT_KEY, next)
  return next
}

// ---------------------------------------------------------------------------
// 造型方案：保存/载入/导入导出 JSON（只存可复现的配方，不含 API Key 与上传图）
// ---------------------------------------------------------------------------

export interface RecipeScheme {
  id: string
  name: string
  createdAt: number
  recipe: RecipeState
  stylePreset?: string
}

export const SCHEME_FORMAT = 'pose-atlas-scheme-v1'

/** 方案里保留的配方：去掉上传图、附加图与工作流图（无法跨设备复现） */
export function schemeRecipe(recipe: RecipeState): RecipeState {
  return {
    portrait: recipe.portrait?.source === 'upload' ? null : recipe.portrait,
    costume: recipe.costume?.source === 'upload' ? null : recipe.costume,
    noCostume: Boolean(recipe.noCostume),
    pose: recipe.pose?.source === 'upload' ? null : recipe.pose,
    materials: { ...(recipe.materials || {}) },
    extraImages: [],
    workflowImages: {},
  }
}

export function serializeSchemes(schemes: RecipeScheme[]): string {
  return JSON.stringify({ format: SCHEME_FORMAT, schemes }, null, 2)
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/** 解析导入的方案 JSON；格式不对时抛错，绝不静默吞掉。 */
export function parseSchemes(text: string): RecipeScheme[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('方案文件不是有效的 JSON')
  }
  const list = isRecord(parsed) && parsed.format === SCHEME_FORMAT && Array.isArray(parsed.schemes)
    ? parsed.schemes
    : Array.isArray(parsed)
      ? parsed
      : null
  if (!list) throw new Error('方案文件格式无法识别：需要 pose-atlas-scheme-v1')
  const schemes: RecipeScheme[] = []
  for (const raw of list) {
    if (!isRecord(raw) || !isRecord(raw.recipe)) continue
    const recipe = raw.recipe as unknown as RecipeState
    const materials: RecipeState['materials'] = {}
    if (isRecord(recipe.materials)) {
      for (const kind of MATERIAL_KINDS) {
        const item = (recipe.materials as Record<string, unknown>)[kind]
        if (isRecord(item) && item.kind === kind && typeof item.id === 'string') {
          materials[kind] = item as unknown as MaterialItem
        }
      }
    }
    schemes.push({
      id: typeof raw.id === 'string' && raw.id ? raw.id : `scheme-${schemes.length + 1}`,
      name: typeof raw.name === 'string' && raw.name ? raw.name : '未命名方案',
      createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
      recipe: {
        portrait: isRecord(recipe.portrait) ? recipe.portrait : null,
        costume: isRecord(recipe.costume) ? recipe.costume : null,
        noCostume: Boolean(recipe.noCostume),
        pose: isRecord(recipe.pose) ? recipe.pose : null,
        materials,
        extraImages: [],
        workflowImages: {},
      },
      stylePreset: typeof raw.stylePreset === 'string' ? raw.stylePreset : undefined,
    })
  }
  if (!schemes.length) throw new Error('方案文件里没有可用方案')
  return schemes
}

export function loadSchemes(): RecipeScheme[] {
  try {
    const raw = localStorage.getItem(SCHEMES_KEY)
    return raw ? parseSchemes(raw) : []
  } catch {
    return []
  }
}

export function saveSchemes(schemes: RecipeScheme[]) {
  try {
    localStorage.setItem(SCHEMES_KEY, serializeSchemes(schemes))
  } catch {}
}
