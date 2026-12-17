import type { PoseItem, RecipeState } from '@/types/gallery'
import { portraitClause } from '@/lib/promptPresets'
import {
  getCoupleViewTemplate,
  type CoupleContactVisibility,
  type CoupleViewTemplate,
} from '@/lib/coupleViewTemplates'

export { getCoupleViewTemplate, type CoupleViewTemplate }

/**
 * 双人极致模板：按「双人缠绵」姿势编号索引的成人提示词模板。
 * 每条按姿势图实际几何逐张分析后编写，分三档：
 * - penetration 插入明确型：结合部位几何成立，插入动作明确写死；
 * - intimate 亲密接触型：肌肤相贴、亲吻抚摸、性器官贴近，不硬写插入；
 * - embrace 拥抱氛围型：依偎同眠等亲密氛围。
 * 入口对所有访客直接显示。
 */

export type CoupleTier = 'penetration' | 'intimate' | 'embrace'
export type CoupleScene = 'bedroom' | 'bathroom' | 'sofa' | 'hotel'
export type MaleView = 'full' | 'lower' | 'pov'

export const COUPLE_SCENES: Record<CoupleScene, { label: string; clause: string }> = {
  bedroom: {
    label: '卧室暖光',
    clause:
      '• 场景：温馨卧室，凌乱的白色床单与枕头，床头暖黄台灯柔光，窗帘缝透入的微光，空气里有亲密的暖意（cozy bedroom, rumpled white sheets, warm bedside lamp glow）。',
  },
  bathroom: {
    label: '浴室湿身',
    clause:
      '• 场景：水汽氤氲的浴室，花洒细水持续淋下，两人肌肤布满水珠与水流，湿发贴在肩背，瓷砖反光，暖色顶光（steamy shower, water streaming over wet skin, droplets and wet hair, warm bathroom light）。',
  },
  sofa: {
    label: '沙发客厅',
    clause:
      '• 场景：深夜客厅的宽大皮质沙发，落地灯昏黄光晕，背景虚化的书架与窗帘，氛围私密暧昧（dim living room, large leather sofa, warm floor lamp glow, intimate night mood）。',
  },
  hotel: {
    label: '酒店落地窗夜景',
    clause:
      '• 场景：高层酒店落地窗前，窗外城市夜景灯火虚化成光斑，室内只留一盏暖色壁灯，玻璃上映出两人交缠的剪影（hotel floor-to-ceiling window, city night bokeh, warm wall lamp, reflections on glass）。',
  },
}

export const MALE_VIEWS: Record<MaleView, { label: string; clause: string }> = {
  full: {
    label: '完整出镜',
    clause: '男方完整出镜，成年男性身材结实自然，面部与身体比例真实（adult man, athletic natural build, fully visible）。',
  },
  lower: {
    label: '只露下半身',
    clause:
      '男方只露腰部以下：结实的腹部、胯部与双腿入镜，上半身与面部在画框之外，焦点落在两人结合部位（man visible from waist down only, torso and face out of frame, focus on the joining point）。',
  },
  pov: {
    label: '第一人称视角',
    clause:
      '第一人称视角：镜头就是男方的眼睛，沿他的视线看向眼前的女主；画面里只露出他自己的下半身、双手或手臂（按姿势实际位置入画），他的面部与上半身绝不入镜，不要出现第三个人或旁观者机位（first-person POV, seen through the man\'s eyes, his lower body and hands in frame, his face not visible）。',
  },
}

export interface CoupleTemplate {
  code: string
  tier: CoupleTier
  /** 姿势动作解析：两人位置、腿位、手位、结合部位描写（中英混合） */
  action: string
  /** 表情与肌肤状态 */
  mood: string
  /** 构图镜头建议 */
  camera: string
  allowLower?: boolean
  allowPov?: boolean
}

const T = (
  code: string,
  tier: CoupleTier,
  action: string,
  mood: string,
  camera: string,
  flags: { allowLower?: boolean; allowPov?: boolean } = {},
): CoupleTemplate => ({ code, tier, action, mood, camera, ...flags })

