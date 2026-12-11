import type { ReactNode } from 'react'

type ContentFrameProps = {
  children: ReactNode
  className?: string
}

export function ContentFrame({ children, className = '' }: ContentFrameProps) {
  return (
    <div className={`mx-auto w-full max-w-[1200px] px-4 ${className}`.trim()}>
      {children}
    </div>
  )
}