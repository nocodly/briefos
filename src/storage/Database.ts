import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'
import Database from 'better-sqlite3'
import schemaSql from './schema.sql?raw'
import type { ActionItem, TranscriptSegment } from '@shared/types'
import { ftsQuery, keywords, rankCalls, type AgentCallRow, type AgentContext } from './AgentContext'

// =============================================================================
// BriefOSDatabase — all better-sqlite3 access. JSON columns are stringified on
// write and parsed on read (critical rule #9). Column names match schema.sql
// exactly; never rename without updating the schema + skill.
// =============================================================================

// --- Shapes exchanged with the rest of the app ------------------------------

export interface CreateMeetingInput {
  title?: string
  type?: string
  startedAt: string // ISO datetime
  audioPath?: string
  language?: string
}

export interface SummaryInput {
  tldr?: string
  context?: string
  decisions?: unknown[]
  actionItems?: unknown[]
  openQuestions?: unknown[]
  sentiment?: Record<string, unknown>
  keywords?: unknown[]
}

export interface SavePeriodReportInput {
  label: string
  from: string
  to: string
  meetingIds: string[]
  totalDurationS?: number
  executiveSummary?: string
  mainThemes?: unknown[]
  allDecisions?: unknown[]
  openActions?: unknown[]
  recurringQuestions?: unknown[]
  topTopics?: unknown[]
  speakerStats?: unknown[]
  aiInsights?: unknown[]
  keywords?: unknown[]
}

export interface MeetingFilters {
  limit?: number
  offset?: number
  from?: string
  to?: string
}