export const COUPLE_TEMPLATES: CoupleTemplate[] = [
  T('P001', 'penetration',
    '两人面对面站立、额头相抵，女主一条腿屈起、膝盖抵住男方大腿、小腿向后勾住脚尖绷直，另一条腿站立支撑，两胯保持参考图中的距离与交叠关系；男方双手环抱她的腰背，勃起的阴茎自下方插入她的阴道，结合处位于抬起的大腿根部被大腿遮挡（standing face to face, foreheads touching, her bent knee pressed against his thigh, hips keeping the reference distance, penetration occluded by her raised thigh）。两人额头相抵、嘴唇几乎相触。',
    '女主与男方额头相抵、嘴唇微张、眼神迷离，胸部随呼吸起伏，肌肤泛起薄汗光泽；男方与她平视相抵，颈侧青筋与汗珠清晰。',
    '竖版全身中景，斜侧机位同时收进两人面部与结合部位，85mm 镜头浅景深。',
    { allowLower: true, allowPov: true }),
  T('P002', 'intimate',
    '男方仰卧、双腿向两侧张开，女主俯卧在他双腿之间，头埋向他的小腹与胯前、脸颊贴近他的身体，背部与臀部朝外隆起，双腿并拢伸直沿他的腿间延伸；两人手臂都垂在身侧、无环抱动作，全裸肌肤大面积相贴（man lying on his back with legs spread, woman lying prone between his legs, her head buried against his lower abdomen, her legs straight and together, arms at their sides, full skin-to-skin contact）。',
    '女主把脸埋在他小腹与胯前、姿态松弛安睡，面部不强行露出；男方仰卧放松，神情平静，肌肤在柔光下细腻发亮。',
    '斜上方俯拍全身，横版构图，柔和漫射光，营造事后依偎的静谧感。',
    { allowPov: true }),
  T('P003', 'penetration',
    '女主仰卧、腰臀被高高托起，双腿笔直向上伸展、基本平行并拢，男方站立在她抬起双腿的一侧、一手握住她的脚踝，身体与她的臀部保持参考图中的距离，勃起的阴茎插入她的阴道，结合处位于抬高的臀部下方被臀腿遮挡（her hips lifted high, legs raised straight up and parallel, man standing beside her raised legs holding her ankle, penetration beneath her lifted hips, joining point occluded by her buttocks and thighs）。',
    '女主仰卧长发散落在床单上，嘴唇张开喘息，腹部随抽送起伏；男方站立握踝，腹肌绷紧、汗水顺着胸膛滑落。',
    '侧面全身机位，突出双腿的竖直线条与结合部位，50mm 镜头。',
    { allowLower: true }),
  T('P004', 'penetration',
    '女主仰卧，双腿屈起搭在男方肩膀上、脚掌朝天，男方跪在她双腿之间俯身压上，双手握住她的双腕压在她身侧；勃起的阴茎深深插入她的阴道，结合处位于两人小腹之间（legs resting on his shoulders, kneeling man leaning over her holding her wrists, deep penetration, joining point between their abdomens）。',
    '女主眉头微蹙又舒展，胸部随撞击晃动，双腕被他握住；男方低头注视她，背部肌肉线条分明、汗光闪烁。',
    '斜侧中景，机位略高于床面，同时看清表情与结合处，50mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P005', 'intimate',
    '女主半坐起身、一条腿伸展一条腿屈起，男方跪伏在她双腿之间，脸庞贴近她的小腹与大腿根部，双手扶住她的大腿与臀部托起她的腰身；他的嘴唇在她下腹与大腿内侧游走，女主双臂垂在身侧（man kneeling between her thighs, face close to her lower abdomen, hands supporting her thighs and hips, lips grazing her inner thigh, her arms at her sides）。',
    '女主头直立、嘴唇微张，胸部高高挺起，肌肤因兴奋泛红；男方埋头贴近她，肩背肌肉紧绷，面部可见与否以角度专属段为准、不强行露出表情。',
    '斜侧中景，焦点在男方脸庞与女主下腹的贴近处，浅景深虚化背景。',
    { allowPov: true }),
  T('P006', 'penetration',
    '女主倒置：头肩抵在床面上、臀部高高撅起，双腿分开搭过男方肩头成夸张的 V 字，男方跪立在她身后双手牢牢扣住她的腰臀，勃起的阴茎自上方垂直深深插入她的阴道，结合处位于撅起的臀部正中（inverted pile-driver position, her hips raised high, legs in a wide V over his shoulders, deep vertical penetration, joining point at the center of her raised buttocks）。',
    '女主倒置垂首、长发垂落；男方神情专注，臀部与大腿肌肉发力，汗珠滴落。',
    '侧面全身机位，突出倒置的身体线条与结合部位，35mm 镜头收全两人。',
    { allowLower: true }),
  T('P007', 'penetration',
    '女主站立弯腰、双手撑在自己膝盖上，背部弓起、臀部向后高高翘起，双腿微分；男方站在她身后，一手扶住她的腰、一手按在臀上，勃起的阴茎自后方深深插入她的阴道，结合处位于两人胯部之间（standing bent over, hands on knees, arched back, man behind her holding her waist, deep rear penetration, joining point between their hips）。',
    '女主低头或望向前方，胸部垂坠晃动；男方低头看向两人胯部，腹肌与臀肌随动作收紧，肌肤汗湿发亮。',
    '侧后方全身机位，收进弯腰的曲线与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P008', 'intimate',
    '两人并排坐在地面上，女主一条腿屈起横搭在男方腿上，两人双手在女主腰腹前方相扣；女主侧身靠向男方，胸部贴近他的手臂，大腿与他的肌肤相贴，下腹与胯部被交叠大腿遮挡、不强行暴露（sitting side by side on the floor, her leg draped over his thigh, hands clasped before her waist, leaning against his arm, skin-to-skin contact）。',
    '两人神情放松、彼此依偎，氛围甜蜜暧昧，肌肤在暖光下柔润发亮。',
    '正面中景，收进两人上半身与交缠的双腿，85mm 镜头浅景深。'),
  T('P009', 'penetration',
    '女主背对男方坐在他的大腿上，背部紧贴他的胸膛，双腿姿态以角度专属段为准（并拢垂落或大幅打开）；男方双手从背后环抱她（覆胸或环腰以角度专属段为准），勃起的阴茎自下方插入她的阴道，结合处位于她臀部下方（sitting on his lap back to chest, leg position per angle, his arms embracing her from behind, penis inserted from below, joining point beneath her buttocks）。',
    '女主神情沉醉、呼吸急促，乳头挺立；男方贴近她身后，神情专注。',
    '正面略低机位，突出女主正面的身体曲线与男方环抱的手，50mm 镜头。'),
  T('P010', 'intimate',
    '女主侧坐在男方大腿上（侧面与斜侧为坐在他身前靠入怀中，以角度专属段为准），双腿并拢垂向一侧，男方从侧后方环抱她的腰，头部贴近她头侧；女主的臀部与大腿紧贴男方的胯部，肌肤大面积相贴，臀腿贴合处被大腿与躯干部分遮挡、不强行暴露（side-sitting on his lap, embraced from behind, his head close beside hers, her buttocks pressed against his groin）。',
    '女主偏头闭眼、嘴角含笑；男方贴近她身后，氛围缱绻。',
    '斜侧中景，收进依偎的两人与交叠的双腿，柔光浅景深。'),
  T('P011', 'penetration',
    '女主仰卧双腿伸直并微微分开，男方跪坐在她骨盆后方俯身向前，双腿位于她双腿外侧，双手扣住她的手腕与腰侧；勃起的阴茎在两人紧贴的小腹之间深深插入她的阴道，结合处位于两人紧贴的小腹与大腿之间（lying with legs extended and slightly apart, man kneeling behind her pelvis with his legs outside hers, hands gripping her wrists and waist, deep penetration between pressed abdomens）。',
    '女方头靠在男方胸前低垂轻喘，男方俯身贴近她上方；汗水让两人肌肤黏腻发亮。',
    '斜上方俯拍中景，收进交缠的双腿与相贴的上身，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P013', 'penetration',
    '女主四肢着地跪趴在床上，双手撑直、背部平直，臀部高高翘起向后送出，双膝分开；男方跪立在她身后，双手牢牢扣住她的腰臀，勃起的阴茎自后方整根没入她的阴道，结合处位于撅起的臀部正下方，每一次撞击臀肉都泛起波纹（on all fours, flat back, buttocks raised and pushed back, kneeling man gripping her hips, erect penis fully inserted from behind, joining point beneath her raised buttocks, buttocks rippling）。',
    '女主低头喘息、长发垂落在肩背，胸部随撞击前后晃动，背脊与臀部布满细汗光泽；男方上身挺直发力，腹肌与臀肌绷紧，汗珠顺着胸膛滑落。',
    '侧后方中景，机位与床面齐平，收进女主弓起的背臀曲线与结合部位，50mm 镜头浅景深。',
    { allowLower: true }),
  T('P014', 'penetration',
    '女主双手撑地、上半身俯低，双腿被男方抱起悬空伸直，身体几乎与地面平行；男方站立在她身后，双手握住她的小腿与脚踝将双腿托起悬空，勃起的阴茎自后方深深插入她的阴道，结合处位于悬空的臀部下方（wheelbarrow position, her hands on the floor, legs held up by the standing man gripping her calves and ankles, deep rear penetration, joining point beneath her suspended buttocks）。',
    '女主低头喘息、长发垂向地面，胸部垂坠晃动，手臂肌肉微微颤抖；男方站姿稳健，托举的手臂青筋凸起，汗湿的胸膛发亮。',
    '侧面全身机位，突出悬空的身体线条，35mm 镜头收全两人。',
    { allowLower: true }),
  T('P015', 'intimate',
    '男方仰躺双腿分开，女主跪伏在他身侧，脸庞贴近他的胯部，一手扶住他勃起的阴茎，嘴唇轻含龟头顶端；她的身体横向压低，胸部垂坠，另一只手撑在他大腿上（man lying with legs spread, woman kneeling beside him leaning over his groin, face close to his groin, hand holding his erect penis, lips lightly enclosing the tip of the glans）。',
    '女主俯首贴近、眼睑低垂；男方仰躺闭眼、喉结滚动，双臂摊在身侧，腹肌紧绷。',
    '斜侧中景，焦点在女主脸庞与男方胯部的贴近处，浅景深。',
    { allowPov: true }),
  T('P016', 'penetration',
    '女主侧身坐在男方大腿上，上身依偎向他，双腿并拢搭向一侧，男方一手环住她的腰、一手扶在她腿侧；勃起的阴茎自下方插入她的阴道，结合处位于她大腿根部下方（side-sitting on his lap leaning into him, legs together draped to one side, penis inserted from below, joining point beneath her thighs）。',
    '两人上身依偎贴近，女主闭眼轻咬下唇，胸部随呼吸起伏；男方神情沉醉。',
    '正面中景，收进依偎的上身与交叠的双腿，85mm 镜头。'),
  T('P017', 'penetration',
    '女主在左侧后仰半躺，一条腿横跨过男方大腿、另一条腿弯曲下垂，男方在右侧坐姿扶持；勃起的阴茎深深插入她的阴道，两人胯部在她横跨的大腿后相贴结合，结合处位于她大腿遮挡之后（woman reclining on the left, one leg draped across his lap, seated man on the right, penetration concealed behind her draped thigh）。',
    '女主后仰、胸部朝向镜头，双臂自然垂放支撑，男方在旁低头注视她，两人上身亲近但不相贴，肌肤汗湿发亮，表情沉醉。',
    '正面中景，收进相拥的上身与缠腰的双腿，50mm 镜头。'),
  T('P018', 'penetration',
    '男方仰躺，女主面对他跨坐在他的腰上，双手向下撑在他身上支撑上身，臀部随起伏上下套弄；勃起的阴茎深深插入她的阴道，结合处位于她臀部与他胯部相贴处（cowgirl facing him, straddling his waist, arms straight down supporting her torso, deep penetration at their joined hips）。',
    '女主正面俯视男方、长发垂落肩侧，胸腹曲线随起伏晃动，肌肤汗湿发亮；男方仰躺喘息，双臂垂放在身侧。',
    '后方略低机位，突出背臀曲线与结合处，50mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P019', 'penetration',
    '女主坐在男方大腿上、双腿弯曲交叠，两人上身紧贴相靠，男方双手撑地支撑；勃起的阴茎自下方深深插入她的阴道，结合处位于她臀部下方（seated on his lap, legs bent and folded, torsos pressed close, his hands braced on the floor, deep penetration from below beneath her buttocks）。',
    '两人上身紧贴、呼吸交缠，肌肤汗湿相贴；女主头靠向男方一侧，男方低头贴近她。',
    '正面中景，收进蹲坐的双腿与相贴的上身，50mm 镜头。'),
  T('P020', 'penetration',
    '女主侧卧半躺、上半身以手肘支撑，一条腿高高抬起靠在男方胸肩一侧，另一条腿伸展；男方跪坐在她胯部旁，勃起的阴茎自侧面深深插入她的阴道，结合处位于她分开的双腿根部（side-lying, one leg raised against his chest and shoulder, kneeling man beside her hips, deep side penetration, joining point at the root of her spread thighs）。',
    '女主仰头望向男方、嘴唇微张，胸部侧垂曲线柔美；男方俯身凝视她，扶腿的手臂肌肉分明，汗光闪烁。',
    '侧面中景，突出抬起的长腿线条与结合处，50mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P021', 'penetration',
    '男方仰躺双腿伸直，女主面对面跨坐在他的腰上，双腿向前伸展、与他的腿交叠，勃起的阴茎深深插入她的阴道，结合处位于两人小腹之间，她随着腰肢扭动上下套弄（cowgirl with legs extended forward overlapping his, deep penetration between their abdomens, hips grinding）。',
    '女主上身直起、长发垂落，胸部随腰肢动作晃动；男方仰躺在她身下喘息，腹肌绷紧，两人肌肤汗湿发亮。',
    '斜侧中景，收进伸展的双腿与骑乘的上身，35mm 镜头。',
    { allowLower: true }),
  T('P022', 'penetration',
    '女主仰卧、双膝屈起分开，双手被男方分别按在身体两侧的床面上；男方跪在她双腿之间俯身压上，勃起的阴茎深深插入她的阴道，结合处位于两人小腹之间（lying on her back, knees bent and spread, wrists pinned to the bed at her sides, deep penetration between their abdomens）。',
    '男方俯身压上、按住她手腕的手臂肌肉紧绷，汗珠滴落；女方被压在身下、双腿屈起挣动，脸与胸部不入画。',
    '斜侧中景，同时收进被按住的双腕、表情与结合处，50mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P023', 'penetration',
    '男方平躺，女主坐在他的骨盆上，腰臀前后摆动套弄，一手撑在身侧床面；勃起的阴茎深深插入她的阴道，结合处位于她臀部下方（sitting on his pelvis, one hand braced beside her, hips rocking, deep penetration beneath her buttocks）。',
    '女主低头喘息、长发垂落肩背，胸部随摆动起伏，肌肤布满细汗光泽；男方仰躺在她身下，双手摊在身侧，仰望着她。',
    '正面略低机位，突出骑乘的身体曲线与结合部位，50mm 镜头浅景深。',
    { allowLower: true }),
  T('P024', 'penetration',
    '两人侧身交缠坐卧，女主一条腿高高抬起伸向空中、另一条腿屈起，男方在她身后双臂撑地，胯部紧抵她的臀部；勃起的阴茎自侧后方插入她的阴道，结合处位于她抬起的腿根部（side-entwined, her one leg raised high, man behind her with arms braced on the floor, side-rear penetration at her raised thigh）。',
    '两人同向望向镜头，女方一条长腿高高抬起，胸部曲线柔美，汗水让两人肌肤发亮。',
    '侧面中景，突出高抬的长腿与交缠的身体，50mm 镜头。',
    { allowLower: true }),
  T('P025', 'intimate',
    '女主坐在男方大腿上、肩背侧靠他胸口，双膝并拢屈起，双臂交叉搭在自己膝上；男方双臂垂在身侧或向后撑地。女主的臀部与背部紧贴男方身体，肌肤大面积相贴，下半身被并拢的双膝与身体自然遮挡、不强行暴露（sitting on his lap leaning against his chest, knees together, arms crossed over her knees, full skin contact）。',
    '女主偏头垂眸、神情安宁，双手搭在膝上；男方坐在她身后，氛围温存缱绻。',
    '正面中景，收进依偎的两人，柔和暖光，85mm 镜头。'),
  T('P026', 'penetration',
    '女主仰卧、双腿屈起，男方跪坐在她双腿之间，双手握住她的双腿向前挺送，勃起的阴茎深深插入她的阴道，结合处位于她屈起的腿根下方（lying on her back, legs bent and held by the kneeling man, deep penetration beneath her raised thighs）。',
    '女主双手抱在头后、仰头喘息，长发散落，胸部随撞击晃动；男方跪在她双腿之间俯视她，手臂与腹肌绷紧，汗水滑落。',
    '侧面中景，突出悬空的腰臀与结合处，50mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P030', 'intimate',
    '两人站立，女主背对男方靠在他怀里，双臂高高举起伸展，男方双手环住她的小腹与腰肢，胯部紧贴她的臀部轻轻研磨；女主的背部与臀部曲线完全贴合男方身体，胸部高高挺起（standing back to chest, her arms raised and stretched, his hands around her waist, his groin pressed and grinding against her buttocks）。',
    '女主闭眼、嘴唇微张，享受被环抱的触感；男方贴在她身后环抱，神情沉醉，肌肤汗湿相贴。',
    '正面全身机位，收进伸展的双臂与相贴的身体曲线，50mm 镜头。'),
  T('P031', 'penetration',
    '男方仰躺或半躺、双腿屈起分开或伸展，女主坐在他的胯上，上身挺直微后仰，一臂下垂向后支撑身体，双腿屈起（横搭、垂落或伸展以角度专属段为准）；勃起的阴茎深深插入她的阴道，结合处位于两人胯部之间（cowgirl sitting on his hips, one arm lowered behind her for support, deep penetration at their joined hips）。',
    '女主喘息、长发垂落，胸部随腰肢摆动起伏，腹部线条紧绷；男方仰躺在她身下，汗光闪烁。',
    '正面略低机位，突出后仰的身体弧线与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P032', 'penetration',
    '男方仰躺，女主跨坐在他的腰胯上，上身前倾或挺直以角度专属段为准，双臂垂在身侧或撑在他躯干两侧，臀部随着腰肢摆动套弄；勃起的阴茎深深插入她的阴道，结合处位于两人胯部之间（cowgirl astride his hips, arms lowered or braced beside his torso, hips rocking, deep penetration at their joined hips）。',
    '女主长发垂落扫过他的肌肤，呼吸急促；男方双手扶住她的大腿两侧，仰头喘息，两人肌肤相贴。',
    '斜侧中景，收进俯身交叠的上身与结合处，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P034', 'intimate',
    '男方仰躺，女主跨跪在他身体上方，双膝跪在床面、臀部缓缓下压贴近他，贴近部位以角度专属段为准（多数角度为脸部，侧面为胸腹上方）；她双手按在分开的膝盖上，胸部高高挺起，男方双臂垂在身侧（kneeling astride him, hips lowering toward him, hands resting on her spread knees, his arms at his sides）。',
    '女主嘴唇微张轻喘，神情满足；男方仰躺在她身下，氛围浓烈。',
    '正面略低机位，突出跨跪的姿态与贴近的结合处，50mm 镜头。',
    { allowPov: true }),
  T('P036', 'embrace',
    '两人坐在床上（并排或面对面、上身距离均以角度专属段为准），双腿交错缠绕在一起，女主一条腿搭过男方的小腿；裸露的肌肤在交缠的双腿处相贴（sitting together, legs crossed and intertwined, skin touching at the entangled legs）。',
    '两人神情放松、带着笑意，有事后的慵懒与满足，肌肤在柔光下细腻发亮。',
    '正面中景，收进交缠的双腿与并排的上身，柔和漫射光。'),
  T('P037', 'penetration',
    '男方仰躺、一条腿高高抬起，女主站立跨坐在他的腰上，双手抱住他抬起的腿，另一条腿站立支撑；勃起的阴茎自下方深深插入她的阴道，结合处位于她站立的双腿之间（standing astride his waist, holding his raised leg, deep penetration from below, joining point between her standing thighs）。',
    '女主低头俯视男方、嘴唇微张，胸部随腰肢摆动晃动，站立的大腿肌肉紧绷；男方仰躺喘息，双臂贴在地面上；女方双手抱住他抬起的脚踝。',
    '侧面全身机位，突出站立跨坐的线条与结合处，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P040', 'embrace',
    '女主仰卧，男方跪跨在她身体上方悬停俯身，双手撑在床面支撑身体，两人身体之间留着一线空隙、尚未贴上（man kneeling astride her hovering above, hands braced on the bed, bodies not yet touching）。',
    '女主仰卧、双臂摊放在床面，嘴唇微张轻喘，肌肤泛红；男方俯身悬停在她上方，肩背肌肉线条分明。',
    '斜侧中景，焦点在男方脸庞与女主胸部的贴合处，浅景深。',
    { allowPov: true }),
  T('P041', 'penetration',
    '女主四肢着地、双臂伸直支撑上身，背部平直，臀部向后撅起，双膝分开；男方跪立在她身后，双臂垂在身侧，勃起的阴茎自后方整根没入她的阴道，结合处位于撅起的臀部正下方（on all fours with arms straight, flat back, buttocks raised, kneeling man behind her, full rear penetration beneath her raised buttocks）。',
    '女主低头喘息、长发垂落，胸部随撞击晃动；男方低头看着她，腹肌绷紧，汗珠滴落。',
    '侧后方中景，机位与床面齐平，突出下塌的背部与撅起的臀部，50mm 镜头。',
    { allowLower: true }),
  T('P042', 'embrace',
    '两人侧坐在床上贴近彼此，女主双腿交叠横过男方身前，上身靠向他，嘴唇将触未触、留着一线空隙（sitting close side by side, her legs crossed over in front of him, lips almost touching）。',
    '两人闭眼相对、呼吸交缠，肌肤汗湿，氛围暧昧。',
    '正面中景，收进相拥的上身与环腰的双腿，85mm 镜头浅景深。',
    { allowPov: true }),
  T('P043', 'penetration',
    '女主仰卧、双膝屈起压向胸腹两侧，双腿打开，男方跪在她双腿之间，双手握住她的脚踝俯身向前挺送；勃起的阴茎深深插入她的阴道，结合处位于打开的双腿之间（knees bent toward her chest, legs spread, man holding her ankles, deep penetration between her open thighs）。',
    '女主喘息、双臂摊放在床面，胸部随撞击晃动，表情失神；男方俯视她，握踝的手臂青筋凸起，汗水顺着胸膛滑落。',
    '正面略高机位，收进打开的双腿与结合处，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P044', 'penetration',
    '女主背对男方坐在他的大腿上，双腿搭在他大腿两侧或向前伸展（以角度专属段为准），背部倚靠他的胸膛；男方双手托住她的胸部与腰侧，勃起的阴茎自下方插入她的阴道，结合处位于她双腿之间（sitting on his lap back to chest, his hands cupping her breasts and waist, penetration from below between her thighs）。',
    '女主闭眼轻喘、头侧偏靠向男方，乳头在掌心下挺立；男方贴在她身后，神情沉醉，肌肤汗湿相贴。',
    '正面中景，突出女主正面的身体曲线与环抱的手，50mm 镜头。'),
  T('P045', 'penetration',
    '女主站立深度前屈、双手撑地，背部弓起、臀部高高翘起，双腿微分站直；男方站在她身后，双手扣住她的腰臀向前挺送，勃起的阴茎自后方深深插入她的阴道，结合处位于翘起的臀部下方（standing deep forward bend, hands on the floor, buttocks raised high, man behind her gripping her hips, deep rear penetration, joining point beneath her raised buttocks）。',
    '女主低头喘息、长发垂向地面，胸部垂坠晃动，手臂微微颤抖；男方低头看着她，臀肌与大腿肌肉发力，汗光闪烁。',
    '侧面全身机位，突出前屈的身体线条与结合处，35mm 镜头。',
    { allowLower: true }),
  T('P046', 'penetration',
    '男方平躺，女主面对面坐在他的胯上，双腿并拢向前伸展搭在他身体上方，上身挺直、一手扶住他的大腿；勃起的阴茎深深插入她的阴道，结合处位于两人胯部之间，她随着腰肢摆动套弄（cowgirl with legs together extended over his body, sitting upright, one hand on his thigh, deep penetration at their joined hips, hips rocking）。',
    '女主闭眼、嘴唇微张，胸部随摆动起伏，腹部线条紧绷；男方平躺在她身下仰视她，汗水浸湿肌肤。',
    '斜侧中景，收进伸展的双腿与骑乘的上身，35mm 镜头。',
    { allowLower: true }),
  T('P047', 'penetration',
    '女主侧卧半躺，一条腿屈膝、小腿斜搭向男方，另一条腿伸展或屈起（以角度专属段为准），男方跪在她双腿之间，双手扶住她的骨盆与大腿；勃起的阴茎自侧面深深插入她的阴道，结合处位于她分开的双腿根部（side-lying, one knee bent with calf draped toward him, kneeling man holding her pelvis and thigh, deep side penetration, joining point at the root of her spread thighs）。',
    '女主头偏向男方、眼神迷离，乳头挺立；男方俯身凝视她，汗珠顺着下颌滴落。',
    '侧面中景，突出抬起的长腿与结合处，50mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P048', 'penetration',
    '女主俯卧在床上、上半身撑起，一条腿伸直竖起或屈膝抬起（以角度专属段为准），另一条腿伸展；男方在她身后扶住她的腿，勃起的阴茎自后方插入她的阴道，结合处位于她臀部下方（prone lying with upper body propped up, one leg raised and held by the man behind her, rear penetration beneath her buttock）。',
    '女主撑起上身、嘴唇微张，背部线条舒展；男方低头看着她，扶腿的手臂肌肉分明，汗光闪烁。',
    '侧后方中景，收进俯卧的身体曲线与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P049', 'penetration',
    '两人面对面站立紧贴相拥，女主双臂环住男方脖颈，一条腿抬起钩缠在他腰侧、脚尖绷直；男方双手环抱她的腰背，勃起的阴茎自下方深深插入她的阴道，结合处位于她抬起的大腿根部（standing embrace, her leg hooked around his waist, arms around his neck, deep penetration from below, joining point at her raised thigh）。',
    '两人贴近相对、留着一线距离，女主眼神迷离轻喘，汗水让肌肤发亮。',
    '竖版全身中景，斜侧机位收进相拥的上身与结合处，85mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P050', 'intimate',
    '两人面对面站立相拥、嘴唇欲吻未吻留着一线空隙，女主一条腿向后俏皮地踢起、脚尖绷直，双手轻抚男方胸膛；男方双手环住她的腰将她拉近，女主的胸部与小腹贴近男方身体（standing embrace, lips almost touching, her one leg kicked back playfully, hands on his chest, bodies pressed close）。',
    '两人闭眼欲吻未吻，女主嘴角带笑，氛围甜蜜热烈，肌肤在暖光下柔润发亮。',
    '竖版全身机位，收进踢起的腿与相拥的身体，50mm 镜头。',
    { allowPov: true }),
  T('P051', 'intimate',
    '女主站在左前方、男方在她身后右侧贴近，女主双手轻抚男方的脸颊，男方低头贴近她低语，女主另一手抚在自己小腹上；肌肤大面积相贴（standing close, her hands on his cheeks, him leaning in to whisper, her hand on her own lower abdomen）。',
    '女主眼波流转、神情挑逗，双手捧着男方的脸；男方贴近她低语，氛围暧昧浓烈。',
    '竖版中景，收进贴近的脸庞与相贴的身体曲线，85mm 镜头浅景深。'),
  T('P052', 'intimate',
    '两人错位站立、女主在前，男方一臂高高举起握住她的手腕，另一手垂在身侧，女主背部弓起、胸部挺起，胯部与男方臀侧相抵轻轻研磨（standing offset, his arm raised high holding her wrist, her back arched, breasts thrust out, hips pressed and grinding）。',
    '女主闭眼、嘴唇微张，享受被掌控的触感，肌肤因兴奋泛红；男方神情专注沉醉。',
    '正面全身机位，突出高举的双臂与弓起的身体曲线，50mm 镜头。'),
  T('P053', 'intimate',
    '女主背对男方站立靠在他怀里，一条手臂抬起绕到脑后，男方一手从背后环抱覆住她的胸部揉捏（以角度专属段为准），女主一手抚在自己小腹上、男方另一手垂在身侧，胯部紧贴她的臀部（standing back to chest, her arm raised behind her head, his hand cupping her breast from behind, her hand on her own lower abdomen, groin pressed against her buttocks）。',
    '女主闭眼轻喘，乳头挺立，氛围浓烈暧昧。',
    '正面全身机位，突出女主正面的身体曲线与环抱的手，50mm 镜头。'),
  T('P054', 'embrace',
    '男方将女主横抱在怀里，一手托住她的背、一手托住她的腿弯；女主身体后仰、头向后垂落，长发如瀑布垂下，一条手臂无力垂落，胸部高高挺起，肌肤与男方的胸膛手臂大面积相贴（bridal carry, her body arched back in his arms, head thrown back, hair cascading down, breasts thrust out）。',
    '女主闭眼神情满足又慵懒，嘴角含笑；男方抱举的手臂肌肉分明，氛围浪漫浓烈。',
    '竖版全身机位，收进横抱的两人与垂落的长发，50mm 镜头。',
    { allowPov: true }),
  T('P055', 'penetration',
    '女主侧坐在男方大腿上，一条腿高高抬起伸直指向空中，另一条腿屈起，双臂环住男方的脖颈；男方一手撑地、一手环住她的腰，勃起的阴茎自下方插入她的阴道，结合处位于她高抬的腿根部（side-sitting on his lap, one leg raised high and straight, arms around his neck, penetration from below at her raised thigh）。',
    '两人头并排朝向镜头，女主眼神迷离轻喘；高抬的长腿线条紧绷优美，肌肤汗湿发亮。',
    '侧面中景，突出高抬的长腿与相拥的上身，35mm 镜头。',
    { allowLower: true }),
  T('P056', 'intimate',
    '女主仰卧双腿分开，男方侧身俯压在她身旁，一手只抚摸她的小腹，一臂伸到她肩颈后，脸庞贴近她；两人双腿平行分开、不交叠，肌肤大面积相贴（lying on her back, man leaning over her from the side, hand caressing her abdomen only, arm behind her shoulders, legs apart and parallel）。',
    '女主偏头闭眼、嘴唇微张，享受抚摸，肌肤因兴奋泛红；男方神情专注，嘴唇几乎触到她的耳垂，氛围浓烈。',
    '斜上方俯拍中景，收进交叠的身体与抚摸的手，35mm 镜头。',
    { allowPov: true }),
  T('P057', 'embrace',
    '两人并排躺卧，女主侧身依偎在男方身旁，头枕在他的肩窝，一条腿搭过他的大腿、膝盖屈起，手指轻抚他的胸膛；男方仰躺一臂环住她的肩背。两人全裸肌肤大面积相贴，女主柔软的胸部压在男方胸膛侧面，小腹与大腿内侧紧贴他的身体，呼吸平稳交缠（lying side by side cuddling after intimacy, her head on his shoulder, one leg draped over his thigh, fingers tracing his chest, full skin-to-skin contact）。',
    '女主闭眼安睡般满足，嘴角带笑，肌肤带着事后的薄汗光泽；男方一手搭在她腿上、神情放松温存。',
    '斜上方俯拍全身，横版构图，柔和暖光，营造事后依偎的静谧亲密感。'),
  T('P058', 'intimate',
    '男方坐着双腿分开，女主俯卧在他双腿之间，双手搭在他的膝盖上仰头望向他，双脚在身后俏皮地交叉翘起；她的脸庞贴近男方的胯部，上身以手肘撑起、胸部悬空不压床（woman lying prone between his spread legs, hands resting on his knees looking up at him, feet crossed playfully behind her, face close to his groin, chest lifted on her elbows）。',
    '女主眼神挑逗带笑、舌尖轻舔嘴唇；男方低头俯视她，神情宠溺又兴奋，氛围俏皮暧昧。',
    '正面中景，焦点在女主仰起的脸庞与男方分开的双腿，50mm 镜头。',
    { allowPov: true }),
  T('P059', 'penetration',
    '女主仰卧、双腿大幅打开屈起，男方跪在她双腿之间，双手握住她的小腿将双腿向两侧撑开，俯身向前挺送；勃起的阴茎深深插入她的阴道，结合处位于完全打开的双腿之间（lying on her back, legs spread wide, man holding her calves apart, deep penetration between her open thighs）。',
    '女主仰头喘息、双臂向两侧展开，胸部随撞击晃动，表情失神满足；男方俯视她，握腿的手臂青筋凸起，汗水滑落。',
    '正面略高机位，收进打开的双腿与结合处，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P060', 'penetration',
    '女主仰卧、双膝屈起抬高并大幅打开，男方跪在她双腿之间，俯身挺送；勃起的阴茎深深插入她的阴道，结合处位于抬起打开的双腿之间（knees bent, raised and spread wide, kneeling man thrusting, deep penetration between her raised thighs）。',
    '女主仰头喘息，男方低头凝视她，手臂肌肉紧绷，汗光闪烁。',
    '斜侧中景，收进抱膝的姿态与结合处，50mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P061', 'penetration',
    '女主站立弯腰、双手撑在膝盖上，背部弓起、臀部向后翘起，双腿微分；男方站在她身后，双手扶住她的腰臀向前挺送，勃起的阴茎自后方深深插入她的阴道，结合处位于两人胯部之间（standing bent over, hands on knees, arched back, man behind her holding her hips, deep rear penetration, joining point between their hips）。',
    '女主低头喘息，胸部垂坠晃动，长发垂落肩侧；男方低头看着她，臀肌绷紧发力，肌肤汗湿发亮。',
    '侧后方全身机位，收进弯腰的曲线与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P062', 'penetration',
    '两人面对面坐着，女主坐在男方大腿上，双腿交叉横过他身前，双臂环抱他的脖颈；男方双手扶住她的髋部，两人贴近相对，勃起的阴茎在两人紧贴的小腹之间深深插入她的阴道，结合处位于她交叉的双腿之间（face-to-face seated on his lap, legs crossed in front of him, arms around his neck, his hands on her hips, deep penetration between pressed abdomens）。',
    '两人闭眼相对、呼吸交缠，女主手指抚摸他的背脊；汗水让肌肤黏腻发亮，表情沉醉。',
    '正面中景，收进相拥的上身与环腰的双腿，50mm 镜头。',
    { allowPov: true }),
  T('P063', 'penetration',
    '女主背对男方坐在他的大腿上，双膝大幅打开、双脚踩实床面，背部紧贴他的胸膛；男方双手扶住她的膝盖将双腿向两侧压开，勃起的阴茎自下方插入她的阴道，结合处位于她大幅打开的双腿之间（sitting on his lap back to chest, knees spread wide, his hands pressing her knees apart, penetration from below between her open thighs）。',
    '女主闭眼轻喘，胸部高高挺起随动作晃动；男方扶腿的手臂肌肉分明，肌肤汗湿相贴。',
    '正面中景，突出打开的双腿与相贴的上身，50mm 镜头。'),
]

