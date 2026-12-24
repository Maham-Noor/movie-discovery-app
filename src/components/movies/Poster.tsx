import { useState } from 'react'
import { Skeleton } from '@/components/common/Skeleton'
import { cn } from '@/utils/cn'

interface PosterProps {
  title: string
  url: string | null
  /** Leave empty when the title is written right beside the poster. */
  alt?: string
  /** Load straight away. Use for posters visible when the page opens. */
  isPriority?: boolean
  className?: string
}

/** A film poster, or a lettered cover when the artwork is missing or broken. */
export function Poster({ title, url, alt = '', isPriority = false, className }: PosterProps) {
  // Remembering which URL settled resets the state if the film changes.
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const isLoaded = loadedUrl === url

  return (
    <div
      className={cn(
        'relative aspect-2/3 overflow-hidden rounded-poster bg-raised shadow-poster',
        className,
      )}
    >
      {!url || failedUrl === url ? (
        <div
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
          aria-hidden={alt ? undefined : true}
          className="@container absolute inset-0 projector-light"
        >
          <p className="flex h-full items-end p-[8cqw] text-[15cqw] leading-[0.95] font-bold text-balance [font-stretch:68%] [overflow-wrap:anywhere]">
            <span className="line-clamp-6">{title}</span>
          </p>
        </div>
      ) : (
        <>
          {!isLoaded && <Skeleton className="absolute inset-0" />}
          <img
            src={url}
            alt={alt}
            width={380}
            height={570}
            loading={isPriority ? 'eager' : 'lazy'}
            fetchPriority={isPriority ? 'high' : 'auto'}
            decoding="async"
            onLoad={() => setLoadedUrl(url)}
            onError={() => setFailedUrl(url)}
            className={cn(
              'size-full object-cover transition duration-500 ease-out-soft',
              'group-hover:scale-105 group-focus-visible:scale-105 group-has-[a:focus-visible]:scale-105',
              isLoaded ? 'opacity-100' : 'opacity-0',
            )}
          />
        </>
      )}
    </div>
  )
}
