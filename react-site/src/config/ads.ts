// The only place to configure the article ad. Leave client and slot empty and
// nothing renders anywhere: no box, no script, no layout change.
//
// To switch networks later, either fill client + slot for an AdSense-style unit,
// or paste the network's own snippet into `snippet` (it is injected only on
// article pages, only where this config says it may).
export type ArticleAdConfig = {
  client: string
  slot: string
  snippet: string
  // Space reserved before the ad loads, so the article never jumps.
  reservedHeight: { mobile: number; desktop: number }
  // Off keeps phones free of ad weight; the article stays the only thing loading.
  showOnMobile: boolean
}

export const articleAd: ArticleAdConfig = {
  client: 'ca-pub-0000000000000000',
  slot: '1234567890',
  snippet: '',
  reservedHeight: { mobile: 250, desktop: 280 },
  showOnMobile: false,
}

export function isArticleAdConfigured(config: ArticleAdConfig = articleAd): boolean {
  return Boolean(config.snippet || (config.client && config.slot))
}