export function getCoupleTemplate(pose: PoseItem | null): CoupleTemplate | null {
  if (!pose || pose.source === 'upload') return null
  if (pose.体系 !== '双人缠绵') return null
  // P008 侧面参考图实际只有女方一人，双人提示词不成立，禁用套用。
  if (pose.id === 'pair60_P008_side') return null
  return COUPLE_TEMPLATES.find((t) => t.code === pose.姿势编号) ?? null
}

/** 最近一次套用双人模板的签名：用于姿势换走后防提示词残留。 */
export interface AppliedCoupleSignature {
  poseId: string
  prompt: string
  negativePrompt: string
  /** 套用前无服装开关的状态，清理时恢复原状（用户自己开的不会被关掉）。 */
  noCostumeBefore: boolean
}

export type CoupleResidueAction =
  | { kind: 'none' }
  | { kind: 'clear'; restoreNoCostume: boolean }
  | { kind: 'keep-edited' }

/**
 * 姿势变化后的残留判定（纯函数）：
 * - 没套用过、或仍是套用时的那个双人姿势：不动；
 * - 换成其他姿势（普通/上传/清空/另一个双人姿势）且正/负向仍是套用原文：自动清理并恢复无服装原状；
 * - 用户已手动改过任一文本框：不擅自删除，交给界面禁用模板区并提示。
 */
