import { useEffect } from 'react'
import { APP_NAME } from '@/components/layout/navigation'

/** Sets the browser tab title, which screen readers also use to name the page. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : APP_NAME
  }, [title])
}
