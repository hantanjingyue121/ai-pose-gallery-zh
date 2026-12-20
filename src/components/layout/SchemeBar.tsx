import { useRef, useState } from 'react'
import { BookmarkPlusIcon, DownloadIcon, FolderOpenIcon, Trash2Icon, UploadIcon } from 'lucide-react'
import { toast } from '@/lib/notifications'
import { loadSchemes, parseSchemes, saveSchemes, schemeRecipe, serializeSchemes, type RecipeScheme } from '@/lib/materials'
import { Button } from '@/components/ui/button'
import { useStudio } from '@/store/studioStore'
import { t } from '@/i18n'

/** 造型方案：保存当前配方、载入、删除、导入/导出 JSON（不含 API Key 与上传图） */
export function SchemeBar({ compact = false }: { compact?: boolean }) {
  const { recipe, apiConfig, applySchemeRecipe } = useStudio()
  const [schemes, setSchemes] = useState<RecipeScheme[]>(() => loadSchemes())
  const [open, setOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const persist = (next: RecipeScheme[]) => {
    setSchemes(next)
    saveSchemes(next)
  }

  const handleSave = () => {
    const name = window.prompt(t('方案名称'), t('造型方案 {n}', { n: schemes.length + 1 }))?.trim()
    if (!name) return
    const scheme: RecipeScheme = {
      id: `scheme-${Date.now()}`,
      name,
      createdAt: Date.now(),
      recipe: schemeRecipe(recipe),
      stylePreset: apiConfig.stylePreset,
    }
    persist([scheme, ...schemes])
    toast.success(t('已保存造型方案：{name}', { name }))
  }

  const handleExport = () => {
    if (!schemes.length) {
      toast.info(t('还没有造型方案可导出'))
      return
    }
    const blob = new Blob([serializeSchemes(schemes)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pose-schemes.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (file: File) => {
    try {
      const imported = parseSchemes(await file.text())
      const merged = [...imported, ...schemes.filter((s) => !imported.some((i) => i.id === s.id))]
      persist(merged)
      toast.success(t('已导入 {n} 个造型方案', { n: imported.length }))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('方案导入失败'))
    }
  }

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-1.5">
        <Button type="button" variant="outline" size="sm" className="h-8 px-2.5 text-xs" onClick={handleSave}>
          <BookmarkPlusIcon className="size-3.5" />
          {compact ? t('存方案') : t('保存造型方案')}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 px-2.5 text-xs"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <FolderOpenIcon className="size-3.5" />
          {t('方案')} ({schemes.length})
        </Button>
        <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs" aria-label={t('导出方案')} onClick={handleExport}>
          <DownloadIcon className="size-3.5" />
          {!compact && t('导出')}
        </Button>
        <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs" aria-label={t('导入方案')} onClick={() => fileRef.current?.click()}>
          <UploadIcon className="size-3.5" />
          {!compact && t('导入')}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void handleImport(file)
            e.target.value = ''
          }}
        />
      </div>
      {open && (
        <div className="absolute right-0 bottom-full z-40 mb-2 max-h-64 w-72 overflow-y-auto rounded-xl border border-border bg-popover p-2 shadow-lg">
          {schemes.length === 0 ? (
            <p className="p-2 text-xs text-muted-foreground">{t('还没有造型方案，先选好配方再保存。')}</p>
          ) : (
            schemes.map((scheme) => (
              <div key={scheme.id} className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-muted">
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => {
                    applySchemeRecipe(scheme.recipe, scheme.stylePreset)
                    setOpen(false)
                  }}
                >
                  <span className="block truncate text-xs font-medium">{scheme.name}</span>
                  <span className="block truncate text-[10px] text-muted-foreground">
                    {[
                      scheme.recipe.portrait?.发型名称,
                      scheme.recipe.noCostume ? t('无服装') : scheme.recipe.costume?.服装名称,
                      scheme.recipe.pose?.姿势名称,
                      ...Object.values(scheme.recipe.materials || {}).filter(Boolean).map((m) => m!.name),
                    ]
                      .filter(Boolean)
                      .join(' + ') || t('空配方')}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={t('删除方案')}
                  className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-foreground"
                  onClick={() => persist(schemes.filter((s) => s.id !== scheme.id))}
                >
                  <Trash2Icon className="size-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
