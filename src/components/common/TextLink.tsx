import { Link, type LinkProps } from 'react-router-dom'

/** An underlined link inside text. */
export function TextLink(props: LinkProps) {
  return (
    <Link
      {...props}
      className="font-semibold text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-accent"
    />
  )
}
