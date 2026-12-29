const repository = 'ModAVD/ModAVD'
export const releasesPage = `https://github.com/${repository}/releases`
const api = `https://api.github.com/repos/${repository}/releases`

type Release = {
  draft: boolean
  prerelease: boolean
  published_at: string | null
  assets: { name: string; state: string; size: number; browser_download_url: string }[]
}

// 直接按附件名识别标准包，不从标签推算版本号或拼接下载地址。
export function findAsset(releases: Release[], suffix: string, before?: string | null): string | undefined {
  for (const release of releases) {
    if (release.draft || release.prerelease || !release.published_at) continue
    if (before && release.published_at >= before) continue
    const asset = release.assets.find(file =>
      file.state === 'uploaded' && file.size > 0 &&
      file.name.startsWith('ModAVD-') && file.name.endsWith(suffix) &&
      file.browser_download_url.startsWith(`${releasesPage}/download/`) &&
      file.browser_download_url.endsWith(`/${encodeURIComponent(file.name)}`)
    )
    if (asset) return asset.browser_download_url
  }
}

export async function latestAsset(suffix: string, signal: AbortSignal): Promise<string | undefined> {
  const options = { signal, credentials: 'omit' } as const
  const latest = await fetch(`${api}/latest`, options)
  let before: string | null = null
  if (latest.ok) {
    const release: Release = await latest.json()
    const url = findAsset([release], suffix)
    if (url) return url
    // Latest 可能由维护者手动指定，缺包时只查比它更早发布的版本。
    before = release.published_at
  } else if (latest.status !== 404) {
    throw new Error(`GitHub Releases HTTP ${latest.status}`)
  }

  for (let page = 1; ; page++) {
    const response = await fetch(`${api}?per_page=5&page=${page}`, options)
    if (!response.ok) throw new Error(`GitHub Releases HTTP ${response.status}`)
    const url = findAsset(await response.json(), suffix, before)
    if (url || !response.headers.get('link')?.includes('rel="next"')) return url
  }
}
