import { chromium } from 'playwright'

const url = process.env.SCREENSHOT_URL || 'http://127.0.0.1:3000/'
const prefix = process.env.SCREENSHOT_PREFIX || 'shot'

const viewports = [
  { name: '360x800', width: 360, height: 800 },
  { name: '390x844', width: 390, height: 844 },
]

const browser = await chromium.launch()
const page = await browser.newPage()

for (const vp of viewports) {
  await page.setViewportSize({ width: vp.width, height: vp.height })
  await page.goto(url, { waitUntil: 'networkidle', timeout: 120_000 })
  await page.waitForTimeout(800)
  const path = `/opt/cursor/artifacts/${prefix}-home-${vp.name}.png`
  await page.screenshot({ path, fullPage: false })
  console.log('wrote', path)
}

await browser.close()