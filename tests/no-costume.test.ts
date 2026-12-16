import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { stripCostumeNode } from '../src/lib/comfyWorkflowParameters'
import { buildRecipePrompt } from '../src/services/aiGenerator'
import type { RecipeState } from '../src/types/gallery'

const root = join(import.meta.dirname, '..')

test('stripCostumeNode: qwen21 custom workflow drops costume and renumbers images', () => {
  const wf = {
    '1': { inputs: { image: 'portrait_ref.png' }, class_type: 'LoadImage', _meta: { title: '图1：人像参考 (Portrait)' } },
    '2': { inputs: { image: 'costume_ref.png' }, class_type: 'LoadImage', _meta: { title: '图2：服装参考 (Costume)' } },
    '3': { inputs: { image: 'pose_ref.png' }, class_type: 'LoadImage', _meta: { title: '图3：姿势参考 (Pose)' } },
    '9': {
      inputs: { prompt: '', clip: ['7', 0], vae: ['8', 0], 'images.image_1': ['1', 0], 'images.image_2': ['2', 0], 'images.image_3': ['3', 0] },
      class_type: 'TextEncodeQwenImage21',
    },
    '7': { inputs: { clip_name: 'x' }, class_type: 'CLIPLoader' },
    '8': { inputs: { vae_name: 'y' }, class_type: 'VAELoader' },
    '12': { inputs: { filename_prefix: 'r', images: ['9', 2] }, class_type: 'SaveImage' },
  }
  const out = JSON.parse(stripCostumeNode(JSON.stringify(wf), '2'))
  assert.equal(out['2'], undefined)
  assert.deepEqual(out['9'].inputs['images.image_1'], ['1', 0])
  assert.deepEqual(out['9'].inputs['images.image_2'], ['3', 0])
  assert.equal(out['9'].inputs['images.image_3'], undefined)
})

test('stripCostumeNode: 2509 workflow bypasses ReferenceLatent and prunes costume chain', () => {
  const json = readFileSync(join(root, 'src/workflows/qwen_image_edit_2509_3img.api.json'), 'utf8')
  const out = JSON.parse(stripCostumeNode(json, '2'))
  for (const id of ['2', '22', '23', '25', '27']) assert.equal(out[id], undefined, `node ${id} removed`)
  // KSampler 直接接人像 ReferenceLatent（旁路服装附加节点）
  assert.deepEqual(out['14'].inputs.positive, ['24', 0])
  assert.deepEqual(out['14'].inputs.negative, ['26', 0])
  // 编码器 image 输入重新连续编号：image1=人像、image2=姿势
  assert.deepEqual(out['12'].inputs.image1, ['1', 0])
  assert.deepEqual(out['12'].inputs.image2, ['3', 0])
  assert.equal(out['12'].inputs.image3, undefined)
  // 无悬空连线
  for (const [id, node] of Object.entries<any>(out)) {
    for (const [input, value] of Object.entries<any>(node.inputs)) {
      if (Array.isArray(value)) assert.ok(out[value[0]], `node ${id}.${input} -> ${value[0]} exists`)
    }
  }
})

test('stripCostumeNode: unresolvable dependency throws a clear error', () => {
  const wf = {
    '2': { inputs: { image: 'costume_ref.png' }, class_type: 'LoadImage' },
    '5': { inputs: { model: ['2', 0] }, class_type: 'KSampler' },
    '6': { inputs: { images: ['5', 0] }, class_type: 'SaveImage' },
  }
  assert.throws(() => stripCostumeNode(JSON.stringify(wf), '2'), /无法自动剔除服装节点/)
})

const recipe = (noCostume: boolean): RecipeState => ({
  portrait: { 发型名称: '标准基础款', 标题: 'x', 发长: '长发' } as RecipeState['portrait'],
  costume: { 服装名称: '测试服装' } as RecipeState['costume'],
  pose: { 姿势名称: '站立', 角度: '正面' } as RecipeState['pose'],
  noCostume,
  extraImages: [],
})

test('buildRecipePrompt: no-costume mode drops outfit clause and renumbers pose as 图2', () => {
  const prompt = buildRecipePrompt(recipe(true))
  assert.match(prompt, /提供的 2 张参考图/)
  assert.match(prompt, /无服装参考图/)
  assert.doesNotMatch(prompt, /穿上图2中展示的整套服装/)
  assert.doesNotMatch(prompt, /保留图1人物原有可见服装/)
  assert.match(prompt, /按照图2中人体模型的动作/)
})

test('buildRecipePrompt: with costume keeps original three-image template', () => {
  const prompt = buildRecipePrompt(recipe(false))
  assert.match(prompt, /提供的 3 张参考图/)
  assert.match(prompt, /穿上图2中展示的整套服装/)
  assert.match(prompt, /按照图3中人体模型的动作/)
})
