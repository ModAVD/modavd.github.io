// Node.js 24: node --test scripts/test_download.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { detectGuide, detectPlatform } from '../docs/.vitepress/theme/download.ts'

for (const [platform, token, guide, suffix] of [
  ['Windows', 'Windows NT 10.0; Win64; x64', '/guide/#quick-start', '-win-x64.zip'],
  ['Linux', 'X11; Linux x86_64', '/develop/platforms#linux', '-linux-x64.tar.gz'],
]) {
  const browser = {
    userAgent: `Mozilla/5.0 (${token}; rv:127.0) Gecko/20100101 Firefox/127.0`,
    maxTouchPoints: 0,
  }
  const withHints = getHighEntropyValues => ({
    ...browser, userAgentData: { platform, mobile: false, getHighEntropyValues },
  })

  test(`${platform} 的 Firefox UA 只能选指南，不能自动选包`, async () => {
    assert.equal(detectGuide(browser), guide)
    assert.equal(await detectPlatform(browser), undefined)
  })

  test(`${platform} 缺少架构信息或请求失败时不能退回 UA`, async () => {
    for (const getHints of [
      undefined,
      () => { throw new Error('denied') },
      async () => { throw new Error('denied') },
      async () => ({}),
      async () => ({ architecture: 'x86' }),
      async () => ({ bitness: '64' }),
      async () => ({ architecture: 'x86', bitness: '32' }),
      async () => ({ architecture: 'arm', bitness: '64' }),
    ]) {
      assert.equal(await detectPlatform(withHints(getHints)), undefined)
    }
  })

  test(`${platform} 明确报告 x86 和 64 位时才自动选 x64 整包`, async () => {
    const device = withHints(async () => ({ architecture: 'x86', bitness: '64' }))
    assert.equal((await detectPlatform(device))?.bundle?.suffix, suffix)
  })
}

test('macOS 仅展示适配进度，移动设备不推荐整包', async () => {
  const mac = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', maxTouchPoints: 0 }
  const status = await detectPlatform(mac)
  assert.equal(status?.guide, '/develop/platforms#macos')
  assert.equal(status.bundle, undefined)
  assert.equal(await detectPlatform({ ...mac, maxTouchPoints: 5 }), undefined)
  assert.equal(await detectPlatform({ userAgent: 'Mozilla/5.0 (Linux; Android 14; x86_64)' }), undefined)
})
