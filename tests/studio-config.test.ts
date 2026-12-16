import assert from 'node:assert/strict'
import test from 'node:test'
import { mergeStoredConfig, DEFAULT_API_CONFIG } from '../src/store/studioConfig'

test('v3 stored config: legacy 600s timeout upgrades to 1800, custom workflow untouched', () => {
  const stored = structuredClone(DEFAULT_API_CONFIG)
  stored.comfyuiParams.configVersion = 3
  stored.comfyuiParams.timeoutSec = 600
  stored.comfyuiParams.workflowPreset = 'qwen21_3img'
  stored.comfyuiParams.workflowJson = '{"custom":true}'
  const cfg = mergeStoredConfig(stored)
  assert.equal(cfg.comfyuiParams.timeoutSec, 1800)
  assert.equal(cfg.comfyuiParams.configVersion, 4)
  assert.equal(cfg.comfyuiParams.workflowJson, '{"custom":true}')
})

test('v3 stored config: a timeout the user set themselves is preserved', () => {
  const stored = structuredClone(DEFAULT_API_CONFIG)
  stored.comfyuiParams.configVersion = 3
  stored.comfyuiParams.timeoutSec = 900
  const cfg = mergeStoredConfig(stored)
  assert.equal(cfg.comfyuiParams.timeoutSec, 900)
})
