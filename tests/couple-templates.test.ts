import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  buildCoupleTemplate,
  COUPLE_TEMPLATES,
  coupleResidueAction,
  getCoupleTemplate,
  getCoupleViewTemplate,
  type AppliedCoupleSignature,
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

test('tier distribution: 36 penetration / 14 intimate / 5 embrace', () => {
  const count = (tier: string) => COUPLE_TEMPLATES.filter((t) => t.tier === tier).length
  assert.equal(count('penetration'), 36)
  assert.equal(count('intimate'), 14)
  assert.equal(count('embrace'), 5)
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
  const lowerPose = couplePoses.find((p) => p.id === 'pair60_P023_diag')
  assert.ok(lowerPose)
  const lower = buildCoupleTemplate(recipeWithPose(lowerPose), { scene: 'bedroom', maleView: 'lower' })
  assert.ok(lower)
  assert.match(lower.prompt, /只露腰部以下/)
  assert.equal(lower.maleView, 'lower')
  // 几何不允许 POV 的姿势（拥抱同眠 P057）回退完整出镜
  const embrace = recipeWithPose(poseByCode('P057'))
  const fallback = buildCoupleTemplate(embrace, { scene: 'bedroom', maleView: 'pov' })
  assert.ok(fallback)
  assert.equal(fallback.maleView, 'full')
  assert.match(fallback.prompt, /完整出镜/)
  assert.doesNotMatch(fallback.prompt, /第一人称视角/)
})

const POV_ALLOWED_CODES = [
  'P001', 'P002', 'P004', 'P005', 'P011', 'P015', 'P018', 'P020', 'P022', 'P026',
  'P032', 'P034', 'P037', 'P040', 'P042', 'P043', 'P047', 'P049', 'P050', 'P054',
  'P056', 'P058', 'P059', 'P060', 'P062',
]

test('POV relaxed to pose geometry: 25 poses x 5 angles = 125 entries allowed', () => {
  // 放行原则：男方面对女主、女主在其视野前方（正常位/面对面骑乘/面对面坐位/
  // 面对面立位/男仰卧女在上方或前方等），不要求参考图机位本身是 POV。
  assert.deepEqual(
    COUPLE_TEMPLATES.filter((t) => t.allowPov).map((t) => t.code).sort(),
    [...POV_ALLOWED_CODES].sort(),
  )
  const viewPov = Object.entries(COUPLE_VIEW_TEMPLATES).filter(([, v]) => v.allowPov)
  assert.equal(viewPov.length, 125)
  for (const pose of couplePoses) {
    assert.equal(
      COUPLE_VIEW_TEMPLATES[pose.id]?.allowPov,
      POV_ALLOWED_CODES.includes(pose.姿势编号),
      `${pose.id} pov flag follows pose geometry`,
    )
  }
  // 后入 / 背向坐骑 / 侧坐并排 / 男在女主身后：不放行（抽查）
  for (const code of ['P013', 'P007', 'P041', 'P061', 'P009', 'P044', 'P063', 'P021', 'P023', 'P031', 'P046', 'P008', 'P016', 'P055', 'P030', 'P053', 'P051', 'P052', 'P057']) {
    const applied = buildCoupleTemplate(recipeWithPose(poseByCode(code)), { scene: 'bedroom', maleView: 'pov' })
    assert.ok(applied, code)
    assert.equal(applied.maleView, 'full', `${code} pov falls back`)
    assert.doesNotMatch(applied.prompt, /第一人称视角/, code)
  }
})

