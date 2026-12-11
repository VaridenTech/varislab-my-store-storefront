import { ContentFrame } from './ContentFrame.tsx'

type PageTitleBarProps = {
  title: string
}

export function PageTitleBar({ title }: PageTitleBarProps) {
  return (
    <section className="w-full bg-surface-muted" aria-labelledby="page-title">
      <ContentFrame className="py-6 text-center">
        <h1
          id="page-title"
          className="text-page-title font-bold text-text"
        >
          {title}
        </h1>
      </ContentFrame>
    </section>
  )
}