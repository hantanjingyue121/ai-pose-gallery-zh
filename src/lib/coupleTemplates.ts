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
      '第一人称视角：镜头即男方的眼睛，只看见他自己的下半身与眼前的女主，代入感极强（first-person POV from the man\'s perspective, his lower body in frame）。',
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
    '两人面对面站立紧贴，女主一条腿高高抬起钩住男方大腿、脚尖绷直，另一条腿站立支撑；男方双手环抱她的腰背将她拉近，勃起的阴茎自下方深深插入她的阴道，结合处被抬起的大腿根部衬得清晰可见（standing face to face, her raised leg hooked around his thigh, erect penis deeply penetrating her vagina from below, visible penetration point）。两人额头相抵、嘴唇几乎相触。',
    '女主仰头微张嘴唇、眼神迷离，胸部随呼吸起伏，肌肤泛起薄汗光泽；男方低头凝视她，颈侧青筋与汗珠清晰。',
    '竖版全身中景，斜侧机位同时收进两人面部与结合部位，85mm 镜头浅景深。',
    { allowLower: true }),
  T('P002', 'embrace',
    '两人并排躺卧，女主侧身依偎、头枕在男方胸口，一条腿搭过他的大腿，双腿自然交缠；男方一臂环住她的肩背。两人全裸肌肤大面积相贴，女主柔软的胸部压在男方胸膛上，小腹与大腿内侧紧贴他的身体（lying side by side cuddling, her head on his chest, legs intertwined, full skin-to-skin contact）。',
    '女主闭眼安睡般满足，嘴角带笑；男方下巴轻抵她的发顶，神情放松，肌肤在柔光下细腻发亮。',
    '斜上方俯拍全身，横版构图，柔和漫射光，营造事后依偎的静谧感。'),
  T('P003', 'penetration',
    '女主仰卧、腰臀被高高托起，双腿笔直向天花板伸展成 V 字，男方站立在她双腿之间、一手握住她的脚踝，胯部紧抵她的臀部，勃起的阴茎垂直深深插入她的阴道，结合处在抬高的臀部下方一览无余（her hips lifted high, legs raised in a V, standing man holding her ankle, erect penis penetrating deeply, penetration point fully visible）。',
    '女主仰头长发散落在床单上，嘴唇张开喘息，腹部随抽送起伏；男方俯视她，腹肌绷紧、汗水顺着胸膛滑落。',
    '侧面全身机位，突出双腿的竖直线条与结合部位，50mm 镜头。',
    { allowLower: true }),
  T('P004', 'penetration',
    '女主仰卧，双腿屈起搭在男方肩膀上、脚掌朝天，男方跪在她双腿之间俯身压上，双手撑在她身侧；勃起的阴茎深深插入她的阴道，阴唇被撑开紧裹茎身，结合处在两人小腹之间清晰可见（legs resting on his shoulders, kneeling man leaning over her, deep penetration, labia stretched around the shaft, visible joining point）。',
    '女主双手抓紧床单、眉头微蹙又舒展，胸部随撞击晃动；男方低头吻向她的颈侧，背部肌肉线条分明、汗光闪烁。',
    '斜侧中景，机位略高于床面，同时看清表情与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P005', 'intimate',
    '女主半坐起身、一条腿伸展一条腿屈起，男方跪伏在她双腿之间，脸庞贴近她的小腹与大腿根部，双手扶住她的腰臀；他的嘴唇在她下腹与大腿内侧游走，鼻尖几乎触到她的阴唇，女主的手指插入他的发间（man kneeling between her thighs, face close to her lower abdomen, lips grazing her inner thigh, her fingers in his hair）。',
    '女主仰头闭眼、嘴唇微张，胸部高高挺起，肌肤因兴奋泛红；男方神情专注沉醉，肩背肌肉紧绷。',
    '斜侧中景，焦点在男方脸庞与女主下腹的贴近处，浅景深虚化背景。',
    { allowPov: false }),
  T('P006', 'penetration',
    '女主倒置：头肩抵在床面上、臀部高高撅起，双腿分开搭过男方肩头成夸张的 V 字，男方跪立在她身后双手牢牢扣住她的腰臀，勃起的阴茎自上方垂直深深插入她的阴道，结合处在撅起的臀部正中暴露无遗（inverted pile-driver position, her hips raised high, legs in a wide V over his shoulders, deep vertical penetration, joining point fully exposed）。',
    '女主脸颊贴着床单、表情失神又满足，长发垂落；男方俯视结合处，臀部与大腿肌肉发力，汗珠滴落。',
    '侧面全身机位，突出倒置的身体线条与结合部位，35mm 镜头收全两人。',
    { allowLower: true }),
  T('P007', 'penetration',
    '女主站立弯腰、双手撑在自己膝盖上，背部弓起、臀部向后高高翘起，双腿微分；男方站在她身后，一手扶住她的腰、一手按在臀上，勃起的阴茎自后方深深插入她的阴道，结合处在两人胯部之间清晰可见（standing bent over, hands on knees, arched back, man behind her holding her waist, deep rear penetration, visible penetration point）。',
    '女主回头望向男方、眼波流转，胸部垂坠晃动；男方低头看着结合处，腹肌与臀肌随动作收紧，肌肤汗湿发亮。',
    '侧后方全身机位，收进弯腰的曲线与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P008', 'intimate',
    '两人并排坐在床边，女主一条腿屈起搭在男方大腿上，两人十指相扣放在她腿上；女主侧身靠向男方，裸露的胸部贴着他的手臂，大腿内侧与他的肌肤相贴（sitting side by side, her leg draped over his thigh, fingers interlaced, her breast pressed against his arm, skin-to-skin contact）。',
    '两人相视而笑、额头轻碰，氛围甜蜜暧昧，肌肤在暖光下柔润发亮。',
    '正面中景，收进两人上半身与交缠的双腿，85mm 镜头浅景深。'),
  T('P009', 'penetration',
    '女主背对男方坐在他的大腿上，双腿分开搭在他膝盖外侧，背部紧贴他的胸膛；男方双手从背后环抱、掌心覆住她丰满的胸部揉捏，勃起的阴茎自下方插入她的阴道，结合处在她分开的双腿之间若隐若现又清晰可辨（sitting on his lap back to chest, legs spread over his knees, his hands cupping her breasts, penis inserted from below, penetration point visible between her thighs）。',
    '女主仰头靠在男方肩上、闭眼轻喘，乳头在掌心下挺立；男方下巴抵着她的发顶，神情沉醉。',
    '正面略低机位，突出女主正面的身体曲线与男方环抱的手，50mm 镜头。'),
  T('P010', 'intimate',
    '女主侧坐在男方大腿上，双腿并拢垂向一侧，男方从侧后方环抱她的腰，脸庞埋进她的颈窝；女主的臀部与大腿紧贴男方的胯部，胸部被他的手臂环托，肌肤大面积相贴（side-sitting on his lap, embraced from behind, his face buried in her neck, her buttocks pressed against his groin）。',
    '女主偏头闭眼、嘴角含笑，手指轻抚男方的手臂；男方闭眼深嗅她的发香，氛围缱绻。',
    '斜侧中景，收进依偎的两人与交叠的双腿，柔光浅景深。'),
  T('P011', 'penetration',
    '女主仰卧双腿伸直、与男方的腿交叠缠绕，男方跪坐在她双腿之间俯身向前，双手与她十指相扣按在床面上；勃起的阴茎在两人紧贴的小腹之间深深插入她的阴道，结合处被交叠的大腿衬得格外醒目（lying with legs extended and intertwined, man kneeling between her thighs, fingers interlaced, deep penetration between pressed abdomens）。',
    '两人额头相抵、四目相对，女主嘴唇微张轻喘，胸部压在男方胸膛上变形；汗水让两人肌肤黏腻发亮。',
    '斜上方俯拍中景，收进交缠的双腿与相贴的上身，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P013', 'penetration',
    '女主四肢着地跪趴在床上，双手撑直、背部下塌成优美的弧线，臀部高高翘起向后送出，双膝分开；男方跪立在她身后，双手牢牢扣住她的腰臀，勃起的阴茎自后方整根没入她的阴道，阴唇被撑开紧紧裹住茎身，结合处在撅起的臀部正下方清晰可见，每一次撞击臀肉都泛起波纹（on all fours, arched back, buttocks raised and pushed back, kneeling man gripping her hips, erect penis fully inserted from behind, labia stretched tightly around the shaft, penetration point clearly visible, buttocks rippling）。',
    '女主回头望向镜头与男方，眼神迷离、嘴唇张开喘息，长发垂落在肩背，胸部随撞击前后晃动，背脊与臀部布满细汗光泽；男方低头盯着结合处，腹肌与臀肌绷紧发力，汗珠顺着胸膛滑落。',
    '侧后方中景，机位与床面齐平，收进女主弓起的背臀曲线与结合部位，50mm 镜头浅景深。',
    { allowLower: true }),
  T('P014', 'penetration',
    '女主双手撑地、上半身俯低，双腿被男方抱起悬空伸直，身体几乎与地面平行；男方站立在她身后，双手托住她的大腿，勃起的阴茎自后方深深插入她的阴道，结合处在悬空的臀部下方暴露无遗（wheelbarrow position, her hands on the floor, legs held up by the standing man, deep rear penetration, joining point fully exposed）。',
    '女主仰头喘息、长发垂向地面，胸部垂坠晃动，手臂肌肉微微颤抖；男方站姿稳健，托举的手臂青筋凸起，汗湿的胸膛发亮。',
    '侧面全身机位，突出悬空的身体线条，35mm 镜头收全两人。',
    { allowLower: true }),
  T('P015', 'intimate',
    '男方仰躺双腿分开，女主跪伏在他双腿之间，脸庞贴近他的胯部，一手扶住他勃起的阴茎，嘴唇几乎触到龟头；她的臀部高高翘起，胸部垂坠，另一只手撑在他大腿上（woman kneeling between his spread legs, face close to his groin, hand holding his erect penis, lips almost touching the glans, buttocks raised）。',
    '女主抬眼望向男方、眼神挑逗，舌尖轻舔嘴唇；男方仰头闭眼、喉结滚动，一手插入她的发间，腹肌紧绷。',
    '斜侧中景，焦点在女主脸庞与男方胯部的贴近处，浅景深。',
    { allowPov: true }),
  T('P016', 'penetration',
    '女主侧身坐在男方大腿上，背部倚靠他的胸膛，双腿交叠搭放，男方一手环住她的腰、一手扶着她的膝盖；勃起的阴茎自下方插入她的阴道，结合处藏在她交叠的大腿根部、随她扭动腰肢时隐时现（side-sitting on his lap leaning against his chest, legs crossed over his, penis inserted from below, penetration point glimpsed at her crossed thighs）。',
    '两人脸庞贴近、鼻尖相触，女主闭眼轻咬下唇，胸部随呼吸起伏；男方侧头吻她的耳垂，神情沉醉。',
    '正面中景，收进依偎的上身与交叠的双腿，85mm 镜头。'),
  T('P017', 'penetration',
    '两人面对面坐着，女主双腿缠上男方的腰、脚踝在他背后交扣，男方双手托住她的臀部；勃起的阴茎在两人紧贴的小腹之间深深插入她的阴道，结合处被她缠腰的双腿衬得清晰可见（face-to-face seated, her legs wrapped around his waist, ankles locked behind him, deep penetration between pressed abdomens, visible joining point）。',
    '两人额头相抵、呼吸交缠，女主双臂环住男方脖颈，胸部压在他胸膛上；汗水让肌肤黏腻发亮，表情沉醉。',
    '正面中景，收进相拥的上身与缠腰的双腿，50mm 镜头。',
    { allowPov: true }),
  T('P018', 'penetration',
    '男方仰躺，女主背对他跨坐在他的腰上，双膝跪在床面、双手撑在他大腿上，臀部随着起伏上下套弄；勃起的阴茎深深插入她的阴道，结合处在她圆润臀部下方随每一次落下清晰可见，阴唇紧裹茎身（reverse cowgirl, back to camera, straddling his waist, buttocks rising and falling, deep penetration visible beneath her buttocks, labia gripping the shaft）。',
    '女主回头望向男方、长发垂落背脊，背部线条与臀部曲线在光线下起伏，肌肤汗湿发亮；男方双手扶住她的腰臀，仰头喘息。',
    '后方略低机位，突出背臀曲线与结合处，50mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P019', 'penetration',
    '女主背对男方蹲坐在他的大腿上，双脚踩实床面、膝盖弯曲分开，背部紧贴他的胸膛；男方双手扶住她的腰，勃起的阴茎自下方深深插入她的阴道，结合处在她蹲坐的臀部下方清晰可见（squatting on his lap back to chest, feet planted, knees bent and spread, deep penetration from below, visible joining point）。',
    '女主仰头靠在男方肩上、闭眼轻喘，胸部随蹲起动作晃动，大腿肌肉紧绷；男方侧头吻她的颈侧，汗水浸湿两人相贴的肌肤。',
    '正面中景，收进蹲坐的双腿与相贴的上身，50mm 镜头。'),
  T('P020', 'penetration',
    '女主侧卧半躺、上半身以手肘支撑，一条腿高高抬起搭在男方肩膀上，另一条腿伸展；男方跪在她双腿之间，一手扶住她抬起的腿，勃起的阴茎自侧面深深插入她的阴道，结合处在她分开的双腿根部清晰可见（side-lying, one leg raised onto his shoulder, kneeling man holding her leg, deep side penetration, visible penetration point）。',
    '女主仰头望向男方、嘴唇微张，胸部侧垂曲线柔美；男方俯身凝视她，扶腿的手臂肌肉分明，汗光闪烁。',
    '侧面中景，突出抬起的长腿线条与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P021', 'penetration',
    '男方仰躺双腿伸直，女主面对面跨坐在他的腰上，双腿沿着他的身体两侧伸展、脚背绷直，双手撑在他胸口；勃起的阴茎深深插入她的阴道，结合处在两人小腹之间清晰可见，她随着腰肢扭动上下套弄（cowgirl with legs extended along his body, hands on his chest, deep penetration, visible joining point, hips grinding）。',
    '女主俯视男方、长发垂落扫过他的胸膛，胸部随动作晃动，表情沉醉；男方双手扶住她的腰，仰头喘息，腹肌绷紧。',
    '斜侧中景，收进伸展的双腿与骑乘的上身，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P022', 'penetration',
    '女主仰卧、双膝屈起分开，双腕被男方交叠按在头顶上方；男方跪在她双腿之间俯身压上，勃起的阴茎深深插入她的阴道，结合处在两人小腹之间清晰可见，阴唇被撑开紧裹茎身（lying on her back, knees bent and spread, wrists pinned above her head, deep penetration, labia stretched around the shaft）。',
    '女主仰头喘息、眼神迷离，胸部高高挺起随撞击晃动；男方低头凝视她，按住她手腕的手臂肌肉紧绷，汗珠滴落在她肌肤上。',
    '斜侧中景，同时收进被按住的双腕、表情与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P023', 'penetration',
    '男方半躺倚靠，女主面对面跨坐在他的腰上，双膝跪在床面、双手向后撑住床面，腰臀前后摆动套弄；勃起的阴茎深深插入她的阴道，结合处在她分开的双腿之间清晰可见，阴唇随着起落紧紧裹住茎身（face-to-face cowgirl, kneeling astride his waist, hands braced behind her, hips rocking, deep penetration clearly visible between her spread thighs, labia gripping the shaft）。',
    '女主仰头闭眼、嘴唇张开喘息，长发垂落肩背，丰满胸部随摆动起伏，肌肤布满细汗光泽；男方双手扶住她的腰臀，仰视她沉醉的表情。',
    '正面略低机位，突出骑乘的身体曲线与结合部位，50mm 镜头浅景深。',
    { allowLower: true, allowPov: true }),
  T('P024', 'penetration',
    '两人侧身交缠坐卧，女主一条腿高高抬起伸向空中、另一条腿屈起，男方从侧后方环抱她的腰，胯部紧抵她的臀部；勃起的阴茎自侧后方插入她的阴道，结合处在她抬起的腿根部清晰可见（side-entwined, her one leg raised high, man behind her holding her waist, side-rear penetration visible at her raised thigh）。',
    '女主回头与男方鼻尖相触、眼神迷离，胸部侧垂曲线柔美；男方一手抚上她的胸部，汗水让两人肌肤发亮。',
    '侧面中景，突出高抬的长腿与交缠的身体，50mm 镜头。',
    { allowLower: true }),
  T('P025', 'intimate',
    '女主背对男方坐在他双腿之间，背部倚靠他的胸膛，双膝并拢屈起；男方双臂环抱她的腰，下巴抵在她肩头。女主的臀部与背部紧贴男方身体，胸部被他的手臂环托，肌肤大面积相贴（sitting between his legs back to chest, embraced around the waist, her back and buttocks pressed against him, full skin contact）。',
    '女主偏头闭眼、神情安宁满足，手指轻抚男方的手臂；男方闭眼深嗅她的发香，氛围温存缱绻。',
    '正面中景，收进依偎的两人，柔和暖光，85mm 镜头。'),
  T('P026', 'penetration',
    '女主仰卧、腰臀被男方双手高高抱起，双腿屈起缠在男方腰侧；男方跪立在她双腿之间，托住她的臀部向前挺送，勃起的阴茎深深插入她的阴道，结合处在悬空的臀部下方一览无余（her hips lifted high in his hands, legs wrapped around his waist, kneeling man thrusting, deep penetration beneath her suspended buttocks）。',
    '女主双手抓紧床单、仰头喘息，长发散落，胸部随撞击晃动；男方俯视结合处，托举的手臂与腹肌绷紧，汗水滑落。',
    '侧面中景，突出悬空的腰臀与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P030', 'intimate',
    '两人站立，女主背对男方靠在他怀里，双臂高高举起伸展，男方双手环住她的小腹与腰肢，胯部紧贴她的臀部轻轻研磨；女主的背部与臀部曲线完全贴合男方身体，胸部高高挺起（standing back to chest, her arms raised and stretched, his hands around her waist, his groin pressed and grinding against her buttocks）。',
    '女主仰头闭眼、嘴唇微张，享受被环抱的触感；男方低头吻她的颈侧，神情沉醉，肌肤汗湿相贴。',
    '正面全身机位，收进伸展的双臂与相贴的身体曲线，50mm 镜头。'),
  T('P031', 'penetration',
    '男方半躺倚靠、双腿屈起，女主面对面跨坐在他的腰上，身体后仰、双手向后撑住他的膝盖，双腿分开屈起；勃起的阴茎深深插入她的阴道，结合处在她分开的双腿之间清晰可见（cowgirl leaning back, hands braced on his raised knees, deep penetration visible between her spread thighs）。',
    '女主仰头喘息、长发垂落，胸部随腰肢摆动起伏，腹部线条紧绷；男方双手扶住她的腰，仰视她，汗光闪烁。',
    '正面略低机位，突出后仰的身体弧线与结合处，50mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P032', 'penetration',
    '男方仰躺，女主俯身跨坐在他的腰上，双手撑在他胸口两侧，脸庞贴近他的胸膛，臀部随着腰肢摆动套弄；勃起的阴茎深深插入她的阴道，结合处在两人小腹之间清晰可见（prone cowgirl, leaning over his chest, hands braced beside him, hips rocking, deep penetration between pressed abdomens）。',
    '女主抬眼望向男方、嘴唇微张，胸部压在他胸膛上变形，长发垂落扫过他的肌肤；男方双手抚摸她的背臀，仰头喘息。',
    '斜侧中景，收进俯身交叠的上身与结合处，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P034', 'intimate',
    '男方仰躺，女主跨跪在他的脸部上方，双膝跪在床面、臀部缓缓下压，阴唇几乎贴上他的嘴唇；她双手撑在身侧，胸部高高挺起，男方双手扶住她的大腿（facesitting, kneeling astride his face, her labia almost touching his lips, his hands holding her thighs）。',
    '女主低头俯视男方、眼神挑逗满足，嘴唇微张轻喘；男方仰头沉醉，手指陷入她大腿的肌肤，氛围浓烈。',
    '正面略低机位，突出跨跪的姿态与贴近的结合处，50mm 镜头。',
    { allowPov: true }),
  T('P036', 'embrace',
    '两人并排坐在床上，双腿交错缠绕在一起，女主一条腿搭过男方的小腿；两人上身微微靠向彼此，裸露的肌肤在交缠的双腿处相贴，胸部与肩臂若即若离（sitting side by side, legs crossed and intertwined, skin touching at the entangled legs）。',
    '两人相视而笑、神情放松，带着事后的慵懒与满足，肌肤在柔光下细腻发亮。',
    '正面中景，收进交缠的双腿与并排的上身，柔和漫射光。'),
  T('P037', 'penetration',
    '男方仰躺、一条腿高高抬起，女主站立跨坐在他的腰上，双手抱住他抬起的腿，另一条腿站立支撑；勃起的阴茎自下方深深插入她的阴道，结合处在她站立的双腿之间清晰可见（standing astride his waist, holding his raised leg, deep penetration from below, visible joining point between her standing thighs）。',
    '女主低头俯视男方、嘴唇微张，胸部随腰肢摆动晃动，站立的大腿肌肉紧绷；男方仰头喘息，双手扶住她的脚踝与腰。',
    '侧面全身机位，突出站立跨坐的线条与结合处，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P040', 'intimate',
    '女主仰卧双腿伸展，男方跪在她身侧俯身压下，脸庞埋进她的胸前亲吻吮吸乳头，一手抚摸她的大腿内侧；女主的胸部被他的嘴唇含住变形，另一侧乳头挺立（man kneeling beside her, face buried in her breast, lips sucking her nipple, hand caressing her inner thigh）。',
    '女主仰头闭眼、手指插入男方发间，嘴唇张开轻喘，肌肤因兴奋泛红；男方神情专注沉醉，肩背肌肉线条分明。',
    '斜侧中景，焦点在男方脸庞与女主胸部的贴合处，浅景深。'),
  T('P041', 'penetration',
    '女主跪趴在床上、胸部贴近床面，背部深深下塌，臀部高高撅起，双膝分开；男方跪立在她身后，双手扣住她的腰臀，勃起的阴茎自后方整根没入她的阴道，结合处在撅起的臀部正下方清晰可见，臀肉随撞击泛起波纹（chest down ass up, deep arched back, buttocks raised high, kneeling man gripping her hips, full rear penetration, buttocks rippling with each thrust）。',
    '女主脸颊贴着床单、回头望向男方，眼神失神满足，长发散落，胸部压在床面上；男方低头盯着结合处，腹肌臀肌绷紧，汗珠滴落。',
    '侧后方中景，机位与床面齐平，突出下塌的背部与撅起的臀部，50mm 镜头。',
    { allowLower: true }),
  T('P042', 'intimate',
    '两人面对面盘腿而坐，女主坐在男方大腿上，双腿环住他的腰，双臂环抱他的脖颈；男方双手环住她的背腰，两人额头相抵、嘴唇相触深吻，女主的胸部紧压在男方胸膛上，小腹与胯部紧密相贴（face-to-face seated embrace, her legs around his waist, arms around his neck, deep kiss, breasts pressed against his chest, pelvises pressed together）。',
    '两人闭眼沉醉于深吻，手指抚摸彼此的背脊，肌肤汗湿黏腻，呼吸急促交缠。',
    '正面中景，收进相拥的上身与环腰的双腿，85mm 镜头浅景深。',
    { allowPov: true }),
  T('P043', 'penetration',
    '女主仰卧、双膝被压至肩膀两侧，双腿大幅打开，男方跪在她双腿之间，双手握住她的脚踝将双腿压开，俯身向前挺送；勃起的阴茎深深插入她的阴道，结合处在完全打开的双腿之间暴露无遗，阴唇被撑开紧裹茎身（knees pressed to her shoulders, legs spread wide, man holding her ankles, deep penetration fully exposed between her open thighs, labia stretched around the shaft）。',
    '女主仰头喘息、双手抓紧床单，胸部随撞击晃动，表情失神；男方俯视结合处，握踝的手臂青筋凸起，汗水顺着胸膛滑落。',
    '正面略高机位，收进打开的双腿与结合处，35mm 镜头。',
    { allowLower: true }),
  T('P044', 'penetration',
    '女主背对男方坐在他的大腿上，双腿向前伸展分开，背部倚靠他的胸膛；男方一手环抱揉捏她的胸部、一手扶住她的腰，勃起的阴茎自下方插入她的阴道，结合处在她伸展分开的双腿之间清晰可见（sitting on his lap back to chest, legs extended and spread, his hand cupping her breast, penetration from below visible between her extended thighs）。',
    '女主仰头靠在男方肩上、闭眼轻喘，乳头在掌心下挺立；男方侧头吻她的耳垂，神情沉醉，肌肤汗湿相贴。',
    '正面中景，突出女主正面的身体曲线与环抱的手，50mm 镜头。'),
  T('P045', 'penetration',
    '女主站立深度前屈、双手撑地，背部弓起、臀部高高翘起，双腿微分站直；男方站在她身后，双手扣住她的腰臀向前挺送，勃起的阴茎自后方深深插入她的阴道，结合处在翘起的臀部下方清晰可见（standing deep forward bend, hands on the floor, buttocks raised high, man behind her gripping her hips, deep rear penetration, visible joining point）。',
    '女主仰头喘息、长发垂向地面，胸部垂坠晃动，手臂微微颤抖；男方低头看着结合处，臀肌与大腿肌肉发力，汗光闪烁。',
    '侧面全身机位，突出前屈的身体线条与结合处，35mm 镜头。',
    { allowLower: true }),
  T('P046', 'penetration',
    '男方半躺倚靠，女主面对面跨坐在他的腰上，双腿向前伸展搭在他的双腿两侧，身体微微后仰、双手撑在身后；勃起的阴茎深深插入她的阴道，结合处在两人小腹之间清晰可见，她随着腰肢摆动套弄（cowgirl with legs extended forward, leaning back on her hands, deep penetration between pressed abdomens, hips rocking）。',
    '女主仰头闭眼、嘴唇微张，胸部随摆动起伏，腹部线条紧绷；男方双手扶住她的腰，仰视她，汗水浸湿肌肤。',
    '斜侧中景，收进伸展的双腿与骑乘的上身，35mm 镜头。',
    { allowLower: true, allowPov: true }),
  T('P047', 'penetration',
    '女主侧卧半躺，一条腿高高抬起搭在男方肩膀上、另一条腿屈起，男方跪在她双腿之间，一手扶住她抬起的腿、一手抚摸她的胸部；勃起的阴茎自侧面深深插入她的阴道，结合处在她分开的双腿根部清晰可见（side-lying, one leg over his shoulder, kneeling man holding her leg and caressing her breast, deep side penetration, visible penetration point）。',
    '女主仰头望向男方、眼神迷离，胸部在掌心下变形，乳头挺立；男方俯身凝视她，汗珠顺着下颌滴落。',
    '侧面中景，突出抬起的长腿与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P048', 'penetration',
    '女主俯卧在床上、上半身以手肘支撑，一条腿被男方抱起屈起抬高，另一条腿伸展；男方跪在她身后，一手抱住她抬起的小腿，勃起的阴茎自后方插入她的阴道，结合处在她抬起的臀部下方清晰可见（prone lying, one leg lifted and held by the kneeling man behind her, rear penetration visible beneath her raised buttock）。',
    '女主回头望向男方、嘴唇微张，胸部压在床面上，背部线条舒展；男方低头看着结合处，抱腿的手臂肌肉分明，汗光闪烁。',
    '侧后方中景，收进俯卧的身体曲线与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P049', 'penetration',
    '两人面对面站立紧贴相拥，女主双臂环住男方脖颈，一条腿抬起钩缠在他腰侧、脚尖绷直；男方双手环抱她的腰背，勃起的阴茎自下方深深插入她的阴道，结合处被她抬起的大腿根部衬得清晰可见（standing embrace, her leg hooked around his waist, arms around his neck, deep penetration from below, visible joining point）。',
    '两人额头相抵、嘴唇几乎相触，女主眼神迷离轻喘，胸部压在男方胸膛上；汗水让相贴的肌肤黏腻发亮。',
    '竖版全身中景，斜侧机位收进相拥的上身与结合处，85mm 镜头。',
    { allowLower: true }),
  T('P050', 'intimate',
    '两人面对面站立相拥亲吻，女主一条腿向后俏皮地踢起、脚尖绷直，双手轻抚男方胸膛；男方双手环住她的腰将她拉近，女主的胸部与小腹紧贴男方身体（standing embrace and kiss, her one leg kicked back playfully, hands on his chest, bodies pressed tightly together）。',
    '两人闭眼沉醉于亲吻，女主嘴角带笑，氛围甜蜜热烈，肌肤在暖光下柔润发亮。',
    '竖版全身机位，收进踢起的腿与相拥的身体，50mm 镜头。'),
  T('P051', 'intimate',
    '两人站立侧身相贴，女主一手轻抚男方的脸颊、凑近他耳边低语，男方一手环住她的腰、一手抚在她小腹上；女主的胸部与胯部紧贴男方身体，肌肤大面积相贴（standing side by side pressed together, her hand on his cheek whispering in his ear, his hand on her lower abdomen）。',
    '女主眼波流转、嘴唇贴近男方耳垂，神情挑逗；男方闭眼倾听，喉结滚动，氛围暧昧浓烈。',
    '竖版中景，收进贴近的脸庞与相贴的身体曲线，85mm 镜头浅景深。'),
  T('P052', 'intimate',
    '女主背对男方站立，双腕被男方交叠高举过头按住，背部弓起、胸部高高挺起；男方贴在她身后，一手环住她的小腹，胯部紧抵她的臀部轻轻研磨（standing back to chest, her wrists held high above her head, back arched, breasts thrust out, his groin pressed and grinding against her buttocks）。',
    '女主仰头闭眼、嘴唇微张，享受被掌控的触感，肌肤因兴奋泛红；男方低头吻她的颈侧，神情专注沉醉。',
    '正面全身机位，突出高举的双臂与弓起的身体曲线，50mm 镜头。'),
  T('P053', 'intimate',
    '女主背对男方站立靠在他怀里，一条手臂抬起绕到脑后，男方一手从背后环抱覆住她的胸部揉捏、一手抚在她小腹上，胯部紧贴她的臀部（standing back to chest, her arm raised behind her head, his hand cupping and kneading her breast from behind, groin pressed against her buttocks）。',
    '女主仰头靠在男方肩上、闭眼轻喘，乳头在掌心下挺立；男方侧头吻她的耳垂，氛围浓烈暧昧。',
    '正面全身机位，突出女主正面的身体曲线与环抱的手，50mm 镜头。'),
  T('P054', 'embrace',
    '男方将女主横抱在怀里，一手托住她的背、一手托住她的腿弯；女主身体后仰、头向后垂落，长发如瀑布垂下，一条手臂无力垂落，胸部高高挺起，肌肤与男方的胸膛手臂大面积相贴（bridal carry, her body arched back in his arms, head thrown back, hair cascading down, breasts thrust out）。',
    '女主闭眼神情满足又慵懒，嘴角含笑；男方低头凝视她，抱举的手臂肌肉分明，氛围浪漫浓烈。',
    '竖版全身机位，收进横抱的两人与垂落的长发，50mm 镜头。'),
  T('P055', 'penetration',
    '女主侧坐在男方大腿上，一条腿高高抬起伸直指向空中，另一条腿屈起，双臂环住男方的脖颈；男方一手撑地、一手环住她的腰，勃起的阴茎自下方插入她的阴道，结合处在她高抬的腿根部清晰可见（side-sitting on his lap, one leg raised high and straight, arms around his neck, penetration from below visible at her raised thigh）。',
    '两人脸庞贴近、鼻尖相触，女主眼神迷离轻喘，胸部压在男方胸膛上；高抬的长腿线条紧绷优美，肌肤汗湿发亮。',
    '侧面中景，突出高抬的长腿与相拥的上身，35mm 镜头。',
    { allowLower: true }),
  T('P056', 'intimate',
    '女主仰卧双腿微分，男方侧身俯压在她身旁，一手抚摸她的小腹与胸部，脸庞贴近她的颈侧；两人的腿交叠缠绕，女主的胸部在男方掌心下变形，肌肤大面积相贴（lying on her back, man leaning over her from the side, hand caressing her abdomen and breast, legs intertwined）。',
    '女主偏头闭眼、嘴唇微张，享受抚摸，肌肤因兴奋泛红；男方神情专注，嘴唇几乎触到她的耳垂，氛围浓烈。',
    '斜上方俯拍中景，收进交叠的身体与抚摸的手，35mm 镜头。'),
  T('P057', 'embrace',
    '两人并排躺卧，女主侧身依偎在男方身旁，头枕在他的肩窝，一条腿搭过他的大腿、膝盖屈起，手指轻抚他的胸膛；男方仰躺一臂环住她的肩背。两人全裸肌肤大面积相贴，女主柔软的胸部压在男方胸膛侧面，小腹与大腿内侧紧贴他的身体，呼吸平稳交缠（lying side by side cuddling after intimacy, her head on his shoulder, one leg draped over his thigh, fingers tracing his chest, full skin-to-skin contact）。',
    '女主闭眼安睡般满足，嘴角带笑，肌肤带着事后的薄汗光泽；男方下巴轻抵她的发顶，神情放松温存。',
    '斜上方俯拍全身，横版构图，柔和暖光，营造事后依偎的静谧亲密感。'),
  T('P058', 'intimate',
    '男方坐着双腿分开，女主俯卧在他双腿之间，双手托腮仰头望向他，双脚在身后俏皮地交叉翘起；她的脸庞贴近男方的胯部，胸部压在床面上，男方一手轻抚她的大腿（woman lying prone between his spread legs, chin in her hands looking up at him, feet crossed playfully behind her, face close to his groin）。',
    '女主眼神挑逗带笑、舌尖轻舔嘴唇；男方低头俯视她，神情宠溺又兴奋，氛围俏皮暧昧。',
    '正面中景，焦点在女主仰起的脸庞与男方分开的双腿，50mm 镜头。',
    { allowPov: true }),
  T('P059', 'penetration',
    '女主仰卧、双腿大幅打开屈起，男方跪在她双腿之间，双手抱住她的膝弯将双腿向两侧压开，俯身向前挺送；勃起的阴茎深深插入她的阴道，结合处在完全打开的双腿之间暴露无遗，阴唇被撑开紧裹茎身（lying on her back, legs spread wide, man holding her knees apart, deep penetration fully exposed between her open thighs, labia stretched around the shaft）。',
    '女主仰头喘息、双手抓紧床单，胸部随撞击晃动，表情失神满足；男方俯视结合处，抱膝的手臂青筋凸起，汗水滑落。',
    '正面略高机位，收进打开的双腿与结合处，35mm 镜头。',
    { allowLower: true }),
  T('P060', 'penetration',
    '女主仰卧、双膝被抱至胸前，双腿大幅打开，男方跪在她双腿之间，双手按住她的膝盖向前压，俯身挺送；勃起的阴茎深深插入她的阴道，结合处在抱起的双腿之间清晰可见（knees pressed to her chest, legs spread wide, kneeling man pressing her knees forward, deep penetration visible between her raised thighs）。',
    '女主仰头喘息、眼神迷离，胸部被屈起的双腿衬得高高挺起；男方低头凝视她，按膝的手臂肌肉紧绷，汗光闪烁。',
    '斜侧中景，收进抱膝的姿态与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P061', 'penetration',
    '女主站立弯腰、双手撑在膝盖上，背部弓起、臀部向后翘起，双腿微分；男方站在她身后，双手扶住她的腰臀向前挺送，勃起的阴茎自后方深深插入她的阴道，结合处在两人胯部之间清晰可见（standing bent over, hands on knees, arched back, man behind her holding her hips, deep rear penetration, visible penetration point）。',
    '女主回头望向男方、眼波流转，胸部垂坠晃动，长发垂落肩侧；男方低头看着结合处，臀肌绷紧发力，肌肤汗湿发亮。',
    '侧后方全身机位，收进弯腰的曲线与结合处，50mm 镜头。',
    { allowLower: true }),
  T('P062', 'penetration',
    '两人面对面坐着，女主坐在男方大腿上，双腿环住他的腰，双臂环抱他的脖颈；男方双手环住她的背腰，两人额头相抵、嘴唇相触，勃起的阴茎在两人紧贴的小腹之间深深插入她的阴道，结合处被她环腰的双腿衬得清晰可见（face-to-face seated on his lap, legs wrapped around his waist, arms around his neck, deep penetration between pressed abdomens, visible joining point）。',
    '两人闭眼深吻、呼吸交缠，女主胸部紧压在男方胸膛上，手指抚摸他的背脊；汗水让肌肤黏腻发亮，表情沉醉。',
    '正面中景，收进相拥的上身与环腰的双腿，50mm 镜头。',
    { allowPov: true }),
  T('P063', 'penetration',
    '女主背对男方坐在他的大腿上，双膝大幅打开、双脚踩实床面，背部紧贴他的胸膛；男方双手扶住她的膝盖将双腿向两侧压开，勃起的阴茎自下方插入她的阴道，结合处在她大幅打开的双腿之间清晰可见（sitting on his lap back to chest, knees spread wide, his hands pressing her knees apart, penetration from below visible between her open thighs）。',
    '女主仰头靠在男方肩上、闭眼轻喘，胸部高高挺起随动作晃动；男方侧头吻她的颈侧，扶膝的手臂肌肉分明，肌肤汗湿相贴。',
    '正面中景，突出打开的双腿与相贴的上身，50mm 镜头。'),
]