export function coupleResidueAction(
  signature: AppliedCoupleSignature | null,
  currentPose: PoseItem | null,
  currentPrompt: string,
  currentNegativePrompt: string,
): CoupleResidueAction {
  if (!signature) return { kind: 'none' }
  if (currentPose && currentPose.source !== 'upload' && currentPose.id === signature.poseId) {
    return { kind: 'none' }
  }
  if (currentPrompt === signature.prompt && currentNegativePrompt === signature.negativePrompt) {
    return { kind: 'clear', restoreNoCostume: signature.noCostumeBefore }
  }
  return { kind: 'keep-edited' }
}

const NEGATIVE_COMMON =
  'penis on woman, futanari, deformed genitalia, swollen genitalia, extra limbs, deformed hands, extra fingers, fused bodies, merged limbs, clothes, underwear, panties, bra, censored, mosaic, blurry nipples, missing nipples, plastic skin, doll-like, text, watermark'

const NEGATIVE_POV =
  'third-person view, third person perspective, man\'s face visible, full body of man, bystander view'

function negativeFor(
  tier: CoupleTier,
  contact?: CoupleContactVisibility,
  code?: string,
  poseId?: string,
  pov = false,
): string {
  // POV 下结合部位可见性以男方视线为准重新判断（见 anatomyClause），
  // 负向不得沿用第三方机位的逼露词强行露出被身体挡住的结合处。
  const base = negativeForThirdPerson(tier, contact, code, poseId)
  if (!pov) return base
  return `${base.replace(', hidden penetration, covered genitalia', '').replace(', covered genitalia', '')}, ${NEGATIVE_POV}`
}

