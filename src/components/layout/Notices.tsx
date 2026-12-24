import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useState } from 'react'
import { notices, useNotice } from '@/viewmodels/notices'

const VISIBLE_MS = 7000

/** Shows the current notice. Stays while it is hovered or holds focus. */
export function Notices() {
  const notice = useNotice()
  const [isHeld, setIsHeld] = useState(false)

  useEffect(() => {
    if (!notice || isHeld) return
    const timer = setTimeout(notices.dismiss, VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [notice, isHeld])

  return (
    // Always on the page, so screen readers notice when text appears in it.
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 sm:p-6"
    >
      <AnimatePresence mode="popLayout" onExitComplete={() => setIsHeld(false)}>
        {notice && (
          <m.div
            key={notice.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onPointerEnter={() => setIsHeld(true)}
            onPointerLeave={() => setIsHeld(false)}
            onFocus={() => setIsHeld(true)}
            onBlur={() => setIsHeld(false)}
            className="pointer-events-auto flex max-w-lg items-center gap-2 rounded-panel bg-ink py-2 pr-2 pl-5 text-canvas shadow-poster"
          >
            <p className="py-2 pr-3 font-medium">{notice.text}</p>
            {notice.action && (
              <button
                type="button"
                onClick={() => {
                  notice.action?.run()
                  notices.dismiss()
                }}
                className="h-11 shrink-0 rounded-control px-4 font-bold underline underline-offset-4 hover:bg-canvas/10"
              >
                {notice.action.label}
              </button>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
