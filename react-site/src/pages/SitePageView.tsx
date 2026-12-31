import { PageHero } from '../components/PageHero'
import { Seo } from '../components/Seo'
import { parseContentBlocks, renderLinkedText } from './BlogPages'

export type SitePage = {
  slug: string
  title_ar: string
  description_ar?: string
  content_ar?: string
}

/** A page written in the admin, rendered with the same article styling. */
export function SitePageView({ page }: { page: SitePage }) {
  const blocks = parseContentBlocks(page.content_ar || '')
  return (
    <>
      <Seo
        title={`${page.title_ar} | KOURA`}
        description={page.description_ar || page.title_ar}
        path={`/ar/${page.slug}/`}
      />
      <PageHero eyebrow="KOURA" title={page.title_ar} intro={page.description_ar || ''} />
      <article className="article-copy py-16">
        <div className="container-koura max-w-[820px]">
          <div className="glass-panel rounded-3xl p-7 md:p-12">
            {blocks.map((block, index) =>
              block.kind === 'h2' ? (
                <h2 key={index}>{block.text}</h2>
              ) : (
                <p key={index}>{renderLinkedText(block.text)}</p>
              ),
            )}
          </div>
        </div>
      </article>
    </>
  )
}
