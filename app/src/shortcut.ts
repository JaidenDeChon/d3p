const agent = globalThis.navigator as Navigator & { userAgentData?: { platform?: string } }
const isApple = /mac|iphone|ipad/i.test(agent?.userAgentData?.platform ?? agent?.platform ?? '')

/** What the search button shows. Both keys work on every computer. */
export const SEARCH_KEYS = isApple ? '⌘ K' : 'Ctrl K'