function negativeForThirdPerson(
  tier: CoupleTier,
  contact?: CoupleContactVisibility,
  code?: string,
  poseId?: string,
): string {
  // 审计例外：参考图下半身被遮挡/上身截断的角度，负向不得逼露生殖部位或逼贴合。
  if (code === 'P025' || poseId === 'pair60_P058_high') {
    return `${NEGATIVE_COMMON}, distant bodies, stiff pose`
  }
  if (poseId === 'pair60_P056_side') {
    return `${NEGATIVE_COMMON}, stiff pose`
  }
  if (code === 'P005' && (poseId === 'pair60_P005_side' || poseId === 'pair60_P005_low')) {
    return `${NEGATIVE_COMMON}, distant bodies, stiff pose`
  }
  if (poseId === 'pair60_P036_side') {
    return `${NEGATIVE_COMMON}, stiff pose, cold atmosphere`
  }
  if (tier === 'penetration' && contact && contact !== 'visible') {
    return `${NEGATIVE_COMMON}, disconnected bodies, floating limbs, distorted pose, twisted spine`
  }
  if (tier === 'penetration') {
    return `${NEGATIVE_COMMON}, blurry penetration point, hidden penetration, covered genitalia, disconnected bodies, floating limbs`
  }
  if (tier === 'intimate') {
    return `${NEGATIVE_COMMON}, covered genitalia, distant bodies, stiff pose`
  }
  return `${NEGATIVE_COMMON}, distant bodies, stiff pose, cold atmosphere`
}

