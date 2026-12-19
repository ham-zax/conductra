// Legacy tracker compatibility only. Remove after the last supported JSON tracker migrates.
import {readFileSync} from 'node:fs'

const [file,...args] = process.argv.slice(2)
const audit = args.includes('--audit')
const required = args.filter(arg=>arg!=='--audit')
const gaps = []
if (!file) throw Error('Supply a tracker path or - for stdin')
const state = JSON.parse(readFileSync(file==='-' ? 0 : file,'utf8'))
const unique = values => values.length === new Set(values).size
const valid = value => typeof value==='string' && value.trim()!==''
const {history} = state
if (!Array.isArray(history) || !history.every(h=>Array.isArray(h) && h.length===2 && h.every(valid)) ||
    !unique(history.map(h=>h[0]))) throw Error('Invalid or repeated event')

// Existing trackers also contain tuple-based milestones, team lists and metadata.
const taskLike = t => t && typeof t==='object' && 'id' in t && 'goal' in t &&
  ('check' in t || 'next' in t || 'status' in t)
const sections = new Set(['roadmap',...required])
for (const [name,rows] of Object.entries(state)) {
  if (Array.isArray(rows) && rows.some(taskLike)) sections.add(name)
}

const statuses = new Set(['Open','Active','Built','Verified','Blocked','Deferred'])
const warnings = []
const seenIds = new Map()
const norm = value => value.trim().toLowerCase()
const isNum = value => typeof value==='number' && Number.isFinite(value) && value>=0
const openDisputes = new Set(['open','needs_test_change'])

for (const name of sections) {
  const tasks = state[name]
  if (!Array.isArray(tasks) || !tasks.length) throw Error('Missing or empty roadmap '+name)
  for (const [index,t] of tasks.entries()) {
    if (!t || ![t.id,t.goal,t.owner,t.check,t.next].every(valid) || !statuses.has(t.status) ||
        (!['Open','Active'].includes(t.status) && !valid(t.evidence))) {
      throw Error('Incomplete task in '+name+' at row '+(index+1))
    }
    const prev = seenIds.get(t.id)
    if (prev && prev!==name) warnings.push(`Duplicate id ${t.id} across ${prev} and ${name}`)
    else seenIds.set(t.id,name)

    const ref = `${name}:${t.id}`
    for (const field of ['model','provider']) {
      const requested=t['requested_'+field], actual=t['actual_'+field]
      if (!valid(requested)) continue
      if (!valid(actual)) {
        if (t.status==='Built' || t.status==='Verified') warnings.push(`${ref} missing actual_${field}`)
      } else if (norm(requested)!==norm(actual)) {
        warnings.push(`${ref} ${field} mismatch (requested=${requested}, actual=${actual})`)
      }
    }
    if (isNum(t.rounds) && isNum(t.max_rounds) && t.rounds>t.max_rounds) {
      warnings.push(`${ref} rounds exceeded max_rounds (${t.rounds}>${t.max_rounds})`)
    } else if (isNum(t.rounds) && t.rounds>=2 && ['Open','Active','Blocked'].includes(t.status)) {
      warnings.push(`${ref} has ${t.rounds} rounds while ${t.status} (review progress and any failed attempts)`)
    }
    if (isNum(t.cost_worker) && !isNum(t.cost_orchestrator)) {
      warnings.push(`${ref} records cost_worker without cost_orchestrator`)
    }
    if (isNum(t.budget_cap) && (isNum(t.cost_worker) || isNum(t.cost_orchestrator))) {
      const total = (isNum(t.cost_worker)?t.cost_worker:0)+(isNum(t.cost_orchestrator)?t.cost_orchestrator:0)
      // Allow for decimal addition rounding while keeping integer units exact.
      const tolerance = Number.isInteger(total) && Number.isInteger(t.budget_cap) ? 0 : Number.EPSILON*t.budget_cap
      if (total-t.budget_cap>tolerance) warnings.push(`${ref} cost ${total} exceeds budget_cap ${t.budget_cap}`)
    }
    if (isNum(t.baseline_test_count) && isNum(t.test_count) && t.test_count<t.baseline_test_count) {
      warnings.push(`${ref} test_count shrank (${t.test_count}<${t.baseline_test_count})`)
    }
    const disputed = t.test_dispute===true || (valid(t.test_dispute) && openDisputes.has(norm(t.test_dispute)))
    if (audit) {
      const need = key => { if (!valid(t[key])) gaps.push(ref+' missing '+key) }
      for (const key of ['critical','contradicted','recurring','resume_ready']) {
        if (key in t && typeof t[key]!=='boolean') gaps.push(ref+' invalid '+key)
      }
      if ('handoff' in t) {
        for (const key of ['assignment','last_event','writer','monitor']) {
          if (!valid(t.handoff?.[key])) gaps.push(ref+' missing handoff.'+key)
        }
      }
      if (t.critical===true || t.contradicted===true) {
        need('evidence')
        need('decision')
      }
      if (['Blocked','Deferred'].includes(t.status)) {
        need('blocker')
        need('resume')
        if (t.resume_ready===true) gaps.push(ref+' resume_ready, reassess hold')
      }
      if (t.status==='Verified') {
        need('journey')
        if (disputed) gaps.push(ref+' open test_dispute')
        if (t.recurring===true) need('prevention')
      }
    }
    if (disputed) {
      warnings.push(`${ref} has open test_dispute`)
    }
    if (['Blocked','Deferred'].includes(t.status)) {
      if ('blocker' in t && !valid(t.blocker)) warnings.push(`${ref} blank blocker`)
      if ('resume' in t && !valid(t.resume)) warnings.push(`${ref} blank resume`)
    }
  }
  if (!unique(tasks.map(t=>t.id))) throw Error('Repeated task in '+name)
}

if (gaps.length) throw Error(gaps.join('\n'))

// Validate all sections first so a malformed later section cannot look like success.
for (const name of sections) {
  const tasks = state[name]
  if (sections.size>1) console.log('['+name+']')
  for (const t of tasks) {
    if (t.status!=='Verified') console.log(t.id,t.status,t.owner,t.next)
  }
  console.log(tasks.filter(t=>t.status==='Verified').length,'of',tasks.length,'recorded as verified')
}
for (const w of warnings) console.warn('WARN:',w)
