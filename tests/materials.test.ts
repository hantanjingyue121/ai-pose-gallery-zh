import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildRecipePrompt } from '../src/services/aiGenerator'
import {
  MATERIAL_KINDS,
  materialClause,
  materialPromptText,
  materialsPromptOnly,
  parseSchemes,
  pushRecentId,
  schemeRecipe,
  selectedMaterials,
  serializeSchemes,
  toggleFavoriteId,
} from '../src/lib/materials'
import type { MaterialItem, RecipeState } from '../src/types/gallery'

const root = join(import.meta.dirname, '..')

function material(kind: MaterialItem['kind'], name: string): MaterialItem {
  return {
    kind,
    id: `${kind}-1`,
    name,
    category: '测试',
    group: '',
    zh: `${name}中文描述`,
    en: `${name} english description`,
    thumb: 'https://example.com/t.webp',
    image: 'https://example.com/i.webp',
    angles: [{ label: '正面', labelEn: 'front view', thumb: 'https://example.com/t.webp', image: 'https://example.com/i.webp' }],
    source: 'test',
    license: 'CC0',
    sourceUrl: 'https://example.com',
    search: name,
  }
}

function recipeWithMaterials(): RecipeState {
  return {
    portrait: {
      id: 'p1', 分区: '正脸参考', 发长: '长发', 发型名称: '标准基础款', 标题: '长发',
      宽: 100, 高: 100, 字节数: 1, 精选: false, 热门: false,
      缩略图: 'thumbs/portrait/p1.webp', 原图: 'img/portrait/p1.webp', 检索: '',
    },
    costume: null,
    noCostume: false,
    pose: {
      id: 'pose1', 体系: '全身单人・标准系', 姿势编号: 'P001', 分类: '坐姿',
      姿势名称: '后仰坐', 角度: '正面', 缩略图: 'thumbs/pose1.jpg', 原图: 'img/pose1.png', 检索: '',
    },
    materials: { hair: material('hair', '双马尾'), scene: material('scene', '现代客厅') },
    extraImages: [],
  }
}

test('materials data: six libraries, 404 items, each with source and license', () => {
  const data = JSON.parse(readFileSync(join(root, 'data/materials-zh.json'), 'utf8')) as MaterialItem[]
  assert.equal(data.length, 404)
  const counts = Object.fromEntries(MATERIAL_KINDS.map((k) => [k, data.filter((m) => m.kind === k).length]))
  assert.deepEqual(counts, { hair: 122, expression: 95, scene: 64, light: 50, prop: 32, furniture: 41 })
  for (const item of data) {
    assert.ok(item.source && item.license && item.sourceUrl, `${item.id} missing source/license`)
    assert.ok(item.thumb.startsWith('https://') && item.image.startsWith('https://'), `${item.id} image not hotlinked`)
    assert.ok(item.angles.length >= 1, `${item.id} has no angles`)
    assert.ok(item.zh && item.en, `${item.id} missing zh/en prompt`)
  }
  // 发型图片只热链 CharaDB 原站
  assert.ok(data.filter((m) => m.kind === 'hair').every((m) => m.thumb.includes('charadb-2fi.pages.dev')))
})

test('selectedMaterials keeps fixed slot order and skips empty slots', () => {
  const recipe = recipeWithMaterials()
  recipe.materials = { scene: material('scene', '客厅'), hair: material('hair', '双马尾'), prop: null }
  assert.deepEqual(selectedMaterials(recipe).map((m) => m.kind), ['hair', 'scene'])
  assert.deepEqual(selectedMaterials({ portrait: null, costume: null, pose: null }), [])
})

test('buildRecipePrompt: materials get reference image numbers after pose', () => {
  const prompt = buildRecipePrompt(recipeWithMaterials(), 'realistic', [], { provider: 'gemini' })
  assert.match(prompt, /提供的 4 张参考图/)
  assert.match(prompt, /发型：人物的发型与发色按图3/)
  assert.match(prompt, /场景：画面场景按图4/)
})

test('buildRecipePrompt: ModelScope materials are prompt-only and take no image slot', () => {
  const prompt = buildRecipePrompt(recipeWithMaterials(), 'realistic', [], { provider: 'modelscope' })
  assert.match(prompt, /提供的 2 张参考图/)
  assert.match(prompt, /• 发型：双马尾：双马尾中文描述（正面）。/)
  assert.match(prompt, /• 场景：现代客厅：现代客厅中文描述（正面）。/)
  assert.doesNotMatch(prompt, /图3|图4/)
})

test('materialsPromptOnly: modelscope/pixai/comfyui prompt-only, multi-image providers send images', () => {
  assert.equal(materialsPromptOnly('modelscope'), true)
  assert.equal(materialsPromptOnly('pixai'), true)
  assert.equal(materialsPromptOnly('comfyui'), true)
  assert.equal(materialsPromptOnly('gemini'), false)
  assert.equal(materialsPromptOnly('gpt'), false)
  assert.equal(materialsPromptOnly('qwen'), false)
  assert.equal(materialsPromptOnly('doubao'), false)
})

test('materialClause and materialPromptText carry zh/en descriptions', () => {
  const item = material('expression', '浅笑')
  assert.match(materialClause(item, null), /表情：浅笑：浅笑中文描述/)
  assert.match(materialClause(item, 2), /图2的表情参考/)
  assert.equal(materialPromptText(item, 'zh'), '浅笑中文描述，正面')
  assert.equal(materialPromptText(item, 'en'), '浅笑 english description, front view')
})

test('favorites toggle and recent dedupe/limit', () => {
  // node 环境无 localStorage 时写入被吞掉，纯逻辑仍可测
  assert.deepEqual(toggleFavoriteId([], 'a'), ['a'])
  assert.deepEqual(toggleFavoriteId(['a', 'b'], 'a'), ['b'])
  assert.deepEqual(pushRecentId(['a', 'b'], 'b'), ['b', 'a'])
  assert.equal(pushRecentId(Array.from({ length: 60 }, (_, i) => `x${i}`), 'new').length, 60)
})

test('schemes serialize/parse round-trip keeps materials and drops uploads', () => {
  const recipe = recipeWithMaterials()
  recipe.portrait = { ...recipe.portrait!, source: 'upload' }
  const scheme = { id: 's1', name: '测试方案', createdAt: 1, recipe: schemeRecipe(recipe), stylePreset: 'film' }
  const parsed = parseSchemes(serializeSchemes([scheme]))
  assert.equal(parsed.length, 1)
  assert.equal(parsed[0].name, '测试方案')
  assert.equal(parsed[0].stylePreset, 'film')
  assert.equal(parsed[0].recipe.portrait, null)
  assert.equal(parsed[0].recipe.materials?.hair?.name, '双马尾')
  assert.equal(parsed[0].recipe.materials?.scene?.name, '现代客厅')
  assert.deepEqual(parsed[0].recipe.extraImages, [])
})

test('parseSchemes rejects invalid files loudly', () => {
  assert.throws(() => parseSchemes('not json'), /不是有效的 JSON/)
  assert.throws(() => parseSchemes('{"format":"other"}'), /无法识别/)
  assert.throws(() => parseSchemes('[]'), /没有可用方案/)
})