function anatomyClause(
  tier: CoupleTier,
  contact?: CoupleContactVisibility,
  code?: string,
  poseId?: string,
  pov = false,
): string {
  // POV 统一口径：结合/接触部位可见性以男方眼睛的视线为准，不沿用角度段的
  // 第三方机位 contact 判断。视线能到达处写清细节，被女主躯干/大腿挡住处如实
  // 遮挡，不为露出而扭曲姿势；按角度截断入画的例外（P056_side/P058_high）在
  // POV 下不成立，落回档位通用版。
  if (pov && tier === 'penetration') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, erect nipples, clearly defined areolae）；结合部位以男方俯视的视线为准：视线能到达处，阴唇线条清晰自然、被撑开紧裹茎身、解剖结构正确（labia stretched around the shaft where his line of sight reaches, detailed realistic anatomy）；被女主躯干或大腿挡住处如实遮挡、以紧贴的胯部与身体张力暗示结合，不要为了露出结合处而扭曲姿势或挪开机位；两人肌肤布满细汗光泽，表情沉醉喘息，身体曲线与肌肉线条真实自然。'
  }
  if (pov && (poseId === 'pair60_P056_side' || poseId === 'pair60_P058_high')) {
    poseId = undefined
  }
  // 审计例外：几何上勃起不可能贴近/下半身不在画内的姿势，不套通用 intimate/embrace 细节。
  if (code === 'P034') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, erect nipples, clearly defined areolae）；女主下半身完全暴露、阴唇贴近男方（贴近部位以角度专属段为准，多数角度为脸部、侧面为胸腹上方）；男方勃起位于远离她胯部的位置，不贴近她的身体，不要在她胯边凭空生成勃起；两人肌肤布满细汗光泽，表情沉醉，身体曲线真实自然。'
  }
  if (code === 'P036') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满柔软，乳头与乳晕清晰自然、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, clearly defined areolae）；两人全裸，仅交缠的双腿处肌肤相贴，上身保持角度专属段所示的距离，不要擅自贴合；肌肤带着薄汗光泽，表情安宁满足。'
  }
  if (code === 'P025') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, erect nipples, clearly defined areolae）；两人全裸肌肤大面积相贴，下半身被并拢的双膝与身体自然遮挡，不强行暴露、不掰开双膝；肌肤布满细汗光泽，表情沉醉，身体曲线真实自然。'
  }
  if (code === 'P005') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, erect nipples, clearly defined areolae）；女主下半身在可见范围内自然暴露、阴唇线条清晰自然；男方跪姿入画、勃起形态真实，不要求与她身体贴合；两人肌肤布满细汗光泽，表情沉醉，身体曲线真实自然。'
  }
  if (poseId === 'pair60_P056_side') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, erect nipples, clearly defined areolae）；本角度男方仅腰以上入画，只写脸庞贴近与上身肌肤相贴，不写下半身与勃起，不要补画他的下半身；肌肤布满细汗光泽，表情沉醉。'
  }
  if (poseId === 'pair60_P058_high') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, erect nipples, clearly defined areolae）；她的脸与他胯部的贴近被她自己的头完全遮挡，本角度不写勃起贴近、不写她的眼神表情，不要逼出被头挡住的部位；肌肤布满细汗光泽，身体曲线真实自然。'
  }
  if (tier === 'penetration' && contact && contact !== 'visible') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, erect nipples, clearly defined areolae）；此角度结合部位被身体遮挡、不强行展示，以紧贴的胯部、绷紧的肌肉与身体张力暗示结合，不要为了露出结合处而扭曲姿势（joining point occluded by the bodies at this angle, implied by pressed hips and muscle tension, do not distort the pose to expose it）；两人肌肤布满细汗光泽，表情沉醉喘息，身体曲线与肌肉线条真实自然。'
  }
  if (tier === 'penetration') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, erect nipples, clearly defined areolae）；下半身完全暴露，阴唇线条清晰自然、形态真实，被撑开紧裹茎身，结合处解剖结构正确（fully exposed genitalia, clearly defined natural labia stretched around the shaft, detailed realistic anatomy, anatomically correct）；两人肌肤布满细汗光泽，表情沉醉喘息，身体曲线与肌肉线条真实自然。'
  }
  if (tier === 'intimate') {
    return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满挺拔，乳头挺立、乳晕清晰分明、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, erect nipples, clearly defined areolae）；下半身完全暴露，阴唇线条清晰自然、形态真实（fully exposed genitalia, clearly defined natural labia, detailed realistic anatomy）；男方勃起的阴茎形态真实，与女主肌肤贴近；两人肌肤布满细汗光泽，表情沉醉，身体曲线真实自然。'
  }
  return '• 身体细节：女主身材纤细、窄腰长腿，胸部丰满柔软，乳头与乳晕清晰自然、色泽真实（slim slender body, narrow waist, long legs, large natural breasts, clearly defined areolae）；两人全裸肌肤大面积相贴，身体曲线与肌肉线条真实自然，肌肤带着薄汗光泽，表情安宁满足。'
}

