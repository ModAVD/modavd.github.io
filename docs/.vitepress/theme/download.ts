import { platforms, type Platform } from './platforms.ts'

type Browser = Pick<Navigator, 'userAgent' | 'maxTouchPoints'> & {
  userAgentData?: {
    mobile: boolean
    platform: string
    getHighEntropyValues?(keys: string[]): Promise<{ architecture?: string; bitness?: string }>
  }
}

// 手机上的浏览器也可能报告 Linux 或 macOS，先排除移动设备。
function systemPlatforms({ userAgent: ua, userAgentData: hints, maxTouchPoints }: Browser) {
  if (hints?.mobile || /Android|Mobile|iPhone|iPad|CrOS/i.test(ua)) return []
  if (/Macintosh/.test(ua) && maxTouchPoints > 1) return []

  const os = hints?.platform || (/Macintosh/.test(ua) ? 'macOS' : ua.match(/Windows|Linux/)?.[0])
  return platforms.filter(platform => platform.os === os)
}

// 快速上手只看系统，打开首页时不需要查询处理器架构。
export function detectGuide(browser: Browser = navigator) {
  return systemPlatforms(browser)[0]?.guide
}

export async function detectPlatform(browser: Browser = navigator): Promise<Platform | undefined> {
  const candidates = systemPlatforms(browser)
  // 没有整包的平台（如 macOS）仍可展示适配进度。
  if (!candidates.some(p => p.bundle)) return candidates[0]

  // ARM 设备的普通 UA 也可能写着 x64。只有架构和位数都明确时才自动选包。
  try {
    const cpu = await browser.userAgentData?.getHighEntropyValues?.(['architecture', 'bitness'])
    if (cpu?.bitness !== '64') return
    if (cpu.architecture === 'x86') return candidates.find(p => p.arch === 'x64')
    if (cpu.architecture === 'arm') return candidates.find(p => p.arch === 'arm64')
  } catch {
    // 浏览器拒绝提供架构时，交给用户手动选择。
    return
  }
}