const parse = <T>(raw: unknown, fallback: T): T => {
  if (typeof raw !== 'string' || raw === '') return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export class BriefOSDatabase {
  private db: Database.Database

  constructor() {
    const dbDir = app.getPath('userData')
    mkdirSync(dbDir, { recursive: true })
    mkdirSync(join(dbDir, 'recordings'), { recursive: true })
    mkdirSync(join(dbDir, 'logs'), { recursive: true })

    const dbPath = join(dbDir, 'data.db')
    console.log('[db] opening', dbPath)
    this.db = new Database(dbPath)
    this.db.pragma('journal_mode = WAL') // concurrent read/write performance
    this.db.pragma('foreign_keys = ON') // enforce CASCADE deletes
    this.init()
  }

  private init(): void {
    // schema.sql is bundled as a string (?raw) so it survives Rollup bundling.
    this.db.exec(schemaSql)
    this.migrate()
    console.log('[db] schema initialized')
  }

  /** Additive column migrations for the Minutama notepad (idempotent). */
  private migrate(): void {
    const cols = new Set(
      (this.db.prepare('PRAGMA table_info(meetings)').all() as { name: string }[]).map((c) => c.name)
    )
    const add = (name: string, ddl: string) => {
      if (!cols.has(name)) this.db.exec(`ALTER TABLE meetings ADD COLUMN ${name} ${ddl}`)
    }
    add('server_id', 'TEXT') //            meeting id from /meeting-start
    add('user_notes', "TEXT DEFAULT ''") // what the user typed during the call
    add('enhanced_notes', 'TEXT') //       AI notes (markdown)
    add('template_id', "TEXT DEFAULT 'general'")
    add('status', "TEXT DEFAULT 'done'") // recording | processing | done
    // Done/undone state for action items (Tasks page). task_key = item text.
    this.db.exec(
      `CREATE TABLE IF NOT EXISTS task_status (
         meeting_id TEXT NOT NULL,
         task_key   TEXT NOT NULL,
         done       INTEGER NOT NULL DEFAULT 0,
         updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
         PRIMARY KEY (meeting_id, task_key)
       )`
    )
  }

  // ─── TASKS (action items across all meetings) ─────────────────────────

  getAllTasks(): {
    meetingId: string
    meetingTitle: string
    startedAt: string
    task: string
    person: string
    deadline: string | null
    dueDate: string | null
    done: boolean
  }[] {
    const rows = this.db
      .prepare(
        `SELECT m.id, m.title, m.started_at, s.action_items
           FROM meetings m JOIN summaries s ON s.meeting_id = m.id
          ORDER BY m.started_at DESC`
      )
      .all() as { id: string; title: string; started_at: string; action_items: string | null }[]
    const done = new Map(
      (this.db.prepare('SELECT meeting_id, task_key, done FROM task_status').all() as {
        meeting_id: string
        task_key: string
        done: number
      }[]).map((r) => [`${r.meeting_id}::${r.task_key}`, r.done === 1])
    )
    const out: ReturnType<BriefOSDatabase['getAllTasks']> = []
    for (const r of rows) {
      const items = parse<ActionItem[]>(r.action_items, [])
      for (const a of items) {
        if (!a?.task) continue
        out.push({
          meetingId: r.id,
          meetingTitle: r.title,
          startedAt: r.started_at,
          task: a.task,
          person: a.person ?? '',
          deadline: a.deadline ?? null,
          dueDate: a.dueDate ?? null,
          done: done.get(`${r.id}::${a.task}`) ?? false
        })
      }
    }
    return out
  }

  // ─── AGENT CHAT (questions across all calls) ──────────────────────────

  private taskDoneMap(): Map<string, boolean> {
    return new Map(
      (this.db.prepare('SELECT meeting_id, task_key, done FROM task_status').all() as {
        meeting_id: string
        task_key: string
        done: number
      }[]).map((r) => [`${r.meeting_id}::${r.task_key}`, r.done === 1])
    )
  }

  private agentRows(): AgentCallRow[] {
    return this.db
      .prepare(
        `SELECT m.id, m.title, m.started_at, m.duration_s, m.enhanced_notes, m.user_notes,
                s.tldr, s.decisions, s.action_items
           FROM meetings m LEFT JOIN summaries s ON s.meeting_id = m.id
          WHERE COALESCE(m.status, 'done') <> 'recording'
          ORDER BY m.started_at DESC
          LIMIT 1000`
      )
      .all() as AgentCallRow[]
  }

  /** The calls a chat question is about (see AgentContext.ts). Local only. */
  agentContext(question: string): AgentContext {
    const rows = this.agentRows()
    const fts = new Map<string, { hits: number; quotes: string[] }>()
    const q = ftsQuery(keywords(question))
    if (q) {
      try {
        const hits = this.db
          .prepare(
            `SELECT meeting_id, speaker, text, rank FROM transcript_fts
              WHERE transcript_fts MATCH ? ORDER BY rank LIMIT 400`
          )
          .all(q) as { meeting_id: string; speaker: string; text: string }[]
        for (const h of hits) {
          const cur = fts.get(h.meeting_id) ?? { hits: 0, quotes: [] }
          cur.hits++
          if (cur.quotes.length < 4) cur.quotes.push(`${h.speaker}: ${h.text.slice(0, 300)}`)
          fts.set(h.meeting_id, cur)
        }
      } catch (err) {
        console.warn('[db] agent fts query failed', (err as Error).message)
      }
    }
    const ctx = rankCalls({ question, rows, fts, done: this.taskDoneMap() })
    console.log('[db] agent context:', ctx.calls.length, 'of', ctx.totalCalls, 'calls, fts hits in', fts.size)
    return ctx
  }

  /**
   * Daily brief: calls of the last 7 days, plus every older call that still
   * has an open task (so promises from a month ago don't get lost).
   */
  agentBrief(now = new Date()): AgentContext {
    const rows = this.agentRows()
    const done = this.taskDoneMap()
    const weekAgo = now.getTime() - 7 * 86_400_000
    const hasOpen = (r: AgentCallRow) => {
      try {
        const items = JSON.parse(r.action_items ?? '[]') as { task?: string }[]
        return items.some((a) => a?.task && !done.get(`${r.id}::${a.task}`))
      } catch {
        return false
      }
    }
    const pick = rows.filter((r) => Date.parse(r.started_at) >= weekAgo || hasOpen(r)).slice(0, 25)
    const ctx = rankCalls({
      question: '',
      rows: pick,
      keepAll: true,
      fts: new Map(),
      done,
      now,
      maxCalls: 25,
      budget: 18_000
    })
    // Only open items matter for the brief.
    for (const c of ctx.calls) c.actionItems = c.actionItems.filter((a) => !a.done)
    return { ...ctx, totalCalls: rows.length }
  }

  setTaskDone(meetingId: string, task: string, done: boolean): void {
    this.db
      .prepare(
        `INSERT INTO task_status (meeting_id, task_key, done, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(meeting_id, task_key) DO UPDATE SET done = excluded.done, updated_at = CURRENT_TIMESTAMP`
      )
      .run(meetingId, task, done ? 1 : 0)
  }

  // ─── NOTEPAD (Minutama) ────────────────────────────────────────────────

  createNote(input: { serverId: string; startedAt: string; templateId: string; language?: string }): string {
    const id = randomUUID()
    this.db
      .prepare(
        `INSERT INTO meetings (id, title, type, started_at, language, server_id, template_id, status)
         VALUES (?, 'Untitled meeting', 'other', ?, ?, ?, ?, 'recording')`
      )
      .run(id, input.startedAt, input.language || 'auto', input.serverId, input.templateId)
    console.log('[db] created note', id)
    return id
  }

  appendSegment(meetingId: string, seg: TranscriptSegment): void {
    this.saveTranscriptSegments(meetingId, [seg])
  }

  /** Replace a meeting's whole transcript (+ search index) atomically. */
  replaceTranscript(meetingId: string, segments: TranscriptSegment[]): void {
    const tx = this.db.transaction(() => {
      this.db.prepare('DELETE FROM transcripts WHERE meeting_id = ?').run(meetingId)
      this.db.prepare('DELETE FROM transcript_fts WHERE meeting_id = ?').run(meetingId)
      this.saveTranscriptSegments(meetingId, segments)
    })
    tx()
  }

  saveUserNotes(meetingId: string, notes: string): void {
    this.db
      .prepare('UPDATE meetings SET user_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(notes, meetingId)
  }

  setNoteStatus(meetingId: string, status: 'recording' | 'processing' | 'done', durationS?: number): void {
    if (durationS !== undefined) {
      this.db
        .prepare('UPDATE meetings SET status = ?, duration_s = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(status, Math.round(durationS), meetingId)
    } else {
      this.db
        .prepare('UPDATE meetings SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(status, meetingId)
    }
  }

  saveEnhanced(
    meetingId: string,
    input: {
      title: string
      notesMarkdown: string
      templateId: string
      actionItems: { text?: string; owner?: string; due?: string; dueDate?: string }[]
      decisions: unknown[]
    }
  ): void {
    // Normalize the AI action items to the stored shape the exporters and
    // Period Reports already understand.
    const actionItems: ActionItem[] = (input.actionItems ?? [])
      .filter((a) => a && typeof a.text === 'string' && a.text.trim())
      .map((a) => ({
        person: a.owner === 'me' ? 'Me' : a.owner === 'them' ? 'Them' : a.owner || '',
        task: a.text!.trim(),
        deadline: a.due || null,
        dueDate: typeof a.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.dueDate) ? a.dueDate : null,
        priority: 'medium'
      }))
    const tx = this.db.transaction(() => {
      this.db
        .prepare(
          `UPDATE meetings SET title = ?, enhanced_notes = ?, template_id = ?, status = 'done',
             updated_at = CURRENT_TIMESTAMP WHERE id = ?`
        )
        .run(this.titleFor(meetingId, input.title), input.notesMarkdown, input.templateId, meetingId)
      // Keep the summaries row in sync so Period Reports + exports still work.
      const firstLine = input.notesMarkdown
        .split('\n')
        .map((l) => l.replace(/^[#>*\-\s]+/, '').trim())
        .find((l) => l.length > 0)
      this.saveSummary(meetingId, {
        tldr: firstLine ?? input.title,
        decisions: input.decisions,
        actionItems
      })
    })
    tx()
    console.log('[db] saved enhanced notes for', meetingId)
  }

  /** Generic AI titles ("Meeting notes") become "Meeting · 14 Nov, 13:05". */
  private titleFor(meetingId: string, title: string | undefined): string {
    const t = (title ?? '').trim()
    if (t && !/^(meeting( notes)?|notes|untitled( meeting)?|summary|нотатки( зустрічі)?|зустріч)$/i.test(t)) return t
    const row = this.db.prepare('SELECT started_at FROM meetings WHERE id = ?').get(meetingId) as
      | { started_at: string }
      | undefined
    const d = row ? new Date(row.started_at) : new Date()
    const when = d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    return `Meeting · ${when}`
  }

  // ─── MEETINGS ──────────────────────────────────────────────────────────

  createMeeting(input: CreateMeetingInput): string {
    const id = randomUUID()
    this.db
      .prepare(
        `INSERT INTO meetings (id, title, type, started_at, audio_path, language)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.title || 'Untitled Meeting',
        input.type || 'other',
        input.startedAt,
        input.audioPath ?? null,
        input.language || 'en'
      )
    console.log('[db] created meeting', id)
    return id
  }

  updateMeeting(id: string, updates: Record<string, unknown>): void {
    const allowed = ['title', 'type', 'duration_s', 'audio_path', 'language', 'accuracy']
    const fields = Object.keys(updates).filter((k) => allowed.includes(k))
    if (!fields.length) return
    const sql = `UPDATE meetings SET ${fields
      .map((f) => `${f} = ?`)
      .join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    this.db.prepare(sql).run(...fields.map((f) => updates[f]), id)
  }

  updateTitle(id: string, title: string): void {
    this.db
      .prepare('UPDATE meetings SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(title, id)
  }

  getMeeting(id: string): Record<string, unknown> | null {
    const meeting = this.db.prepare('SELECT * FROM meetings WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined
    if (!meeting) return null
    meeting.summary = this.getSummary(id)
    meeting.transcript = this.getTranscript(id)
    return meeting
  }

  getAllMeetings(filters: MeetingFilters = {}): Record<string, unknown>[] {
    const { limit = 50, offset = 0, from, to } = filters
    let sql =
      'SELECT m.*, s.tldr FROM meetings m LEFT JOIN summaries s ON s.meeting_id = m.id'
    const params: unknown[] = []
    if (from && to) {
      sql += ' WHERE m.started_at BETWEEN ? AND ?'
      params.push(from, to)
    }
    sql += ' ORDER BY m.started_at DESC LIMIT ? OFFSET ?'
    params.push(limit, offset)
    return this.db.prepare(sql).all(...params) as Record<string, unknown>[]
  }

  /**
   * On start no call is being recorded, so a call still marked "recording"
   * with no transcript and no notes was cut off (app closed mid-call): remove
   * it instead of showing an empty "Untitled meeting · 0s".
   */
  removeEmptyUnfinished(): number {
    const ids = this.db
      .prepare(
        `SELECT m.id FROM meetings m
         WHERE m.status = 'recording'
           AND COALESCE(TRIM(m.user_notes), '') = ''
           AND NOT EXISTS (SELECT 1 FROM transcripts t WHERE t.meeting_id = m.id)`
      )
      .all() as { id: string }[]
    ids.forEach((r) => this.deleteMeeting(r.id))
    if (ids.length) console.log('[db] removed empty unfinished calls:', ids.length)
    return ids.length
  }

  deleteMeeting(id: string): void {
    // CASCADE removes summaries + transcripts; FTS isn't a real table so clean
    // it explicitly to avoid orphaned search rows.
    const tx = this.db.transaction((mid: string) => {
      this.db.prepare('DELETE FROM transcript_fts WHERE meeting_id = ?').run(mid)
      this.db.prepare('DELETE FROM meetings WHERE id = ?').run(mid)
    })
    tx(id)
    console.log('[db] deleted meeting', id)
  }

  getMeetingsInRange(from: string, to: string): Record<string, unknown>[] {
    const rows = this.db
      .prepare(
        `SELECT m.*, s.tldr, s.decisions, s.action_items, s.open_questions, s.keywords
         FROM meetings m
         LEFT JOIN summaries s ON s.meeting_id = m.id
         WHERE m.started_at BETWEEN ? AND ?
         ORDER BY m.started_at ASC`
      )
      .all(from, to) as Record<string, unknown>[]
    return rows.map((row) => ({
      ...row,
      decisions: parse(row.decisions, []),
      action_items: parse(row.action_items, []),
      open_questions: parse(row.open_questions, []),
      keywords: parse(row.keywords, [])
    }))
  }

  searchMeetings(query: string): Record<string, unknown>[] {
    return this.db
      .prepare(
        `SELECT DISTINCT m.id, m.title, m.started_at, m.duration_s,
           snippet(transcript_fts, 0, '<mark>', '</mark>', '...', 20) as excerpt
         FROM transcript_fts
         JOIN meetings m ON m.id = transcript_fts.meeting_id
         WHERE transcript_fts MATCH ?
         ORDER BY rank
         LIMIT 20`
      )
      .all(query) as Record<string, unknown>[]
  }

  // ─── SUMMARIES ─────────────────────────────────────────────────────────

  saveSummary(meetingId: string, summary: SummaryInput): string {
    // Replace any existing summary for this meeting.
    this.db.prepare('DELETE FROM summaries WHERE meeting_id = ?').run(meetingId)
    const id = randomUUID()
    this.db
      .prepare(
        `INSERT INTO summaries
         (id, meeting_id, tldr, context, decisions, action_items, open_questions, sentiment, keywords)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        meetingId,
        summary.tldr ?? null,
        summary.context ?? null,
        JSON.stringify(summary.decisions ?? []),
        JSON.stringify(summary.actionItems ?? []),
        JSON.stringify(summary.openQuestions ?? []),
        JSON.stringify(summary.sentiment ?? {}),
        JSON.stringify(summary.keywords ?? [])
      )
    console.log('[db] saved summary for meeting', meetingId)
    return id
  }

  getSummary(meetingId: string): Record<string, unknown> | null {
    const row = this.db.prepare('SELECT * FROM summaries WHERE meeting_id = ?').get(meetingId) as
      | Record<string, unknown>
      | undefined
    if (!row) return null
    return {
      ...row,
      decisions: parse(row.decisions, []),
      actionItems: parse(row.action_items, []),
      openQuestions: parse(row.open_questions, []),
      sentiment: parse(row.sentiment, {}),
      keywords: parse(row.keywords, [])
    }
  }

  // ─── TRANSCRIPTS ───────────────────────────────────────────────────────

  saveTranscriptSegments(meetingId: string, segments: TranscriptSegment[]): void {
    const insert = this.db.prepare(
      `INSERT INTO transcripts (id, meeting_id, speaker, start_ms, end_ms, text)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    const insertFts = this.db.prepare(
      `INSERT INTO transcript_fts (text, meeting_id, speaker) VALUES (?, ?, ?)`
    )
    const tx = this.db.transaction((segs: TranscriptSegment[]) => {
      for (const seg of segs) {
        insert.run(randomUUID(), meetingId, seg.speaker, seg.startMs, seg.endMs, seg.text)
        insertFts.run(seg.text, meetingId, seg.speaker)
      }
    })
    tx(segments)
    console.log(`[db] saved ${segments.length} transcript segments for`, meetingId)
  }

  getTranscript(meetingId: string): Record<string, unknown>[] {
    return this.db
      .prepare('SELECT * FROM transcripts WHERE meeting_id = ? ORDER BY start_ms ASC')
      .all(meetingId) as Record<string, unknown>[]
  }

  /** Rename a speaker label across a meeting's transcript (SpeakerMapper). */
  renameSpeaker(meetingId: string, from: string, to: string): void {
    const tx = this.db.transaction(() => {
      this.db
        .prepare('UPDATE transcripts SET speaker = ? WHERE meeting_id = ? AND speaker = ?')
        .run(to, meetingId, from)
      this.db
        .prepare('UPDATE transcript_fts SET speaker = ? WHERE meeting_id = ? AND speaker = ?')
        .run(to, meetingId, from)
    })
    tx()
  }

  // ─── PERIOD REPORTS ────────────────────────────────────────────────────

  savePeriodReport(input: SavePeriodReportInput): string {
    const id = randomUUID()
    this.db
      .prepare(
        `INSERT INTO period_reports
         (id, period_label, period_from, period_to, meeting_ids, meeting_count,
          total_duration_s, executive_summary, main_themes, all_decisions, open_actions,
          recurring_questions, top_topics, speaker_stats, ai_insights, keywords)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.label,
        input.from,
        input.to,
        JSON.stringify(input.meetingIds),
        input.meetingIds.length,
        input.totalDurationS ?? 0,
        input.executiveSummary ?? null,
        JSON.stringify(input.mainThemes ?? []),
        JSON.stringify(input.allDecisions ?? []),
        JSON.stringify(input.openActions ?? []),
        JSON.stringify(input.recurringQuestions ?? []),
        JSON.stringify(input.topTopics ?? []),
        JSON.stringify(input.speakerStats ?? []),
        JSON.stringify(input.aiInsights ?? []),
        JSON.stringify(input.keywords ?? [])
      )
    console.log('[db] saved period report', id)
    return id
  }

  getPeriodReport(id: string): Record<string, unknown> | null {
    const row = this.db.prepare('SELECT * FROM period_reports WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined
    if (!row) return null
    const jsonFields = [
      'meeting_ids',
      'main_themes',
      'all_decisions',
      'open_actions',
      'recurring_questions',
      'top_topics',
      'speaker_stats',
      'ai_insights',
      'keywords'
    ]
    for (const f of jsonFields) row[f] = parse(row[f], [])
    return row
  }

  getAllPeriodReports(): Record<string, unknown>[] {
    return this.db
      .prepare(
        `SELECT id, period_label, period_from, period_to, meeting_count, created_at
         FROM period_reports ORDER BY created_at DESC`
      )
      .all() as Record<string, unknown>[]
  }

  close(): void {
    this.db.close()
  }
}

// Single shared connection for the whole main process.
let instance: BriefOSDatabase | null = null
export function getDatabase(): BriefOSDatabase {
  if (!instance) instance = new BriefOSDatabase()
  return instance
}
