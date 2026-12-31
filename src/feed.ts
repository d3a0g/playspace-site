import type { Lang } from './site'
import source from './releases.json'

export type Asset = { name: string; url: string; size: number; sha256: string | null; downloads: number }
type Release = {
  version: string
  publishedAt: string
  url: string
  summary: Record<Lang, string>
  setup: Asset | null
  webSetup?: Asset | null
  zip: Asset | null
  checksums: Asset | null
}
// Keep optional packages nullable even when the current snapshot has all three.
const feed: { latest: Release | null; releases: Release[]; totalDownloads: number; updatedAt: string } =
  source
export const webSetup = feed.latest?.webSetup ?? feed.latest?.setup
export default feed