export function getCoupleTemplate(pose: PoseItem | null): CoupleTemplate | null {
  if (!pose || pose.source === 'upload') return null
  if (pose.体系 !== '双人缠绵') return null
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

function negativeFor(tier: CoupleTier, contact?: CoupleContactVisibility): string {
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

function anatomyClause(tier: CoupleTier, contact?: CoupleContactVisibility): string {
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
  const prompt = [
    '请根据提供的参考图，生成一张完整的真实人物照片：',
    `${portraitClause(recipe)}男方为一位成年男性。${MALE_VIEWS[maleView].clause}`,
    '• 服装：两人完全不穿任何衣物，全裸出镜，身体每一处都毫无遮挡地暴露在镜头前，无内衣、无遮挡、无首饰、无任何遮掩物（completely nude couple, fully exposed bodies, nothing covering）。',
    `• 姿势动作解析：严格按照姿势参考图中人体模型的动作和镜头角度摆姿势（${recipe.pose.姿势名称}，${recipe.pose.角度}），参考图只是动作示意，最终画面是真人。${template.action}`,
    ...(viewTemplate
      ? [
          `• 角度专属（${template.code} · ${recipe.pose.角度}）：${viewTemplate.view}本段对该角度可见与遮挡的判断优先于上一段的泛称描写，如有冲突以本段为准。`,
        ]
      : []),
    `${anatomyClause(template.tier, viewTemplate?.contact)}${template.mood}`,
    COUPLE_SCENES[options.scene].clause,
    viewTemplate
      ? `• 构图镜头：严格保持参考图的${recipe.pose.角度}机位、人物占比与前后遮挡关系，不擅自换角度；人物比例协调，手部与五官自然，光影统一。`
      : `• 构图镜头：${template.camera}人物比例协调，手部与五官自然，光影统一。`,
    '• 风格：电影级写实摄影，伦勃朗光影，浅景深，胶片颗粒；真实皮肤毛孔与自然质感，不要磨皮、不要塑料感（photorealistic, cinematic lighting, ultra detailed skin texture）。',
    '画面中没有任何文字、标志或水印。',
  ].join('\n')
  return {
    prompt,
    negativePrompt: negativeFor(template.tier, viewTemplate?.contact),
    noCostume: true,
    template,
    viewTemplate,
  }
}
