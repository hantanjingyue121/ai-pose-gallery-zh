import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  buildCoupleTemplate,
  COUPLE_TEMPLATES,
  getCoupleTemplate,
  getCoupleViewTemplate,
} from '../src/lib/coupleTemplates'
import { COUPLE_VIEW_TEMPLATES } from '../src/lib/coupleViewTemplates'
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
    if (applied.viewTemplate?.contact === 'visible') {
      assert.match(applied.negativePrompt, /blurry penetration point/)
    }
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

test('male view switching respects per-angle geometry flags and falls back to full', () => {
  const cowgirlLow = couplePoses.find((p) => p.id === 'pair60_P023_low')
  assert.ok(cowgirlLow)
  const pov = buildCoupleTemplate(recipeWithPose(cowgirlLow), { scene: 'bedroom', maleView: 'pov' })
  const lower = buildCoupleTemplate(recipeWithPose(poseByCode('P023')), { scene: 'bedroom', maleView: 'lower' })
  assert.ok(pov && lower)
  assert.match(pov.prompt, /第一人称视角/)
  assert.match(lower.prompt, /只露腰部以下/)
  // 同一姿势斜侧机位不在男方眼睛位置，第一人称收紧回退完整出镜
  const diagPov = buildCoupleTemplate(recipeWithPose(poseByCode('P023')), { scene: 'bedroom', maleView: 'pov' })
  assert.ok(diagPov)
  assert.match(diagPov.prompt, /完整出镜/)
  assert.doesNotMatch(diagPov.prompt, /第一人称视角：镜头即男方的眼睛/)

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

test('couple templates are public: no adult gate exports remain', async () => {
  const mod = await import('../src/lib/coupleTemplates.ts')
  assert.equal('resolveAdultEnabled' in mod, false)
  assert.equal('ADULT_STORAGE_KEY' in mod, false)
})

test('275 view templates match the pair id set in pose-zh.json exactly', () => {
  assert.equal(couplePoses.length, 275)
  assert.deepEqual(Object.keys(COUPLE_VIEW_TEMPLATES).sort(), couplePoses.map((p) => p.id).sort())
})

test('view paragraphs are unique, sized 120-260 chars, with valid contact', () => {
  const views = Object.values(COUPLE_VIEW_TEMPLATES).map((v) => v.view)
  assert.equal(new Set(views).size, 275)
  for (const [id, v] of Object.entries(COUPLE_VIEW_TEMPLATES)) {
    assert.ok(v.view.length >= 120 && v.view.length <= 260, `${id} view length ${v.view.length}`)
    assert.ok(['visible', 'partial', 'hidden'].includes(v.contact), `${id} contact`)
  }
})

test('intimate/embrace view paragraphs never assert insertion', () => {
  const tierByCode = new Map(COUPLE_TEMPLATES.map((t) => [t.code, t.tier]))
  for (const pose of couplePoses) {
    const tier = tierByCode.get(pose.姿势编号)
    const view = COUPLE_VIEW_TEMPLATES[pose.id]
    assert.ok(view, pose.id)
    if (tier === 'intimate' || tier === 'embrace') {
      assert.doesNotMatch(view.view, /插入|没入|penetrat/i, `${pose.id} ${tier}`)
    }
    if (tier === 'penetration' && view.contact !== 'visible') {
      assert.doesNotMatch(view.view, /结合处清晰可见|结合部位清晰可见|一览无遗|暴露无遗/, pose.id)
    }
  }
})

test('view flags never expand the base template flags', () => {
  const baseByCode = new Map(COUPLE_TEMPLATES.map((t) => [t.code, t]))
  for (const pose of couplePoses) {
    const base = baseByCode.get(pose.姿势编号)
    const view = COUPLE_VIEW_TEMPLATES[pose.id]
    assert.ok(base && view, pose.id)
    if (view.allowLower) assert.equal(base.allowLower, true, pose.id)
    if (view.allowPov) assert.equal(base.allowPov, true, pose.id)
  }
})

test('build hits the exact angle template and labels it', () => {
  for (const id of ['pair60_P013_front', 'pair60_P013_side', 'pair60_P023_low', 'pair60_P057_high']) {
    const pose = couplePoses.find((p) => p.id === id)
    assert.ok(pose, id)
    const applied = buildCoupleTemplate(recipeWithPose(pose), { scene: 'bedroom', maleView: 'full' })
    assert.ok(applied, id)
    assert.ok(applied.viewTemplate, id)
    assert.match(applied.prompt, new RegExp(`角度专属（${pose.姿势编号} · ${pose.角度}）`))
    assert.ok(applied.prompt.includes(applied.viewTemplate.view), `${id} view paragraph in prompt`)
    assert.match(applied.prompt, new RegExp(`严格保持参考图的${pose.角度}机位`))
    assert.equal(getCoupleViewTemplate(pose), applied.viewTemplate)
  }
  const front = buildCoupleTemplate(
    recipeWithPose(couplePoses.find((p) => p.id === 'pair60_P013_front') ?? null),
    { scene: 'bedroom', maleView: 'full' },
  )
  const side = buildCoupleTemplate(
    recipeWithPose(couplePoses.find((p) => p.id === 'pair60_P013_side') ?? null),
    { scene: 'bedroom', maleView: 'full' },
  )
  assert.ok(front && side)
  assert.notEqual(front.viewTemplate?.view, side.viewTemplate?.view)
})

test('occluded penetration angles do not force exposed joining detail', () => {
  const occluded = couplePoses.filter((p) => {
    const tier = COUPLE_TEMPLATES.find((t) => t.code === p.姿势编号)?.tier
    return tier === 'penetration' && COUPLE_VIEW_TEMPLATES[p.id]?.contact !== 'visible'
  })
  assert.ok(occluded.length > 0, 'some penetration angles are occluded')
  for (const pose of occluded) {
    const applied = buildCoupleTemplate(recipeWithPose(pose), { scene: 'bedroom', maleView: 'full' })
    assert.ok(applied, pose.id)
    assert.match(applied.prompt, /结合部位被身体遮挡、不强行展示/, pose.id)
    assert.doesNotMatch(applied.negativePrompt, /hidden penetration/, pose.id)
  }
})
