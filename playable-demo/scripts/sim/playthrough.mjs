#!/usr/bin/env node
// Full-playthrough simulation: an autopilot (scripts/sim/bot.js) plays the whole demo, from the
// elevator to the credits, on many seeds, with the Eco active (normal game) and frozen (control).
//
//   node scripts/sim/playthrough.mjs [--runs 12] [--seed 1] [--eco mixed|active|frozen]
//                                    [--parallel 4] [--max-minutes 40] [--out docs/qa/sim-playthrough.json]
//
// A run PASSES when it reaches `demoEnd.credits` with: zero frames inside a collider, no NaN position,
// no page errors, no manual position recovery needed, and every objective completed in order.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SWIFTSHADER, openGame, parseArgs, startRun } from './lib.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const args = parseArgs()
const RUNS = Number(args.runs ?? 12)
const SEED = Number(args.seed ?? 1)
const ECO = String(args.eco ?? 'mixed')
const PARALLEL = Number(args.parallel ?? 4)
const SIDE_QUESTS = args['side-quests'] === undefined
  ? null
  : !['false', 'off', '0', 'no'].includes(String(args['side-quests']).toLowerCase())
const MAX_FRAMES = Math.round(Number(args['max-minutes'] ?? 40) * 60 * 60)
const OUT = resolve(process.cwd(), String(args.out ?? 'docs/qa/sim-playthrough.json'))
const CHUNK = 1200

const PRELUDE_ORDER = [
  'arrival.exit', 'shift.terminal', 'blackout.lights', 'blackout.vent', 'blackout.report', 'eco.discover',
]

function config(index) {
  const seed = SEED + index
  const eco = ECO === 'mixed' ? (index % 3 === 2 ? 'frozen' : 'active') : ECO
  const sideQuests = SIDE_QUESTS ?? index % 4 !== 3
  return { seed, eco, hide: index % 2 === 0, sideQuests }
}

async function playOne(browser, index) {
  const cfg = config(index)
  const started = Date.now()
  const session = await openGame({ browser })
  const { page, errors } = session
  try {
    await page.addScriptTag({ path: resolve(here, 'bot.js') })
    await startRun(page)
    await page.evaluate(c => {
      window.__autopilot = window.__bot.create(c)
    }, cfg)
    let summary = null
    let lastLog = 0
    while (true) {
      summary = await page.evaluate(n => window.__autopilot.run(n), CHUNK)
      if (summary.done || summary.frames >= MAX_FRAMES) break
      if (summary.t - lastLog >= 120) {
        lastLog = summary.t
        console.log(`  [run ${index + 1} seed ${cfg.seed} ${cfg.eco}] t=${summary.t}s missions=${summary.missions} goal=${summary.goal} pos=${summary.position} deaths=${summary.deaths} stuck=${summary.stuck}`)
      }
    }
    const report = await page.evaluate(() => window.__autopilot.report())
    const ids = report.timeline.map(e => e.id)
    const generators = ['genA', 'genB', 'genC']
    const escapeIndex = ids.indexOf('escape.run')
    const orderOk = PRELUDE_ORDER.every((id, k) => ids.includes(id) && (k === 0 || ids.indexOf(PRELUDE_ORDER[k - 1]) < ids.indexOf(id)))
      && generators.every(id => ids.includes(id) && ids.indexOf(id) < escapeIndex)
      && escapeIndex >= 0 && escapeIndex < ids.indexOf('escape.doors')
      && ids.indexOf('escape.doors') < ids.indexOf('demoEnd.credits')
    const checks = {
      reachedCredits: report.completed && report.missions.includes('demoEnd.credits'),
      neverInsideCollider: report.insideColliderFrames === 0,
      noNaN: report.nanFrames === 0,
      noPageErrors: errors.length === 0,
      neverNeededK: report.unstuckPresses === 0,
      objectiveOrder: orderOk,
      threeGenerators: generators.every(id => report.missions.includes(id)),
      escapeWithoutSystems: !['systems.key', 'systems.door', 'systems.con1', 'systems.con2', 'systems.con3'].some(id => report.missions.includes(id)),
    }
    const pass = Object.values(checks).every(Boolean)
    return { index: index + 1, ...cfg, pass, checks, wallSeconds: Math.round((Date.now() - started) / 1000), errors: errors.slice(0, 10), ...report }
  } finally {
    await session.close()
  }
}

async function main() {
  console.log(`Playthrough simulation: ${RUNS} runs, seeds ${SEED}..${SEED + RUNS - 1}, eco=${ECO}, parallel=${PARALLEL}`)
  const browser = await chromium.launch({ headless: true, args: SWIFTSHADER })
  const results = []
  let next = 0
  async function worker() {
    while (next < RUNS) {
      const index = next
      next += 1
      try {
        const result = await playOne(browser, index)
        results.push(result)
        const t = result.timeline.find(e => e.id === 'demoEnd.credits')?.t ?? '-'
        console.log(`${result.pass ? 'PASS' : 'FAIL'} run ${result.index} seed=${result.seed} eco=${result.eco} hide=${result.hide} credits@${t}s deaths=${result.deaths.length} stuck=${result.stuckEvents.length} K=${result.unstuckPresses} inside=${result.insideColliderFrames} chases=${result.chases} hides=${result.hides} O2min=${result.minOxygen}% walked=${result.walkedMeters}m wall=${result.wallSeconds}s`)
        if (!result.pass) console.log('   failed checks:', Object.entries(result.checks).filter(([, ok]) => !ok).map(([k]) => k).join(', '), result.errors.join(' | '))
      } catch (error) {
        console.log(`ERROR run ${index + 1}: ${error.message}`)
        results.push({ index: index + 1, ...config(index), pass: false, crash: error.message })
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(PARALLEL, RUNS) }, worker))
  await browser.close()
  results.sort((a, b) => a.index - b.index)
  const passed = results.filter(r => r.pass).length
  const done = results.filter(r => r.completed)
  const avg = list => (list.length ? Number((list.reduce((a, b) => a + b, 0) / list.length).toFixed(1)) : null)
  const summary = {
    generatedAt: new Date().toISOString(),
    runs: RUNS,
    passed,
    failed: RUNS - passed,
    completedCredits: done.length,
    avgGameMinutes: avg(done.map(r => r.gameSeconds / 60)),
    totalDeaths: results.reduce((a, r) => a + (r.deaths?.length ?? 0), 0),
    totalStuckEvents: results.reduce((a, r) => a + (r.stuckEvents?.length ?? 0), 0),
    totalKPresses: results.reduce((a, r) => a + (r.unstuckPresses ?? 0), 0),
    totalInsideFrames: results.reduce((a, r) => a + (r.insideColliderFrames ?? 0), 0),
    totalChases: results.reduce((a, r) => a + (r.chases ?? 0), 0),
    totalHides: results.reduce((a, r) => a + (r.hides ?? 0), 0),
    totalWalkedKm: Number((results.reduce((a, r) => a + (r.walkedMeters ?? 0), 0) / 1000).toFixed(2)),
  }
  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, JSON.stringify({ summary, results }, null, 2))
  console.log(`\n${passed}/${RUNS} runs passed · credits reached ${done.length}/${RUNS} · avg ${summary.avgGameMinutes} min · deaths ${summary.totalDeaths} · stuck events ${summary.totalStuckEvents} · K presses ${summary.totalKPresses} · inside-collider frames ${summary.totalInsideFrames}`)
  console.log(`Report: ${OUT}`)
  process.exitCode = passed === RUNS ? 0 : 1
}

main().catch(error => {
  console.error(error)
  process.exit(1)
})
