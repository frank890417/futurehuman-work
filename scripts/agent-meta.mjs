// 部署最後一步「確認線上是這一版」比對前用：濾掉 Cloudflare AI Search 插進每頁 <head> 的
// <meta name="agent:…" content="…">（agent:instructions、agent:endpoint、agent:method、agent:documentation），
// 其他任何差異照樣讓比對失敗。規則刻意窄：只認 Cloudflare 現在的寫法，它換寫法時閘門會紅燈，不會默默放過。
// 由來：2026-12-04 哲宇開了 AI Search，整頁雜湊從此對不上；16:01 他回總管「好」，同意改成先濾掉 agent:* 再比。
// 反例在 agent-meta.test.mjs。
//
// 用法（stdin → stdout）：curl -s https://futurehuman.work/ | node scripts/agent-meta.mjs | sha256sum
import { pathToFileURL } from 'node:url'

export const AGENT_META = /<meta name="agent:[a-z]+" content="[^"]*">/g

export const stripAgentMeta = html => html.replace(AGENT_META, '')

export const countAgentMeta = html => (html.match(AGENT_META) || []).length

/** 線上與建置都濾掉 agent:* 之後是否逐字相同 */
export const sameAfterStrip = (live, built) => stripAgentMeta(live) === stripAgentMeta(built)

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const chunks = []
  for await (const c of process.stdin) chunks.push(c)
  const html = Buffer.concat(chunks).toString('utf8')
  process.stderr.write(`濾掉 ${countAgentMeta(html)} 個 agent:* meta\n`)
  process.stdout.write(stripAgentMeta(html))
}
