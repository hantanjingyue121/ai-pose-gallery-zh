import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  buildCoupleTemplate,
  COUPLE_TEMPLATES,
  getCoupleTemplate,
  resolveAdultEnabled,
} from '../src/lib/coupleTemplates'
import type { PoseItem, RecipeState } from '../src/types/gallery'

const poseData = JSON.parse(readFileSync(new URL('../data/pose-zh.json', import.meta.url), 'utf8')) as PoseItem[]
const couplePoses = poseData.filter((p) => p.体系 === '双人缠绵')
const coupleCodes = [...new Set(couplePoses.map((p) => p.姿势编号))].sort()

const recipeWithPose = (pose: PoseItem | null): RecipeState => ({
  portrait: {
    id: 'p1', 分区: '', 发长: '长发', 发型名称: '空气刘海长发尾', 标题: '收腰感短发（长发尾・空气刘海）',
    宽: 1, 高: 1, 字节数: 1, 精选: false, 热门: false, 缩略图: '', 原图: '', 检索: '',
  },
  costume: null,
  pose,
})

const poseByCode = (code: string) => {
  const pose = couplePoses.find((p) => p.姿势编号 === code && p.角度 === '斜侧')
  assert.ok(pose, `pose ${code} exists`)
  return pose
}

test('55 couple templates match the 双人缠绵 set in pose-zh.json exactly', () => {
  assert.equal(COUPLE_TEMPLATES.length, 55)
  assert.deepEqual(COUPLE_TEMPLATES.map((t) => t.code).sort(), coupleCodes)
})

test('tier distribution: 36 penetration / 15 intimate / 4 embrace', () => {
  const count = (tier: string) => COUPLE_TEMPLATES.filter((t) => t.tier === tier).length
  assert.equal(count('penetration'), 36)
  assert.equal(count('intimate'), 15)
  assert.equal(count('embrace'), 4)
})

test('every template builds non-empty prompt and negative with required anchors', () => {
  for (const code of coupleCodes) {
    const applied = buildCoupleTemplate(recipeWithPose(poseByCode(code)), { scene: 'bedroom', maleView: 'full' })
    assert.ok(applied, `${code} builds`)
    assert.ok(applied.prompt.length > 400, `${code} prompt detailed`)
    assert.match(applied.prompt, /成年女性/)
    assert.match(applied.prompt, /成年男性/)
    assert.match(applied.prompt, /completely nude couple/)
    assert.match(applied.prompt, /姿势动作解析/)
    assert.match(applied.prompt, /没有任何文字、标志或水印/)
    assert.equal(applied.noCostume, true)
    assert.match(applied.negativePrompt, /penis on woman/)
    assert.match(applied.negativePrompt, /futanari/)
    assert.match(applied.negativePrompt, /fused bodies/)
    assert.match(applied.negativePrompt, /merged limbs/)
    assert.doesNotMatch(applied.negativePrompt, /(^|, )penis(,|$)/)
  }
})

test('penetration tier writes insertion explicitly; embrace tier does not', () => {
  for (const t of COUPLE_TEMPLATES.filter((x) => x.tier === 'penetration')) {
    const applied = buildCoupleTemplate(recipeWithPose(poseByCode(t.code)), { scene: 'bedroom', maleView: 'full' })
    assert.ok(applied)
    assert.match(applied.prompt, /插入|没入/, `${t.code} explicit insertion`)
    assert.match(applied.negativePrompt, /blurry penetration point/)
  }
  for (const t of COUPLE_TEMPLATES.filter((x) => x.tier === 'embrace')) {
    const applied = buildCoupleTemplate(recipeWithPose(poseByCode(t.code)), { scene: 'bedroom', maleView: 'full' })
    assert.ok(applied)
    assert.doesNotMatch(applied.prompt, /插入|没入/, `${t.code} no forced insertion`)
  }
})

test('scene switching changes the scene clause', () => {
  const recipe = recipeWithPose(poseByCode('P013'))
  const bedroom = buildCoupleTemplate(recipe, { scene: 'bedroom', maleView: 'full' })
  const bathroom = buildCoupleTemplate(recipe, { scene: 'bathroom', maleView: 'full' })
  const hotel = buildCoupleTemplate(recipe, { scene: 'hotel', maleView: 'full' })
  assert.ok(bedroom && bathroom && hotel)
  assert.match(bedroom.prompt, /温馨卧室/)
  assert.match(bathroom.prompt, /水汽氤氲的浴室/)
  assert.match(hotel.prompt, /落地窗/)
  assert.notEqual(bedroom.prompt, bathroom.prompt)
})

test('male view switching respects geometry flags and falls back to full', () => {
  const cowgirl = recipeWithPose(poseByCode('P023'))
  const pov = buildCoupleTemplate(cowgirl, { scene: 'bedroom', maleView: 'pov' })
  const lower = buildCoupleTemplate(cowgirl, { scene: 'bedroom', maleView: 'lower' })
  assert.ok(pov && lower)
  assert.match(pov.prompt, /第一人称视角/)
  assert.match(lower.prompt, /只露腰部以下/)

  const embrace = recipeWithPose(poseByCode('P057'))
  const fallback = buildCoupleTemplate(embrace, { scene: 'bedroom', maleView: 'pov' })
  assert.ok(fallback)
  assert.match(fallback.prompt, /完整出镜/)
  assert.doesNotMatch(fallback.prompt, /第一人称视角/)
})

test('non-couple or uploaded poses have no couple template', () => {
  assert.equal(getCoupleTemplate(null), null)
  const single = poseData.find((p) => p.体系 !== '双人缠绵')
  assert.ok(single)
  assert.equal(getCoupleTemplate(single), null)
  assert.equal(buildCoupleTemplate(recipeWithPose(single), { scene: 'bedroom', maleView: 'full' }), null)
  assert.equal(getCoupleTemplate({ ...poseByCode('P013'), source: 'upload' }), null)
})

test('adult gate: ?adult=1 enables, ?adult=0 disables, stored value persists', () => {
  assert.equal(resolveAdultEnabled('?adult=1', null), true)
  assert.equal(resolveAdultEnabled('?adult=0', '1'), false)
  assert.equal(resolveAdultEnabled('', '1'), true)
  assert.equal(resolveAdultEnabled('', null), false)
  assert.equal(resolveAdultEnabled('?foo=bar', null), false)
})