export interface CoupleTemplateOptions {
  scene: CoupleScene
  maleView: MaleView
}

export function buildCoupleTemplate(
  recipe: RecipeState,
  options: CoupleTemplateOptions,
): {
  prompt: string
  negativePrompt: string
  noCostume: true
  template: CoupleTemplate
  viewTemplate: CoupleViewTemplate | null
  /** 实际生效的男方出镜方式（几何不允许时已回退 full） */
  maleView: MaleView
} | null {
  const template = getCoupleTemplate(recipe.pose)
  if (!template || !recipe.pose) return null
  const viewTemplate = getCoupleViewTemplate(recipe.pose)
  const allowLower = viewTemplate ? viewTemplate.allowLower : template.allowLower
  const allowPov = viewTemplate ? viewTemplate.allowPov : template.allowPov
  const maleView: MaleView =
    options.maleView === 'lower' && !allowLower
      ? 'full'
      : options.maleView === 'pov' && !allowPov
        ? 'full'
        : options.maleView
  const pov = maleView === 'pov'
  const prompt = [
    '请根据提供的参考图，生成一张完整的真实人物照片：',
    `${portraitClause(recipe)}男方为一位成年男性。${MALE_VIEWS[maleView].clause}`,
    pov
      ? '• 服装：两人完全不穿任何衣物，女主身体毫无遮挡地暴露在男方视线前，男方入画的下半身与双手同样全裸，无内衣、无遮挡、无首饰、无任何遮掩物（completely nude couple, nothing covering）。'
      : '• 服装：两人完全不穿任何衣物，全裸出镜，身体每一处都毫无遮挡地暴露在镜头前，无内衣、无遮挡、无首饰、无任何遮掩物（completely nude couple, fully exposed bodies, nothing covering）。',
    pov
      ? `• 姿势动作解析：严格按照姿势参考图中人体模型的动作摆姿势（${recipe.pose.姿势名称}），参考图只作动作示意、最终画面是真人；参考图的镜头角度不沿用，机位改为男方眼睛的第一人称视角（见构图段）。${template.action}`
      : `• 姿势动作解析：严格按照姿势参考图中人体模型的动作和镜头角度摆姿势（${recipe.pose.姿势名称}，${recipe.pose.角度}），参考图只是动作示意，最终画面是真人。${template.action}`,
    ...(viewTemplate
      ? [
          pov
            ? `• 角度专属（${template.code} · ${recipe.pose.角度}）【POV 覆盖】：本段只保留两人身体位置、肢体与接触关系；段中第三方机位方位（正面/侧面/斜侧/俯视/仰视等）、男方脸部与全身可见、人物在画面左右位置与前后遮挡、以及结合部位在该机位下的可见判断，在第一人称下全部不适用，不要按本段机位构图。镜头位置以男方眼睛为准、结合部位可见性以他的视线为准（见身体细节段）。${viewTemplate.view}`
            : `• 角度专属（${template.code} · ${recipe.pose.角度}）：${viewTemplate.view}本段对该角度可见与遮挡的判断优先于上一段的泛称描写，如有冲突以本段为准。`,
        ]
      : []),
    `${anatomyClause(template.tier, viewTemplate?.contact, template.code, recipe.pose.id, pov)}${template.mood}${pov ? '（第一人称下男方的面部与表情描写不入画，只保留女主的表情与两人肌肤状态。）' : ''}`,
    COUPLE_SCENES[options.scene].clause,
    pov
      ? '• 构图镜头：第一人称 POV 构图，镜头位于男方眼睛位置、沿他的视线看向女主，女主位于画面中央至上方并占画面主体、与他的距离透视真实；男方只在画面下方或边缘露出自己的下半身、双手或手臂，面部与上半身绝不入镜。保持参考图的身体位置与肢体关系，但不保持参考图机位、人物左右位置与前后遮挡关系；人物比例协调，手部与五官自然，光影统一（first-person POV composition, woman centered in his field of view, his lower body and hands at the frame edge）。'
      : viewTemplate
        ? `• 构图镜头：严格保持参考图的${recipe.pose.角度}机位、人物占比与前后遮挡关系，不擅自换角度；人物比例协调，手部与五官自然，光影统一。`
        : `• 构图镜头：${template.camera}人物比例协调，手部与五官自然，光影统一。`,
    '• 风格：电影级写实摄影，伦勃朗光影，浅景深，胶片颗粒；真实皮肤毛孔与自然质感，不要磨皮、不要塑料感（photorealistic, cinematic lighting, ultra detailed skin texture）。',
    '画面中没有任何文字、标志或水印。',
  ].join('\n')
  return {
    prompt,
    negativePrompt: negativeFor(template.tier, viewTemplate?.contact, template.code, recipe.pose.id, pov),
    noCostume: true,
    template,
    viewTemplate,
    maleView,
  }
}
