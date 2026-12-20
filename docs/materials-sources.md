# 六个小素材库：来源与许可

2026-12-20 新增的表情 / 发型 / 场景 / 光影 / 道具 / 家具六个素材库
（`data/materials-zh.json`，共 404 条）只保存元数据，图片一律热链，
不打包进仓库。目录结构与中英描述参考 PoseWear（atuizz/posewear，
代码 MIT）公开目录整理；按其许可要求注明来源，本站不使用
PoseWear 名称作品牌，也不冒充其官方项目。图片许可与代码许可独立，
逐库如下：

| 素材库 | 条数 | 来源 | 许可 | 图片存放 |
| --- | ---: | --- | --- | --- |
| 表情 expression | 95 | WaveSpeed AI Emotion Gallery；头模 ICT-FaceKit © USC Institute for Creative Technologies | 图片可免费商用（WaveSpeed 官方说明）；头模 MIT | 热链 pwimg CDN |
| 发型 hair | 122 | たき AI / CharaDB | 标签数据 CC0 可自存；图片禁止再分发 | 只热链 CharaDB 原站 |
| 场景 scene | 64 | Shisei / wquguru | CC0 1.0 | 热链 pwimg CDN |
| 光影 light | 50 | Shisei / wquguru | CC0 1.0 | 热链 pwimg CDN |
| 道具 prop | 32 | Shisei / wquguru | CC0 1.0 | 热链 pwimg CDN |
| 家具 furniture | 41 | Shisei / wquguru | CC0 1.0 | 热链 pwimg CDN |

说明：

- 每条数据自带 `source` / `license` / `sourceUrl` 字段，素材库详情弹窗
  会展示来源与许可。
- 表情、场景、光影、道具、家具图片目前经 PoseWear 的图片 CDN
  （pwimg.0vo.pro）热链加载；图片本身许可如上表，但 CDN 可用性不受
  本站控制。若将来热链失效，可按 `scripts/build-materials.py` 的字段
  映射改指上游原站，或在许可允许范围内（CC0 / 免费商用）自存图片；
  发型图片无论如何只热链 CharaDB 原站，不得复制分发。
- 重新生成数据：`python3 scripts/build-materials.py <catalog-json-dir>`，
  输入为六个目录 JSON（expressions/hair/scenes/lights/props/furniture）。
