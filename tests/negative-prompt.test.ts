import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { applyComfyNegativePrompt, COMFYUI_WORKFLOW_TEMPLATES } from '../src/services/aiGenerator'

const root = join(import.meta.dirname, '..')
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

test('applyComfyNegativePrompt: qwen21 preset writes same-node negative_prompt', () => {
  const wf = clone(COMFYUI_WORKFLOW_TEMPLATES.qwen21_3img.workflow)
  applyComfyNegativePrompt(wf, '9', 'extra fingers, watermark')
  assert.equal(wf['9'].inputs.negative_prompt, 'extra fingers, watermark')
})

test('applyComfyNegativePrompt: user custom qwen21 workflow (node 9) is covered', () => {
  const wf = {
    '1': { inputs: { image: 'portrait_ref.png' }, class_type: 'LoadImage' },
    '3': { inputs: { image: 'pose_ref.png' }, class_type: 'LoadImage' },
    '9': {
      inputs: { prompt: '', negative_prompt: '', resolution: 768, 'images.image_1': ['1', 0], 'images.image_3': ['3', 0] },
      class_type: 'TextEncodeQwenImage21',
      _meta: { title: '正向提示词与多图编码 (Qwen 2.1)' },
    },
  }
  applyComfyNegativePrompt(wf as never, '9', 'deformed hands')
  assert.equal(wf['9'].inputs.negative_prompt, 'deformed hands')
})

test('applyComfyNegativePrompt: 2509 preset writes the separate negative node prompt', () => {
  const wf = JSON.parse(readFileSync(join(root, 'src/workflows/qwen_image_edit_2509_3img.api.json'), 'utf8'))
  applyComfyNegativePrompt(wf, '12', 'low quality')
  assert.equal(wf['13'].inputs.prompt, 'low quality')
  assert.equal(wf['12'].inputs.prompt, '')
})

test('applyComfyNegativePrompt: empty negative leaves workflow untouched', () => {
  const wf = clone(COMFYUI_WORKFLOW_TEMPLATES.qwen21_2img.workflow)
  const before = JSON.stringify(wf)
  applyComfyNegativePrompt(wf, '9', '   ')
  assert.equal(JSON.stringify(wf), before)
})

test('applyComfyNegativePrompt: workflow without a negative slot throws a clear error', () => {
  const wf = {
    '1': { inputs: { image: 'a.png' }, class_type: 'LoadImage' },
    '9': { inputs: { prompt: 'hello' }, class_type: 'CLIPTextEncode', _meta: { title: 'Positive' } },
  }
  assert.throws(() => applyComfyNegativePrompt(wf as never, '9', 'blurry'), /没有可写入的负向提示词/)
})
