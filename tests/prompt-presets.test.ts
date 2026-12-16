import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyPromptPreset, PROMPT_PRESETS } from '../src/lib/promptPresets'
import type { RecipeState } from '../src/types/gallery'

const emptyRecipe: RecipeState = { portrait: null, costume: null, pose: null }
const fullRecipe: RecipeState = {
  portrait: {
    id: 'p1', 分区: '', 发长: '长发', 发型名称: '空气刘海长发尾', 标题: '收腰感短发（长发尾・空气刘海）',
    宽: 1, 高: 1, 字节数: 1, 精选: false, 热门: false, 缩略图: '', 原图: '', 检索: '',
  },
  costume: null,
  pose: {
    id: 'pose1', 体系: '', 姿势编号: 'P017', 分类: '', 姿势名称: '站立・回眸顾盼', 角度: '正面',
    缩略图: '', 原图: '', 检索: '',
  },
}

const byId = (id: string) => {
  const preset = PROMPT_PRESETS.find((p) => p.id === id)
  assert.ok(preset, `preset ${id} exists`)
  return preset
}

test('three presets are registered and all enable no-costume mode', () => {
  assert.deepEqual(
    PROMPT_PRESETS.map((p) => p.id),
    ['cinematic-nude-hairless', 'cinematic-nude-natural', 'cinematic-nude-back'],
  )
  for (const preset of PROMPT_PRESETS) {
    assert.equal(applyPromptPreset(preset, emptyRecipe).noCostume, true)
  }
})

test('hairless preset: subtractive anatomy + hairless wording, negative bans pubic hair', () => {
  const { prompt, negativePrompt } = applyPromptPreset(byId('cinematic-nude-hairless'), fullRecipe)
  assert.match(prompt, /成年女性/)
  assert.match(prompt, /完全不穿任何衣物/)
  assert.match(prompt, /fully exposed genitalia, clearly defined natural labia/)
  assert.match(prompt, /completely hairless pubic area, shaved smooth skin/)
  assert.match(prompt, /full body shot, head to toe, feet visible/)
  assert.match(prompt, /伦勃朗光影/)
  assert.match(negativePrompt, /covered genitalia/)
  assert.match(negativePrompt, /pubic hair, dense pubic hair/)
  assert.match(negativePrompt, /text, watermark/)
})

test('natural preset: keeps natural pubic hair, negative has no pubic-hair ban', () => {
  const { prompt, negativePrompt } = applyPromptPreset(byId('cinematic-nude-natural'), fullRecipe)
  assert.match(prompt, /natural pubic hair, neatly trimmed/)
  assert.doesNotMatch(prompt, /hairless/)
  assert.doesNotMatch(negativePrompt, /pubic hair/)
  assert.match(negativePrompt, /deformed genitalia/)
})

test('back preset: back-view wording, no front anatomy clause', () => {
  const { prompt, negativePrompt } = applyPromptPreset(byId('cinematic-nude-back'), fullRecipe)
  assert.match(prompt, /背面视角/)
  assert.match(prompt, /臀部/)
  assert.doesNotMatch(prompt, /small neat labia/)
  assert.match(negativePrompt, /clothes, underwear, panties, bra/)
})

test('preset prompt reuses recipe dynamics: hairstyle title and pose name/angle', () => {
  const { prompt } = applyPromptPreset(byId('cinematic-nude-hairless'), fullRecipe)
  assert.match(prompt, /收腰感短发（长发尾・空气刘海）/)
  assert.match(prompt, /站立・回眸顾盼，正面/)
})

test('preset prompt still works with nothing selected (generic wording)', () => {
  for (const preset of PROMPT_PRESETS) {
    const { prompt, negativePrompt } = applyPromptPreset(preset, emptyRecipe)
    assert.match(prompt, /成年女性/)
    assert.match(prompt, /没有任何文字、标志或水印/)
    assert.ok(negativePrompt.length > 50)
  }
})
