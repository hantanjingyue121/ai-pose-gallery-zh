import { useState } from 'react'
import { FlipHorizontal2Icon, Grid3x3Icon, ContrastIcon, ShapesIcon, LayersIcon, XIcon } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { t } from '@/i18n'

export interface CompareItem {
  id: string
  label: string
  image: string
  /** 姿势图专用：深度图地址，有则显示线稿/深度切换 */
  depthImage?: string
}

interface Props {
  items: CompareItem[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * 2–4 图同屏对比检查：镜像、构图参考线、灰度、剪影、线稿/深度切换。
 * 工具状态全图同步，方便核对重心、构图与明暗关系。
 */
export function CompareDialog({ items, open, onOpenChange }: Props) {
  const [mirror, setMirror] = useState(false)
  const [guides, setGuides] = useState(false)
  const [gray, setGray] = useState(false)
  const [silhouette, setSilhouette] = useState(false)
  const [depth, setDepth] = useState(false)
  const hasDepth = items.some((item) => item.depthImage)

  const tools = [
    { key: 'mirror', label: t('镜像'), icon: FlipHorizontal2Icon, active: mirror, toggle: () => setMirror((v) => !v) },
    { key: 'guides', label: t('参考线'), icon: Grid3x3Icon, active: guides, toggle: () => setGuides((v) => !v) },
    { key: 'gray', label: t('灰度'), icon: ContrastIcon, active: gray, toggle: () => setGray((v) => !v) },
    { key: 'silhouette', label: t('剪影'), icon: ShapesIcon, active: silhouette, toggle: () => setSilhouette((v) => !v) },
    ...(hasDepth
      ? [{ key: 'depth', label: depth ? t('深度图') : t('线稿'), icon: LayersIcon, active: depth, toggle: () => setDepth((v) => !v) }]
      : []),
  ]

  const filter = silhouette
    ? 'brightness(0) contrast(1.2)'
    : gray
      ? 'grayscale(1)'
      : undefined

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/60" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-[101] flex h-[94dvh] w-[96vw] max-w-6xl -translate-x-1/2 -translate-y-1/2 flex-col gap-2 rounded-xl bg-background p-3 text-foreground shadow-xl outline-none sm:p-4">
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <DialogPrimitive.Title className="mr-auto text-base font-semibold">
              {t('同屏对比')} ({items.length}/4)
            </DialogPrimitive.Title>
            {tools.map((tool) => (
              <Button
                key={tool.key}
                type="button"
                size="sm"
                variant={tool.active ? 'default' : 'outline'}
                aria-pressed={tool.active}
                className="h-8 px-2.5 text-xs"
                onClick={tool.toggle}
              >
                <tool.icon className="size-3.5" />
                {tool.label}
              </Button>
            ))}
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon" className="size-8" aria-label={t('关闭对比')}>
                <XIcon className="size-4" />
              </Button>
            </DialogPrimitive.Close>
          </div>
          <DialogPrimitive.Description className="sr-only">
            {t('2–4 图同屏对比，可切换镜像、参考线、灰度、剪影与深度图')}
          </DialogPrimitive.Description>
          <div
            className={cn(
              'grid min-h-0 flex-1 gap-2',
              items.length <= 2 ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'
            )}
          >
            {items.slice(0, 4).map((item) => (
              <figure key={item.id} className="relative min-h-0 overflow-hidden rounded-lg bg-muted">
                <img
                  src={depth && item.depthImage ? item.depthImage : item.image}
                  alt={item.label}
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain select-none"
                  style={{ transform: mirror ? 'scaleX(-1)' : undefined, filter }}
                />
                {guides && (
                  <div aria-hidden className="pointer-events-none absolute inset-0">
                    <div className="absolute inset-y-0 left-1/3 w-px bg-red-500/70" />
                    <div className="absolute inset-y-0 left-2/3 w-px bg-red-500/70" />
                    <div className="absolute inset-x-0 top-1/3 h-px bg-red-500/70" />
                    <div className="absolute inset-x-0 top-2/3 h-px bg-red-500/70" />
                    <div className="absolute inset-y-0 left-1/2 w-px bg-red-500/40" />
                  </div>
                )}
                <figcaption className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-0.75rem)] truncate rounded bg-background/90 px-1.5 py-0.5 text-[11px]">
                  {item.label}
                  {depth && item.depthImage ? ` · ${t('深度图')}` : ''}
                </figcaption>
              </figure>
            ))}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
