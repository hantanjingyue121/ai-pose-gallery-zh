#!/usr/bin/env python3
"""把六个小素材库（表情/发型/场景/光影/道具/家具）的公开目录元数据
转换成本站 data/materials-zh.json。只存元数据，图片一律热链原站/CDN，
不把图片打包进仓库（控制 Cloudflare 文件数，也尊重各库授权边界）。

来源与许可（详见 docs/materials-sources.md）：
- 表情 expression：WaveSpeed AI Emotion Gallery，图片可免费商用；
  头模 ICT-FaceKit © USC Institute for Creative Technologies（MIT）。
- 发型 hair：たき AI / CharaDB，标签数据 CC0 可自存，图片禁止再分发，
  只写原站热链 URL。
- 场景 scene / 光影 light / 道具 prop / 家具 furniture：
  Shisei / wquguru，图片与数据 CC0 1.0。
目录结构与中英描述经 PoseWear（atuizz/posewear，代码 MIT）公开目录整理，
本站按其许可要求注明来源，且不使用 PoseWear 名称作本站品牌。

用法：
  python3 scripts/build-materials.py <catalog-json-dir> [out]
<catalog-json-dir> 内含 expressions.json / hair.json / scenes.json /
lights.json / props.json / furniture.json（PoseWear 公开目录同名文件，
字段 id/cat/ti/zh/en/angles[{zh,en,t,i}]，相对图片路径以 pwimg CDN 为基）。
"""
import json
import os
import sys

CDN = 'https://pwimg.0vo.pro/'

# kind -> (目录文件名, 来源, 许可, 来源地址)
LIBS = {
    'expression': ('expressions.json', 'WaveSpeed AI Emotion Gallery（头模 ICT-FaceKit © USC ICT）',
                   '图片可免费商用；头模 MIT', 'https://wavespeed.ai/free-tools/ai-emotion-gallery'),
    'hair': ('hair.json', 'たき AI / CharaDB', '标签 CC0；图片仅热链、禁止再分发',
             'https://charadb-2fi.pages.dev/'),
    'scene': ('scenes.json', 'Shisei / wquguru', 'CC0 1.0', 'https://github.com/wquguru/shisei'),
    'light': ('lights.json', 'Shisei / wquguru', 'CC0 1.0', 'https://github.com/wquguru/shisei'),
    'prop': ('props.json', 'Shisei / wquguru', 'CC0 1.0', 'https://github.com/wquguru/shisei'),
    'furniture': ('furniture.json', 'Shisei / wquguru', 'CC0 1.0', 'https://github.com/wquguru/shisei'),
}


def abs_url(path):
    if not path:
        return ''
    return path if path.startswith(('http://', 'https://', 'data:')) else CDN + path.lstrip('/')


def convert(kind, items):
    _, source, license_, source_url = LIBS[kind]
    out = []
    for it in items:
        # 目录里 t=缩略图、o=原图（均在 pwimg CDN），i=中图（在 pages.dev）；
        # 参考图用原图 o，缺 o 时退回缩略图，避免拼出不存在的 CDN 中图地址。
        angles = [
            {'label': a.get('zh', ''), 'labelEn': a.get('en', ''),
             'thumb': abs_url(a.get('t', '')),
             'image': abs_url(a.get('o') or (a.get('i') if str(a.get('i', '')).startswith('http') else a.get('t', '')))}
            for a in it.get('angles', []) if a.get('t') or a.get('i')
        ]
        if not angles and (it.get('t') or it.get('i')):
            angles = [{'label': '', 'labelEn': '', 'thumb': abs_url(it.get('t', '')),
                       'image': abs_url(it.get('i') or it.get('t', ''))}]
        if not angles:
            continue
        name = it.get('ti') or it.get('zh') or it['id']
        zh = it.get('zh') or name
        en = it.get('en') or it.get('kw') or ''
        extra = {k: it[k] for k in ('emo', 'int', 'dims', 'setting', 'light') if it.get(k)}
        out.append({
            'kind': kind,
            'id': f"{kind}-{it['id']}",
            'name': name,
            'category': it.get('cat', ''),
            'group': it.get('line', ''),
            'zh': zh,
            'en': en,
            'thumb': angles[0]['thumb'],
            'image': angles[0]['image'],
            'angles': angles,
            'source': source,
            'license': license_,
            'sourceUrl': source_url,
            'extra': extra,
            'search': ' '.join(str(x) for x in
                               [it['id'], name, it.get('cat', ''), it.get('line', ''), zh, en,
                                it.get('ja', ''), it.get('kw', '')]).lower(),
        })
    return out


def main():
    src_dir = sys.argv[1] if len(sys.argv) > 1 else '/tmp/pwdata'
    out_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'materials-zh.json')
    # 目录文件可能带内容哈希后缀（expressions.<hash>.json），按前缀匹配
    files = os.listdir(src_dir)
    all_items = []
    for kind, (fname, *_rest) in LIBS.items():
        stem = fname[:-len('.json')]
        match = [f for f in files if f == fname or (f.startswith(stem + '.') and f.endswith('.json'))]
        if not match:
            raise SystemExit(f'缺少目录文件: {fname}（在 {src_dir}）')
        items = json.load(open(os.path.join(src_dir, sorted(match)[0]), encoding='utf-8'))
        converted = convert(kind, items)
        print(kind, len(converted))
        all_items.extend(converted)
    with open(out_path, 'w', encoding='utf-8') as fh:
        json.dump(all_items, fh, ensure_ascii=False, separators=(',', ':'))
        fh.write('\n')
    print('total', len(all_items), '->', out_path)


if __name__ == '__main__':
    main()
