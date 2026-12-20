import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  HeartIcon,
  HistoryIcon,
  PlusIcon,
  ScaleIcon,
  SearchIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from '@/lib/notifications'
import { materialsQuery } from '@/api/gallery'
import { CompareDialog } from '@/components/common/CompareDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { ZoomViewport } from '@/components/common/ZoomViewport'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  MATERIAL_KINDS,
  MATERIAL_META,
  isMaterialKind,
  loadFavorites,
  loadRecent,
  materialImage,
  materialPromptText,
  materialThumb,
  pushRecentId,
  toggleFavoriteId,
} from '@/lib/materials'
import { cn } from '@/lib/utils'
import { useStudio } from '@/store/studioStore'
import type { MaterialItem, MaterialKind } from '@/types/gallery'
import { t } from '@/i18n'

type View = MaterialKind | 'favorites' | 'recent'

export const Route = createFileRoute('/materials')({
  staticData: { title: '素材库' },
  validateSearch: (search: Record<string, unknown>): { kind?: MaterialKind } => ({
    kind: isMaterialKind(search.kind) ? search.kind : undefined,
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(materialsQuery),
  pendingComponent: () => <Skeleton className="h-[540px] rounded-[22px]" />,
  component: MaterialsPage,
})

function MaterialsPage() {
  const { data: materials } = useSuspenseQuery(materialsQuery)
  const { recipe, toggleMaterial } = useStudio()
  const { kind: kindParam } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })

  const [view, setView] = useState<View>(kindParam ?? 'hair')
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(60)
  const [detail, setDetail] = useState<MaterialItem | null>(null)
  const [detailAngle, setDetailAngle] = useState(0)
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites())
  const [recent, setRecent] = useState<string[]>(() => loadRecent())
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)

  useEffect(() => {
    if (kindParam && kindParam !== view) {
      setView(kindParam)
      setCategory('')
      setShown(60)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kindParam])

  const byId = useMemo(() => new Map(materials.map((m) => [m.id, m])), [materials])
  const q = query.trim().toLowerCase()

  const pool = useMemo(() => {
    if (view === 'favorites') return favorites.map((id) => byId.get(id)).filter((x): x is MaterialItem => Boolean(x))
    if (view === 'recent') return recent.map((id) => byId.get(id)).filter((x): x is MaterialItem => Boolean(x))
    return materials.filter((m) => m.kind === view)
  }, [view, materials, favorites, recent, byId])

  const categories = useMemo(() => [...new Set(pool.map((m) => m.category).filter(Boolean))], [pool])

  const filtered = useMemo(
    () =>
      pool.filter((m) => {
        if (category && m.category !== category) return false
        if (q && !m.search.includes(q)) return false
        return true
      }),
    [pool, category, q]
  )

  const switchView = (next: View) => {
    setView(next)
    setCategory('')
    setShown(60)
    if (isMaterialKind(next)) void navigate({ search: { kind: next }, replace: true })
  }

  const openDetail = (item: MaterialItem) => {
    setDetail(item)
    setDetailAngle(recipe.materials?.[item.kind]?.id === item.id ? (recipe.materials[item.kind]?.selectedAngle ?? 0) : 0)
    setRecent((ids) => pushRecentId(ids, item.id))
  }

  const toggleCompare = (item: MaterialItem) => {
    setCompareIds((ids) => {
      if (ids.includes(item.id)) return ids.filter((x) => x !== item.id)
      if (ids.length >= 4) {
        toast.info(t('同屏对比最多选 4 张'))
        return ids
      }
      return [...ids, item.id]
    })
  }

  const copyPrompt = async (item: MaterialItem, lang: 'zh' | 'en') => {
    const withAngle = { ...item, selectedAngle: detailAngle }
    await navigator.clipboard.writeText(materialPromptText(withAngle, lang))
    toast.success(lang === 'zh' ? t('已复制中文提示词') : t('已复制英文提示词'))
  }

  const detailPicked =
    detail !== null &&
    recipe.materials?.[detail.kind]?.id === detail.id &&
    (recipe.materials[detail.kind]?.selectedAngle ?? 0) === detailAngle

  return (
    <>
      <PageHeader
        title={t('素材库')}
        actions={
          compareIds.length >= 2 ? (
            <Button size="sm" onClick={() => setCompareOpen(true)}>
              <ScaleIcon className="size-3.5" />
              {t('同屏对比')} ({compareIds.length})
            </Button>
          ) : undefined
        }
      />

      {/* 六库 + 收藏/最近切换（移动端横向滚动，紧凑） */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
        {MATERIAL_KINDS.map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => switchView(kind)}
            className={cn(
              'shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
              view === kind ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
          >
            {t(MATERIAL_META[kind].label)} ({materials.filter((m) => m.kind === kind).length})
          </button>
        ))}
        <button
          type="button"
          onClick={() => switchView('favorites')}
          className={cn(
            'flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
            view === 'favorites' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
          )}
        >
          <HeartIcon className="size-3.5" />
          {t('收藏')} ({favorites.length})
        </button>
        <button
          type="button"
          onClick={() => switchView('recent')}
          className={cn(
            'flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
            view === 'recent' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
          )}
        >
          <HistoryIcon className="size-3.5" />
          {t('最近')} ({recent.length})
        </button>
      </div>

      <div className="flex flex-col gap-2 rounded-[22px] bg-muted p-3 sm:p-4">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setShown(60)
            }}
            placeholder={t('搜索名称、分类或英文关键词…')}
            className="bg-background pl-9"
          />
        </div>
        {categories.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap">
            <button
              type="button"
              onClick={() => setCategory('')}
              className={cn(
                'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium',
                category === '' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {t('全部分类')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(category === cat ? '' : cat)
                  setShown(60)
                }}
                className={cn(
                  'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium',
                  category === cat ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground'
                )}
              >
                {cat} ({pool.filter((m) => m.category === cat).length})
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={view === 'favorites' ? t('还没有收藏的素材') : view === 'recent' ? t('还没有最近浏览的素材') : t('没有找到匹配的素材')}
          description={t('试试更换关键词或重置筛选')}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.slice(0, shown).map((item) => {
            const picked = recipe.materials?.[item.kind]?.id === item.id
            const fav = favorites.includes(item.id)
            const inCompare = compareIds.includes(item.id)
            return (
              <div key={item.id} className="group flex flex-col overflow-hidden rounded-[20px] bg-muted p-2 transition hover:shadow-md">
                <div onClick={() => openDetail(item)} className="relative aspect-4/5 cursor-zoom-in overflow-hidden rounded-2xl bg-background">
                  <img src={materialThumb(item)} alt={item.name} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  <span className="absolute top-2 left-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {t(MATERIAL_META[item.kind].label)}
                    {item.category ? ` · ${item.category}` : ''}
                  </span>
                  <button
                    type="button"
                    aria-label={t('收藏')}
                    aria-pressed={fav}
                    onClick={(e) => {
                      e.stopPropagation()
                      setFavorites((ids) => toggleFavoriteId(ids, item.id))
                    }}
                    className={cn(
                      'absolute top-2 right-2 flex size-7 items-center justify-center rounded-full shadow transition',
                      fav ? 'bg-rose-500 text-white' : 'bg-black/60 text-white hover:bg-black/80'
                    )}
                  >
                    <HeartIcon className={cn('size-3.5', fav && 'fill-current')} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleMaterial(item)
                    }}
                    className={cn(
                      'absolute bottom-2 left-2 flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-white shadow transition',
                      picked ? 'bg-emerald-600' : 'bg-black/75 hover:bg-primary'
                    )}
                  >
                    {picked ? <CheckIcon className="size-3" /> : <PlusIcon className="size-3" />}
                    {picked ? t('已选') : t('加入配方')}
                  </button>
                  <button
                    type="button"
                    aria-label={t('加入对比')}
                    aria-pressed={inCompare}
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleCompare(item)
                    }}
                    className={cn(
                      'absolute right-2 bottom-2 flex size-7 items-center justify-center rounded-full shadow transition',
                      inCompare ? 'bg-primary text-primary-foreground' : 'bg-black/60 text-white hover:bg-black/80'
                    )}
                  >
                    <ScaleIcon className="size-3.5" />
                  </button>
                </div>
                <div className="px-1.5 pt-2 pb-1">
                  <div className="line-clamp-2 min-h-[32px] text-xs leading-snug font-semibold">{item.name}</div>
                  <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                    <span className="truncate">{item.id}</span>
                    <span className="shrink-0">{item.license.split('；')[0]}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {shown < filtered.length && (
        <div className="flex justify-center pt-2">
          <Button variant="outline" onClick={() => setShown((s) => s + 60)}>
            {t('加载更多（剩余 {n} 张）', { n: filtered.length - shown })}
          </Button>
        </div>
      )}

      {/* 素材详情 */}
      <Dialog open={detail !== null} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-h-[92dvh] w-[95vw] max-w-4xl overflow-y-auto p-0 sm:max-w-4xl">
          {detail && (
            <div className="grid md:grid-cols-[1fr_320px]">
              <div className="relative flex max-h-[70dvh] min-h-[min(340px,55dvh)] items-center justify-center bg-muted/60 p-3">
                <ZoomViewport
                  imageUrl={materialImage({ ...detail, selectedAngle: detailAngle })}
                  alt={detail.name}
                  className="min-h-0 h-[52dvh]"
                />
              </div>
              <div className="flex flex-col gap-3 border-t p-4 md:border-t-0 md:border-l">
                <DialogHeader>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge>{t(MATERIAL_META[detail.kind].label)}</Badge>
                    {detail.category && <Badge variant="outline">{detail.category}</Badge>}
                    {detail.group && detail.group !== detail.category && <Badge variant="secondary">{detail.group}</Badge>}
                  </div>
                  <DialogTitle className="mt-1.5 text-base leading-snug">{detail.name}</DialogTitle>
                </DialogHeader>

                {detail.angles.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    {detail.angles.map((angle, i) => (
                      <button
                        key={`${angle.label}-${i}`}
                        type="button"
                        onClick={() => setDetailAngle(i)}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-xs font-medium',
                          detailAngle === i ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
                        )}
                      >
                        {angle.label || `${i + 1}`}
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-2 text-xs leading-relaxed">
                  <p><span className="text-muted-foreground">{t('中文提示词')}：</span>{detail.zh}</p>
                  <p className="break-words"><span className="text-muted-foreground">{t('英文提示词')}：</span>{detail.en}</p>
                  {detail.extra && Object.keys(detail.extra).length > 0 && (
                    <p className="text-muted-foreground">
                      {Object.values(detail.extra).join(' · ')}
                    </p>
                  )}
                  <p className="text-muted-foreground">
                    {t('来源')}：{detail.source} · {detail.license}
                    <a href={detail.sourceUrl} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center gap-0.5 text-primary hover:underline">
                      <ExternalLinkIcon className="size-3" />
                      {t('原站')}
                    </a>
                  </p>
                </div>

                <div className="mt-auto flex flex-col gap-2">
                  <Button
                    onClick={() => toggleMaterial({ ...detail, selectedAngle: detailAngle })}
                    variant={detailPicked ? 'secondary' : 'default'}
                  >
                    {detailPicked ? <CheckIcon className="size-4" /> : <PlusIcon className="size-4" />}
                    {detailPicked ? t('已在角色配方中（点击移除）') : t('加入角色配方')}
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" onClick={() => void copyPrompt(detail, 'zh')}>
                      <CopyIcon className="size-3.5" />
                      {t('复制中文词')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => void copyPrompt(detail, 'en')}>
                      <CopyIcon className="size-3.5" />
                      {t('复制英文词')}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CompareDialog
        open={compareOpen}
        onOpenChange={setCompareOpen}
        items={compareIds
          .map((id) => byId.get(id))
          .filter((x): x is MaterialItem => Boolean(x))
          .map((m) => ({ id: m.id, label: `${t(MATERIAL_META[m.kind].label)} · ${m.name}`, image: materialImage(m) }))}
      />
    </>
  )
}
