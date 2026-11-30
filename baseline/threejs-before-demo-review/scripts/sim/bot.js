// Ghost Station autopilot — runs INSIDE the page (injected with page.addScriptTag by scripts/sim/*.mjs).
//
// It plays the demo the way a keyboard + mouse player does: it turns the camera (yaw, with a turn-rate
// limit like a mouse), holds W / Shift / F, taps E / C / K / digits, and clicks the real puzzle buttons
// in the HUD. It never teleports the player and never edits mission state. Navigation uses the game's
// own A* grid (game.nav), so a route the bot cannot walk is a route a player cannot walk either.
//
// Every frame it also audits the run: player inside a collider, off the walkable area, NaN position,
// stuck time, deaths, Eco chases, oxygen minimum and the time each objective was completed.
;(() => {
  const DT = 1 / 60
  const RADIUS = 0.33

  function mulberry(seed) {
    let a = seed >>> 0
    return () => {
      a = (a + 0x6d2b79f5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  function shuffle(list, rand) {
    const out = [...list]
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1))
      ;[out[i], out[j]] = [out[j], out[i]]
    }
    return out
  }

  function angleDelta(a, b) {
    return Math.atan2(Math.sin(b - a), Math.cos(b - a))
  }

  /** Solve a lights-out board by brute force over every press subset (3×3 → 512 options). */
  function solveLightsOut(cells, cols, rows) {
    const n = cols * rows
    for (let mask = 0; mask < 1 << n; mask += 1) {
      const board = [...cells]
      for (let index = 0; index < n; index += 1) {
        if (!(mask & (1 << index))) continue
        const x = index % cols
        const y = Math.floor(index / cols)
        for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx
          const ny = y + dy
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue
          board[ny * cols + nx] = !board[ny * cols + nx]
        }
      }
      if (board.every(Boolean)) return [...Array(n).keys()].filter(index => mask & (1 << index))
    }
    return null
  }

  function create(options = {}) {
    const { game, input, level } = window.__game
    const opts = {
      seed: 1,
      eco: 'active', // 'active' | 'frozen' (harness freezes the Eco to test pure progression)
      hide: true, // hide in wardrobes when chased
      sideQuests: true,
      maxTurn: 0.22, // rad per frame ≈ 13 rad/s, a fast but human mouse flick
      ...options,
    }
    const rand = mulberry(opts.seed)
    const byId = Object.fromEntries(level.INTERACTABLES.map(def => [def.id, def]))
    const genOrder = shuffle(['genA', 'genB', 'genC'], rand)
    const conOrder = shuffle(['con1', 'con2', 'con3'], rand)
    const side = opts.sideQuests ? shuffle(['npc.lucas', 'npc.passageira', 'note.security', 'note.power', 'note.wagon', 'sealed.npc3', 'sealed.u2'], rand).slice(0, 2 + Math.floor(rand() * 4)) : []
    const useDomDigits = rand() < 0.5
    const exitWithE = rand() < 0.35 // some players press E at the elevator, others just walk out

    const s = {
      frames: 0,
      done: false,
      fail: null,
      goal: null,
      goalKey: '',
      goalFrames: 0,
      path: [],
      wp: 0,
      pathFor: '',
      pathAge: 0,
      approach: new Map(),
      cooldown: 0,
      puzzlePlan: null,
      puzzleNext: 0,
      qteDelay: -1,
      sideDone: new Set(),
      hide: null,
      lastMissions: 0,
      timeline: [],
      // audit
      insideFrames: 0,
      insideRun: 0,
      maxInsideRun: 0,
      offGridFrames: 0,
      nanFrames: 0,
      stuckEvents: [],
      stuckWindow: { x: 0, z: 0, frames: 0, moving: 0 },
      unstuckPresses: 0,
      strafe: 0,
      strafeKey: 'KeyA',
      deaths: [],
      wasDead: false,
      chases: 0,
      lastEcoState: '',
      hides: 0,
      crouchToggles: 0,
      sprintFrames: 0,
      walked: 0,
      prev: null,
      minOxygen: 100,
      cranks: 0,
      puzzlesSolved: 0,
      sideLog: [],
      notes: [],
      maxSpeed: 0,
      navFails: 0,
    }

    const keys = input.keys
    const m = id => game.missions.isDone(id)
    const inv = id => game.inventory.has(id)
    const pos = () => game.player.position
    const note = text => {
      if (s.notes.length < 80) s.notes.push(`${(s.frames * DT).toFixed(1)}s ${text}`)
    }

    function setKey(code, down) {
      if (down) keys.add(code)
      else keys.delete(code)
    }
    function press(action) {
      input.pressed_.add(action)
    }
    function face(x, z, pitch = 0) {
      const p = pos()
      const target = Math.atan2(-(x - p.x), -(z - p.z))
      const delta = angleDelta(game.player.yaw, target)
      game.player.yaw += Math.max(-opts.maxTurn, Math.min(opts.maxTurn, delta))
      game.player.pitch = pitch
      return Math.abs(delta)
    }

    // ── navigation ─────────────────────────────────────────────────────────
    function startCell() {
      // The nav grid is conservative (0.42 m clearance) so near walls the player can stand in a
      // non-walkable cell; pick the nearest walkable cell that is actually visible from here.
      const p = pos()
      const nav = game.nav
      const c = nav.toCell(p.x, p.z)
      let best = null
      let bestD = Infinity
      for (let di = -2; di <= 2; di += 1) {
        for (let dj = -2; dj <= 2; dj += 1) {
          if (!nav.isWalkable(c.i + di, c.j + dj)) continue
          const w = nav.toWorld(c.i + di, c.j + dj)
          const d = Math.hypot(w.x - p.x, w.z - p.z)
          if (d < bestD && !game.world.collision.segmentBlocked(p.x, p.z, w.x, w.z, 0.05)) {
            best = w
            bestD = d
          }
        }
      }
      return best ?? { x: p.x, z: p.z }
    }

    /** Walkable cell from which an interactable is in range and in line of sight. */
    function approachFor(def) {
      const key = `${def.id}:${game.navRebuilds}`
      if (s.approach.has(key)) return s.approach.get(key)
      const nav = game.nav
      const reach = Math.min((def.radius ?? 2) * 0.72, 1.9)
      const c = nav.toCell(def.x, def.z)
      const candidates = []
      const ring = Math.ceil(reach / nav.cell) + 1
      for (let di = -ring; di <= ring; di += 1) {
        for (let dj = -ring; dj <= ring; dj += 1) {
          if (!nav.isWalkable(c.i + di, c.j + dj)) continue
          const w = nav.toWorld(c.i + di, c.j + dj)
          const d = Math.hypot(w.x - def.x, w.z - def.z)
          if (d > reach) continue
          if (!game.world.collision.lineOfSight(w.x, w.z, def.x, def.z)) continue
          candidates.push({ ...w, d })
        }
      }
      candidates.sort((a, b) => a.d - b.d)
      const from = startCell()
      let chosen = null
      for (const cand of candidates.slice(0, 8)) {
        const path = nav.findPath(from, cand)
        if (path.length) {
          chosen = cand
          break
        }
      }
      if (!chosen) chosen = candidates[0] ?? nav.nearestWalkable(def.x, def.z)
      s.approach.set(key, chosen)
      return chosen
    }

    function planPath(x, z) {
      const from = startCell()
      const path = game.nav.findPath(from, { x, z })
      if (!path.length) {
        s.navFails += 1
        s.path = [{ x, z }]
      } else {
        s.path = [...path, { x, z }]
      }
      s.wp = 0
      s.pathAge = 0
    }

    /** Steer along the path; returns true when within `tol` of the destination. */
    function walkTo(x, z, { tol = 0.35, sprint = false, crouch = null, pathKey = `${x.toFixed(1)},${z.toFixed(1)}` } = {}) {
      const p = pos()
      if (Math.hypot(x - p.x, z - p.z) <= tol) return true
      if (s.pathFor !== pathKey || s.pathAge > 240 || !s.path.length) {
        s.pathFor = pathKey
        planPath(x, z)
      }
      s.pathAge += 1
      // Look ahead to the farthest waypoint with a clear swept corridor.
      let target = Math.min(s.wp, s.path.length - 1)
      for (let k = s.path.length - 1; k >= s.wp; k -= 1) {
        const w = s.path[k]
        if (k - s.wp > 8) continue
        if (!game.world.collision.segmentBlocked(p.x, p.z, w.x, w.z, RADIUS + 0.04)) {
          target = k
          break
        }
      }
      s.wp = target
      const w = s.path[target]
      if (target < s.path.length - 1 && Math.hypot(w.x - p.x, w.z - p.z) < 0.3) s.wp = target + 1
      const turn = face(w.x, w.z)
      // Real players slow down for sharp turns; keep W held unless facing far away from the target.
      const forward = turn < 1.2
      if (s.strafe > 0) {
        s.strafe -= 1
        setKey(s.strafeKey, true)
      }
      setKey('KeyW', forward)
      setKey('ShiftLeft', sprint && forward)
      if (crouch !== null && game.player.crouching !== crouch && !sprint && s.cooldown <= 0) {
        press('crouch')
        s.crouchToggles += 1
        s.cooldown = 8
      }
      s.stuckWindow.moving += forward ? 1 : 0
      return false
    }

    // ── objectives ─────────────────────────────────────────────────────────
    function nearestFuse(near) {
      const fuses = ['pickup.fuseA', 'pickup.fuseB', 'pickup.fuseC'].map(id => byId[id]).filter(def => game.isAvailable(def))
      fuses.sort((a, b) => Math.hypot(a.x - near.x, a.z - near.z) - Math.hypot(b.x - near.x, b.z - near.z))
      return fuses[0] ?? null
    }

    function decide() {
      if (game.mode === 'dead') return { kind: 'wait', why: 'dead' }
      if (game.mode === 'ending' || m('demoEnd.credits')) return { kind: 'done' }
      if (game.endingStage > 0) return { kind: 'wait', why: 'ending' }
      if (game.qte) return { kind: 'qte' }
      if (game.puzzle) return { kind: 'puzzle' }
      if (game.noteOpen || game.radioOpen) return { kind: 'close' }
      if (game.verifyId) return { kind: 'verify' }
      if (game.player.isHiding) return { kind: 'hidden' }

      // Danger: hide when the Eco is chasing close by and a wardrobe is near.
      const eco = game.eco
      const p = pos()
      const ecoDist = Math.hypot(eco.position.x - p.x, eco.position.z - p.z)
      const finalChase = m('systems.con3') && !m('escape.doors')
      if (opts.hide && !finalChase && eco.state === 'chase' && ecoDist < 10) {
        const wardrobe = level.WARDROBES.map(w => ({ w, d: Math.hypot(w.x - p.x, w.z - p.z) }))
          .filter(e => e.d < 6 && game.world.collision.lineOfSight(p.x, p.z, e.w.x, e.w.z))
          .sort((a, b) => a.d - b.d)[0]
        if (wardrobe && !s.hide?.rejected?.has(wardrobe.w.id)) return { kind: 'hide', wardrobe: wardrobe.w }
      }

      if (!m('arrival.exit')) {
        if (game.world.doorOpenAmount('door.elevator') < 0.5) return { kind: 'wait', why: 'elevator' }
        return exitWithE ? { kind: 'interact', id: 'elevator.exit' } : { kind: 'goto', x: 0, z: 23.8 }
      }
      if (!m('shift.terminal')) return { kind: 'hold', id: 'post.terminal' }
      if (!m('blackout.lights')) return { kind: 'hold', id: 'breaker' }
      if (!m('systems.con3') && (game.oxygen < 38 || (game.ventilation < 12 && game.oxygen < 70))) return { kind: 'hold', id: 'vent.crank', why: 'oxygen' }
      if (!m('blackout.vent')) return { kind: 'hold', id: 'vent.crank' }
      if (!m('blackout.report')) return { kind: 'hold', id: 'post.terminal' }
      if (!m('eco.discover')) return { kind: 'wait', why: 'reveal' }

      for (const id of side) {
        if (s.sideDone.has(id)) continue
        if (game.isAvailable(byId[id])) return { kind: 'interact', id, side: true }
        s.sideDone.add(id)
      }

      for (const gen of genOrder) {
        if (m(gen)) continue
        const def = byId[gen]
        if (!inv('fuse')) {
          const fuse = nearestFuse(def)
          if (fuse) return { kind: 'interact', id: fuse.id }
        }
        if (gen === 'genA' && !inv('wrench')) return { kind: 'interact', id: 'pickup.wrench' }
        return { kind: 'interact', id: gen }
      }
      if (!m('systems.door')) {
        if (!inv('key')) return { kind: 'interact', id: 'pickup.key' }
        return { kind: 'interact', id: 'systems.door' }
      }
      for (const con of conOrder) if (!m(`systems.${con}`)) return { kind: 'interact', id: con }
      if (!m('escape.run')) return { kind: 'goto', x: 0, z: 19.2, sprint: true }
      if (!m('escape.doors')) return { kind: 'interact', id: 'exit.panel', sprint: true }
      return { kind: 'wait', why: 'credits' }
    }

    // ── per-goal behaviour ─────────────────────────────────────────────────
    function ecoPolicy() {
      const eco = game.eco
      const p = pos()
      const d = Math.hypot(eco.position.x - p.x, eco.position.z - p.z)
      const finalChase = m('systems.con3') && !m('escape.doors')
      const chasing = eco.state === 'chase'
      const sprint = (chasing && d < 16) || finalChase
      const crouch = !sprint && eco.state !== 'dormant' && eco.state !== 'scripted' && d < 13 && opts.eco === 'active'
      return { sprint: sprint && game.player.stamina > 12, crouch }
    }

    function doInteract(goal, hold) {
      const def = byId[goal.id]
      const p = pos()
      const dist = Math.hypot(def.x - p.x, def.z - p.z)
      const policy = ecoPolicy()
      const inRange = dist <= (def.radius ?? 2) * 0.9 && game.world.collision.lineOfSight(p.x, p.z, def.x, def.z)
      if (!inRange || (s.goalFrames > 90 && game.focus?.id !== def.id && dist > 0.8)) {
        const a = s.goalFrames > 90 && inRange ? { x: def.x, z: def.z } : approachFor(def)
        walkTo(a.x, a.z, { tol: 0.3, sprint: policy.sprint || !!goal.sprint, crouch: policy.crouch, pathKey: `i:${def.id}:${s.goalFrames > 90 && inRange ? 'close' : 'a'}` })
        return
      }
      face(def.x, def.z, -0.12)
      if (game.focus?.id !== def.id) return
      if (hold) {
        setKey('KeyF', true)
        return
      }
      if (s.cooldown <= 0) {
        press('interact')
        s.cooldown = 24
        if (goal.side) {
          s.sideDone.add(def.id)
          s.sideLog.push(def.id)
        }
      }
    }

    function doPuzzle() {
      const puzzle = game.puzzle
      if (puzzle.solved) return
      if (puzzle.kind === 'gauge') {
        const [lo, hi] = puzzle.zone
        setKey('KeyF', puzzle.pressure < (lo + hi) / 2)
        return
      }
      if (s.puzzleNext > 0) {
        s.puzzleNext -= 1
        return
      }
      if (puzzle.kind === 'lightsOut') {
        if (!s.puzzlePlan || s.puzzlePlan.puzzle !== puzzle) s.puzzlePlan = { puzzle, moves: solveLightsOut(puzzle.cells, puzzle.cols, puzzle.rows) ?? [] }
        const move = s.puzzlePlan.moves.shift()
        if (move === undefined) return
        const button = document.querySelector(`.circuit[data-cell="${move}"]`)
        if (button) button.click()
        else game.puzzleCell(move)
        s.puzzleNext = 10 + Math.floor(rand() * 12)
        return
      }
      if (puzzle.kind === 'sequence') {
        const digit = puzzle.target[puzzle.entered.length]
        if (digit === undefined) return
        if (useDomDigits) {
          const button = document.querySelector(`.seq-key[data-digit="${digit}"]`)
          if (button) button.click()
          else game.puzzleDigit(digit)
        } else {
          input.digits.add(digit) // same as pressing the number key
        }
        s.puzzleNext = 12 + Math.floor(rand() * 14)
      }
    }

    function doHide(goal) {
      const w = goal.wardrobe
      s.hide ??= { rejected: new Set() }
      const spot = game.wardrobeExitSpot(w)
      const p = pos()
      if (Math.hypot(spot.x - p.x, spot.z - p.z) > 0.5 || Math.hypot(w.x - p.x, w.z - p.z) > 1.8) {
        walkTo(spot.x, spot.z, { tol: 0.4, sprint: true, pathKey: `h:${w.id}` })
        return
      }
      face(w.x, w.z)
      if (s.cooldown <= 0 && !game.focus) {
        press('interact') // "Verificar armário"
        s.cooldown = 20
        s.hide.target = w.id
      }
    }

    function doVerify() {
      // Ask one question (noise!) only if the answer already glitches, otherwise enter. A glitching
      // answer means it may be the wardrobe creature: refuse and keep running.
      const data = game.verifyData
      if (s.cooldown > 0) return
      if (data?.glitch) {
        s.hide?.rejected?.add(game.verifyId)
        press('interact') // close
        note(`armário ${game.verifyId} recusado (resposta estranha)`)
      } else {
        press('use') // F = entrar
        s.hides += 1
        s.hide = { ...(s.hide ?? { rejected: new Set() }), since: s.frames }
        note(`escondido em ${game.verifyId}`)
      }
      s.cooldown = 20
    }

    function doHidden() {
      const eco = game.eco
      const p = pos()
      const d = Math.hypot(eco.position.x - p.x, eco.position.z - p.z)
      const waited = s.frames - (s.hide?.since ?? s.frames)
      if (s.cooldown <= 0 && waited > 240 && (eco.state === 'patrol' || eco.state === 'dormant' || d > 12)) {
        press('interact')
        s.cooldown = 30
        s.hide.rejected = new Set()
      } else if (waited > 60 * 45 && s.cooldown <= 0) {
        press('interact')
        s.cooldown = 30
      }
    }

    // ── audit ──────────────────────────────────────────────────────────────
    function audit() {
      const p = pos()
      if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) s.nanFrames += 1
      const free = game.player.isHiding || game.player.cinematic || game.mode !== 'playing'
      if (!free && game.world.collision.blocked(p.x, p.z, RADIUS)) {
        s.insideFrames += 1
        s.insideRun += 1
        s.maxInsideRun = Math.max(s.maxInsideRun, s.insideRun)
      } else s.insideRun = 0
      if (!free && s.frames % 30 === 0 && !game.nav.nearestWalkable(p.x, p.z, 2)) s.offGridFrames += 1
      if (s.prev && game.mode === 'playing' && !free) {
        const step = Math.hypot(p.x - s.prev.x, p.z - s.prev.z)
        if (step < 1) {
          s.walked += step
          s.maxSpeed = Math.max(s.maxSpeed, step / DT)
        }
      }
      s.prev = { x: p.x, z: p.z }
      if (game.player.sprinting) s.sprintFrames += 1
      if (game.missions.isDone('shift.terminal')) s.minOxygen = Math.min(s.minOxygen, game.oxygen)
      if (game.eco.state !== s.lastEcoState) {
        if (game.eco.state === 'chase') s.chases += 1
        s.lastEcoState = game.eco.state
      }
      const ids = game.missions.completedIds
      if (ids.length !== s.lastMissions) {
        for (const id of ids) if (!s.timeline.some(entry => entry.id === id)) s.timeline.push({ id, t: Number((s.frames * DT).toFixed(1)) })
        s.lastMissions = ids.length
      }
      const dead = game.mode === 'dead'
      if (dead && !s.wasDead) {
        const title = document.querySelector('.screen-death h2, .death-title, [data-death-title]')?.textContent?.trim() ?? '?'
        s.deaths.push({ t: Number((s.frames * DT).toFixed(1)), at: [Number(p.x.toFixed(1)), Number(p.z.toFixed(1))], eco: game.eco.state, oxygen: Math.round(game.oxygen), title })
        s.path = []
        s.approach.clear()
      }
      s.wasDead = dead
      // Stuck detector: 1.5 s window with W held and almost no displacement.
      const sw = s.stuckWindow
      sw.frames += 1
      if (sw.frames >= 90) {
        const moved = Math.hypot(p.x - sw.x, p.z - sw.z)
        if (sw.moving > 70 && moved < 0.25 && game.mode === 'playing' && !game.player.isHiding) {
          s.stuckEvents.push({ t: Number((s.frames * DT).toFixed(1)), at: [Number(p.x.toFixed(2)), Number(p.z.toFixed(2))], goal: s.goalKey })
          s.path = []
          s.pathFor = ''
          s.strafe = 25
          s.strafeKey = rand() < 0.5 ? 'KeyA' : 'KeyD'
          const recent = s.stuckEvents.filter(e => e.goal === s.goalKey && s.frames * DT - e.t < 12)
          if (recent.length >= 4) {
            press('unstuck') // K — DESENCRAVAR
            s.unstuckPresses += 1
            note(`K (desencravar) em ${p.x.toFixed(1)},${p.z.toFixed(1)} a caminho de ${s.goalKey}`)
          }
        }
        sw.x = p.x
        sw.z = p.z
        sw.frames = 0
        sw.moving = 0
      }
    }

    function frame() {
      for (const code of ['KeyW', 'KeyA', 'KeyD', 'ShiftLeft', 'KeyF']) keys.delete(code)
      if (opts.eco === 'frozen' && game.eco.state !== 'dormant' && !(m('systems.con3') && !m('escape.doors'))) game.eco.frozen = true
      if (opts.eco === 'frozen' && m('systems.con3')) game.eco.frozen = false
      s.cooldown -= 1
      const goal = decide()
      const key = goal.kind + ':' + (goal.id ?? goal.why ?? goal.wardrobe?.id ?? `${goal.x},${goal.z}`)
      if (key !== s.goalKey) {
        s.goalKey = key
        s.goalFrames = 0
        if (goal.kind !== 'puzzle') s.puzzlePlan = null
      }
      s.goalFrames += 1
      switch (goal.kind) {
        case 'done':
          s.done = true
          break
        case 'wait':
          break
        case 'goto': {
          const policy = ecoPolicy()
          walkTo(goal.x, goal.z, { tol: 0.5, sprint: !!goal.sprint || policy.sprint, crouch: policy.crouch })
          break
        }
        case 'interact':
          doInteract(goal, false)
          break
        case 'hold':
          doInteract(goal, true)
          if (goal.id === 'vent.crank' && game.focus?.id === 'vent.crank' && game.holdTime > 2.5) s.cranks += 1
          break
        case 'puzzle':
          doPuzzle()
          break
        case 'qte':
          if (s.qteDelay < 0) s.qteDelay = Math.floor((0.2 + rand() * 0.8) * 60)
          if (s.qteDelay-- <= 0) {
            press('interact')
            s.qteDelay = -1
          }
          break
        case 'close':
          if (s.cooldown <= 0) {
            press('interact')
            s.cooldown = 30 + Math.floor(rand() * 60)
          }
          break
        case 'verify':
          doVerify()
          break
        case 'hide':
          doHide(goal)
          break
        case 'hidden':
          doHidden()
          break
      }
      input.update(DT)
      game.step(DT)
      input.endFrame()
      s.frames += 1
      audit()
      if (game.puzzle === null && s.puzzlePlan) {
        s.puzzlesSolved += 1
        s.puzzlePlan = null
      }
    }

    return {
      opts,
      state: s,
      plan: { genOrder, conOrder, side, useDomDigits, exitWithE },
      run(frames) {
        for (let i = 0; i < frames && !s.done; i += 1) frame()
        return this.summary()
      },
      summary() {
        const p = pos()
        return {
          done: s.done,
          t: Number((s.frames * DT).toFixed(1)),
          frames: s.frames,
          goal: s.goalKey,
          missions: game.missions.completedIds.length,
          position: [Number(p.x.toFixed(2)), Number(p.z.toFixed(2))],
          deaths: s.deaths.length,
          stuck: s.stuckEvents.length,
          inside: s.insideFrames,
        }
      },
      report() {
        return {
          seed: opts.seed,
          eco: opts.eco,
          hide: opts.hide,
          plan: { genOrder, conOrder, side, useDomDigits, exitWithE },
          completed: s.done,
          gameSeconds: Number((s.frames * DT).toFixed(1)),
          timeline: s.timeline,
          deaths: s.deaths,
          stuckEvents: s.stuckEvents,
          unstuckPresses: s.unstuckPresses,
          gameUnstuckCount: game.debug().unstuck,
          insideColliderFrames: s.insideFrames,
          maxInsideRun: s.maxInsideRun,
          offGridSamples: s.offGridFrames,
          nanFrames: s.nanFrames,
          chases: s.chases,
          hides: s.hides,
          crouchToggles: s.crouchToggles,
          sprintSeconds: Number((s.sprintFrames * DT).toFixed(1)),
          walkedMeters: Math.round(s.walked),
          maxSpeed: Number(s.maxSpeed.toFixed(2)),
          minOxygen: Math.round(s.minOxygen),
          navFails: s.navFails,
          navRebuilds: game.debug().navRebuilds,
          sideQuests: s.sideLog,
          notes: s.notes,
          final: game.debug(),
          missions: game.missions.completedIds,
        }
      },
    }
  }

  window.__bot = { create, solveLightsOut }
})()
