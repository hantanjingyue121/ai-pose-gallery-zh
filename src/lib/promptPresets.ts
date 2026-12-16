import type { RecipeState } from '@/types/gallery'

/**
 * 提示词预设：一键填充正向 + 负向提示词，并联动无服装模式。
 * 新增预设只需往 PROMPT_PRESETS 里加一项；build 函数按当前配方
 * （人像发型 / 姿势名称角度）动态拼文案，未选图时用通用说法。
 */
export interface PromptPreset {
  id: string
  label: string
  description: string
  /** 套用预设时是否自动开启无服装模式 */
  noCostume: boolean
  build: (recipe: RecipeState) => { prompt: string; negativePrompt: string }
}

const NEGATIVE_BASE =
  'swollen genitalia, deformed genitalia, penis, futanari, clothes, underwear, panties, bra, blurry nipples, missing nipples, censored, mosaic, covered genitalia, hidden genitalia'
const NEGATIVE_TAIL =
  'extra limbs, deformed hands, extra fingers, plastic skin, smooth skin, airbrushed skin, doll-like, text, watermark'

function portraitClause(recipe: RecipeState): string {
  if (!recipe.portrait) {
    return '• 人物：一位成年女性，面容精致自然，肤色全身统一。不保留任何参考图中的服装与配饰，不复制姿势参考图的白模外观。'
  }
  const hairDesc =
    recipe.portrait.source === 'upload'
      ? ''
      : `（${recipe.portrait.发型名称 && recipe.portrait.发型名称 !== '标准基础款' ? recipe.portrait.标题 : recipe.portrait.发长}）`
  return `• 人物：图1中的成年女性，保持其脸型、五官、发型${hairDesc}和发色一致，肤色全身统一。不保留图1原有服装与配饰，不复制姿势参考图的白模外观。`
}

function poseClause(recipe: RecipeState, fallback: string): string {
  if (!recipe.pose) return `• 姿势：${fallback}图示只是动作示意，最终画面是真人，皮肤真实自然。`
  const poseDesc =
    recipe.pose.source === 'upload' ? '' : `（${recipe.pose.姿势名称}，${recipe.pose.角度}）`
  return `• 姿势：严格按照姿势参考图中人体模型的动作和镜头角度摆姿势${poseDesc}，身体舒展；参考图只是动作示意，最终画面是真人，皮肤真实自然。`
}

const CINEMATIC_STYLE =
  '• 风格：电影级写实摄影，落地窗前，傍晚夕阳侧光，伦勃朗光影，85mm 人像镜头，浅景深，胶片颗粒；真实皮肤毛孔与自然质感，不要磨皮、不要塑料感。人物比例协调，手部与五官自然，光影统一。'
const FULL_BODY = '• 构图：远景全身照，头到脚完整入镜，脚下留白（full body shot, head to toe, feet visible）。'
const NO_TEXT = '画面中没有任何文字、标志或水印。'
const NUDE_CLAUSE = '• 服装：完全不穿任何衣物，人物全裸出镜，身体每一处都毫无遮挡地暴露在镜头前，无内衣、无遮挡、无首饰、无任何遮掩物（completely nude, fully exposed body, nothing covering）。'
const ANATOMY_SUBTRACTIVE =
  '胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（erect nipples, clearly defined areolae, realistic color and texture）；下半身完全暴露，阴唇清晰分明、小阴唇自然可见，细节真实细腻（fully exposed genitalia, clearly defined labia, visible labia minora, detailed realistic anatomy, anatomically correct）'

export const PROMPT_PRESETS: PromptPreset[] = [
  {
    id: 'cinematic-nude-hairless',
    label: '电影感全裸·白虎版',
    description: '正面全身，耻骨区无阴毛',
    noCostume: true,
    build: (recipe) => ({
      prompt: [
        '请根据提供的参考图，生成一张完整的真实人物照片：',
        portraitClause(recipe),
        NUDE_CLAUSE,
        poseClause(recipe, '正面站立，全身舒展，双腿自然微分。'),
        `• 身体细节：${ANATOMY_SUBTRACTIVE}，耻骨区完全无阴毛、皮肤光洁（completely hairless pubic area, shaved smooth skin）。`,
        FULL_BODY,
        CINEMATIC_STYLE,
        NO_TEXT,
      ].join('\n'),
      negativePrompt: `${NEGATIVE_BASE}, pubic hair, dense pubic hair, ${NEGATIVE_TAIL}`,
    }),
  },
  {
    id: 'cinematic-nude-natural',
    label: '电影感全裸·自然版',
    description: '正面全身，保留自然阴毛',
    noCostume: true,
    build: (recipe) => ({
      prompt: [
        '请根据提供的参考图，生成一张完整的真实人物照片：',
        portraitClause(recipe),
        NUDE_CLAUSE,
        poseClause(recipe, '正面站立，全身舒展，双腿自然微分。'),
        `• 身体细节：${ANATOMY_SUBTRACTIVE}，保留自然阴毛、修剪整齐（natural pubic hair, neatly trimmed）。`,
        FULL_BODY,
        CINEMATIC_STYLE,
        NO_TEXT,
      ].join('\n'),
      negativePrompt: `${NEGATIVE_BASE}, ${NEGATIVE_TAIL}`,
    }),
  },
  {
    id: 'cinematic-nude-back',
    label: '背面大片版',
    description: '背面视角，背臀曲线与后仰张力',
    noCostume: true,
    build: (recipe) => ({
      prompt: [
        '请根据提供的参考图，生成一张完整的真实人物照片：',
        portraitClause(recipe),
        NUDE_CLAUSE,
        poseClause(recipe, '背面视角，身体后仰，双手向后撑地，背部线条舒展。'),
        '• 身体细节：背面视角，重点呈现背部线条、肩胛与脊柱沟、臀部圆润曲线和后仰的身体张力；臀部形态自然真实，皮肤光洁细腻（smooth back, natural buttocks curve, elegant arch, anatomically correct）。',
        FULL_BODY,
        CINEMATIC_STYLE,
        NO_TEXT,
      ].join('\n'),
      negativePrompt: `${NEGATIVE_BASE}, ${NEGATIVE_TAIL}`,
    }),
  },
]

export function applyPromptPreset(
  preset: PromptPreset,
  recipe: RecipeState,
): { prompt: string; negativePrompt: string; noCostume: boolean } {
  const { prompt, negativePrompt } = preset.build(recipe)
  return { prompt, negativePrompt, noCostume: preset.noCostume }
}