test('POV build overrides third-person camera wording and negative', () => {
  // 骑乘位 P018 斜侧：参考图是第三方机位，POV 必须覆盖机位描写
  const pose = couplePoses.find((p) => p.id === 'pair60_P018_diag')
  assert.ok(pose)
  const applied = buildCoupleTemplate(recipeWithPose(pose), { scene: 'bedroom', maleView: 'pov' })
  assert.ok(applied)
  assert.equal(applied.maleView, 'pov')
  assert.match(applied.prompt, /第一人称视角：镜头就是男方的眼睛/)
  assert.match(applied.prompt, /seen through the man's eyes/)
  assert.match(applied.prompt, /his face not visible/)
  assert.match(applied.prompt, /参考图的镜头角度不沿用/)
  assert.match(applied.prompt, /【POV 覆盖】/)
  assert.match(applied.prompt, /第三方机位方位.*全部不适用/)
  assert.match(applied.prompt, /构图镜头：第一人称 POV 构图，镜头位于男方眼睛位置/)
  assert.match(applied.prompt, /结合部位以男方俯视的视线为准/)
  assert.doesNotMatch(applied.prompt, /严格保持参考图的斜侧机位/)
  assert.match(applied.negativePrompt, /third-person view/)
  assert.match(applied.negativePrompt, /man's face visible/)
  assert.match(applied.negativePrompt, /full body of man/)
  assert.doesNotMatch(applied.negativePrompt, /hidden penetration|covered genitalia/)
  // 同一姿势非 POV 构建不受影响：仍是第三方机位口径
  const full = buildCoupleTemplate(recipeWithPose(pose), { scene: 'bedroom', maleView: 'full' })
  assert.ok(full)
  assert.equal(full.maleView, 'full')
  assert.match(full.prompt, /严格保持参考图的斜侧机位/)
  assert.doesNotMatch(full.prompt, /POV 覆盖|第一人称/)
  assert.doesNotMatch(full.negativePrompt, /third-person view/)
  // 全部放行条目 POV 构建都带覆盖声明与负向词
  for (const p of couplePoses.filter((x) => POV_ALLOWED_CODES.includes(x.姿势编号))) {
    const a = buildCoupleTemplate(recipeWithPose(p), { scene: 'bedroom', maleView: 'pov' })
    assert.ok(a, p.id)
    assert.equal(a.maleView, 'pov', p.id)
    assert.match(a.prompt, /【POV 覆盖】/, p.id)
    assert.match(a.negativePrompt, /third-person view/, p.id)
  }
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

test('strict gating: only 双人缠绵 poses get a couple template', () => {
  for (const system of ['上半身单人', '全身单人・性感系', '全身单人・标准系']) {
    const pose = poseData.find((p) => p.体系 === system)
    assert.ok(pose, system)
    assert.equal(getCoupleTemplate(pose), null, system)
    assert.equal(getCoupleViewTemplate(pose), null, system)
    assert.equal(buildCoupleTemplate(recipeWithPose(pose), { scene: 'bedroom', maleView: 'full' }), null, system)
  }
  const uploaded = { ...poseByCode('P013'), source: 'upload' as const }
  assert.equal(getCoupleTemplate(uploaded), null)
  assert.equal(getCoupleViewTemplate(uploaded), null)
  assert.equal(buildCoupleTemplate(recipeWithPose(uploaded), { scene: 'bedroom', maleView: 'full' }), null)
  assert.equal(getCoupleTemplate(null), null)
  assert.equal(getCoupleViewTemplate(null), null)
  assert.equal(buildCoupleTemplate(recipeWithPose(null), { scene: 'bedroom', maleView: 'full' }), null)
  // 双人姿势正常命中
  assert.ok(getCoupleTemplate(poseByCode('P013')))
  assert.ok(buildCoupleTemplate(recipeWithPose(poseByCode('P013')), { scene: 'bedroom', maleView: 'full' }))
})

test('residue cleanup: untouched applied prompt clears when pose leaves the couple pose', () => {
  const pose = poseByCode('P013')
  const applied = buildCoupleTemplate(recipeWithPose(pose), { scene: 'bedroom', maleView: 'full' })
  assert.ok(applied)
  const signature: AppliedCoupleSignature = {
    poseId: pose.id,
    prompt: applied.prompt,
    negativePrompt: applied.negativePrompt,
    noCostumeBefore: false,
  }
  const single = poseData.find((p) => p.体系 === '全身单人・标准系')
  assert.ok(single)
  // 仍是套用时的姿势 / 没套用过：不动
  assert.deepEqual(coupleResidueAction(signature, pose, applied.prompt, applied.negativePrompt), { kind: 'none' })
  assert.deepEqual(coupleResidueAction(null, single, applied.prompt, applied.negativePrompt), { kind: 'none' })
  // 换普通姿势 / 清空 / 上传图 / 另一个双人姿势：原文自动清理，恢复无服装原状
  for (const next of [single, null, { ...pose, source: 'upload' as const }, poseByCode('P023')]) {
    assert.deepEqual(
      coupleResidueAction(signature, next, applied.prompt, applied.negativePrompt),
      { kind: 'clear', restoreNoCostume: false },
    )
  }
  // 无服装是用户自己先开的：清理后保持开启
  assert.deepEqual(
    coupleResidueAction({ ...signature, noCostumeBefore: true }, single, applied.prompt, applied.negativePrompt),
    { kind: 'clear', restoreNoCostume: true },
  )
  // 用户手动改过任一文本框：不擅自删除
  assert.deepEqual(
    coupleResidueAction(signature, single, `${applied.prompt}改`, applied.negativePrompt),
    { kind: 'keep-edited' },
  )
  assert.deepEqual(
    coupleResidueAction(signature, single, applied.prompt, ''),
    { kind: 'keep-edited' },
  )
})

test('base templates carry no visibility assertions; the angle layer decides visibility', () => {
  const banned =
    /清晰可见|一览无余|一览无遗|暴露无遗|尽收眼底|若隐若现|清晰可辨|看得见|visible|clearly visible|fully exposed|in full view|on display/i
  for (const t of COUPLE_TEMPLATES) {
    assert.doesNotMatch(t.action, banned, `${t.code} action visibility-neutral`)
    assert.doesNotMatch(t.mood, banned, `${t.code} mood visibility-neutral`)
  }
})

test('P060 斜侧: base segment no longer contradicts the occluded angle judgement', () => {
  const pose = couplePoses.find((p) => p.id === 'pair60_P060_diag')
  assert.ok(pose)
  const applied = buildCoupleTemplate(recipeWithPose(pose), { scene: 'bedroom', maleView: 'full' })
  assert.ok(applied)
  assert.doesNotMatch(applied.prompt, /清晰可见|deep penetration visible/)
  assert.match(applied.prompt, /结合处位于抬起打开的双腿之间/)
  assert.match(applied.prompt, /结合处被屈起的大腿与男方手臂部分遮挡/)
  assert.match(applied.prompt, /不要画出清晰结合细节/)
})

test('P060 俯视 (contact=visible): explicit joining detail still comes from the angle layer', () => {
  const pose = couplePoses.find((p) => p.id === 'pair60_P060_high')
  assert.ok(pose)
  const applied = buildCoupleTemplate(recipeWithPose(pose), { scene: 'bedroom', maleView: 'full' })
  assert.ok(applied)
  assert.equal(applied.viewTemplate?.contact, 'visible')
  assert.match(applied.prompt, /结合处清晰可见，阴茎没入抬起打开双腿之间的阴道、阴唇紧裹茎身/)
  assert.match(applied.prompt, /fully exposed genitalia/)
})

test('audit exceptions: single-person angle disabled, occluded anatomy/negative not forced', () => {
  const p008side = couplePoses.find((p) => p.id === 'pair60_P008_side')
  assert.ok(p008side)
  assert.equal(getCoupleTemplate(p008side), null)
  assert.equal(buildCoupleTemplate(recipeWithPose(p008side), { scene: 'bedroom', maleView: 'full' }), null)
  assert.equal(buildCoupleTemplate(recipeWithPose(p008side), { scene: 'bedroom', maleView: 'pov' }), null)
  assert.equal(COUPLE_VIEW_TEMPLATES['pair60_P008_side']?.allowPov, false)
  for (const id of ['pair60_P025_front', 'pair60_P005_side', 'pair60_P056_side', 'pair60_P058_high']) {
    const pose = couplePoses.find((p) => p.id === id)
    assert.ok(pose, id)
    const applied = buildCoupleTemplate(recipeWithPose(pose), { scene: 'bedroom', maleView: 'full' })
    assert.ok(applied, id)
    assert.doesNotMatch(applied.negativePrompt, /covered genitalia/, id)
  }
  const p034 = buildCoupleTemplate(recipeWithPose(poseByCode('P034')), { scene: 'bedroom', maleView: 'full' })
  assert.ok(p034)
  assert.match(p034.prompt, /不要在她胯边凭空生成勃起/)
  const p036 = buildCoupleTemplate(recipeWithPose(poseByCode('P036')), { scene: 'bedroom', maleView: 'full' })
  assert.ok(p036)
  assert.match(p036.prompt, /仅交缠的双腿处肌肤相贴/)
  // contact 修正抽查：P044 正面实为背对、结合处完全遮挡，不得逼露
  const p044 = couplePoses.find((p) => p.id === 'pair60_P044_front')
  assert.ok(p044)
  const applied44 = buildCoupleTemplate(recipeWithPose(p044), { scene: 'bedroom', maleView: 'full' })
  assert.ok(applied44)
  assert.equal(applied44.viewTemplate?.contact, 'hidden')
  assert.doesNotMatch(applied44.negativePrompt, /hidden penetration|covered genitalia/)
  assert.match(applied44.prompt, /背对镜头/)
})
