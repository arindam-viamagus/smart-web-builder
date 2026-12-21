import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Build, BuildState, SiteStatus } from '../types'

const PANE = 'website-publishing'
const TITLE = 'Website'

const SITE = {
  draft: 'https://smart-web-builder-draft.vercel.app',
  live: 'https://smart-web-builder.vercel.app',
  vercelTeam: 'https://vercel.com/creativearindams-projects',
  vercelDraft: 'https://vercel.com/creativearindams-projects/smart-web-builder-draft',
  vercelLive: 'https://vercel.com/creativearindams-projects/smart-web-builder',
  repo: 'arindam-viamagus/smart-web-builder',
}
const GITHUB = `https://github.com/${SITE.repo}`

// Change the tag when SiteStatus's fields change: it declines what an earlier
// version stored, which outlives a reload.
const status = atom({ plugin: 'website-publishing', key: 'status' } as const, null, {
  shape: 'status-1',
})
const isRefreshing = atom({ plugin: 'website-publishing', key: 'isRefreshing' } as const, false)

// ---------- Reading the state of the site ----------

type Run = (argv: string[]) => Promise<string | undefined>

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const shortDate = (iso: string) => {
  const [, m, d] = iso.split('-')
  return m && d ? `${Number(d)} ${MONTHS[Number(m) - 1] ?? ''}` : iso
}
const clockTime = () => {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

const buildState = (s: string | undefined): BuildState =>
  s === 'success' ? 'ready'
  : s === 'pending' || s === 'queued' || s === 'in_progress' ? 'building'
  : s === 'failure' || s === 'error' || s === 'cancelled' || s === 'timed_out' ? 'failed'
  : 'unknown'

async function readBuild(gh: Run, ref: string): Promise<Build> {
  const out = await gh([
    'api', `repos/${SITE.repo}/commits/${ref}/status`, '--jq',
    '.statuses[] | select(.context | startswith("Vercel")) | [.state, .target_url] | @tsv',
  ])
  const [state, url] = (out?.split('\n')[0] ?? '').split('\t')
  return { state: buildState(state), url: url || undefined }
}

async function readStatus($: EngineInterface): Promise<SiteStatus> {
  const cwd = await $.session.cwd()
  const git: Run = async argv => {
    try {
      const r = await $.process.run(['git', ...argv], { cwd, timeoutMs: 20_000 })
      return r.exitCode === 0 ? r.stdout.trim() : undefined
    } catch {
      return undefined
    }
  }
  // The desktop app may not have Homebrew on its PATH.
  const gh: Run = async argv => {
    for (const bin of ['gh', '/opt/homebrew/bin/gh', '/usr/local/bin/gh']) {
      try {
        const r = await $.process.run([bin, ...argv], { cwd, timeoutMs: 15_000 })
        return r.exitCode === 0 ? r.stdout.trim() : undefined
      } catch {
        // gh is not at this path: try the next one
      }
    }
    return undefined
  }

  const empty: SiteStatus = {
    checkedAt: clockTime(), isRepo: false, branch: '', uncommitted: 0, unpushed: 0,
    unpublished: 0, draftBuild: { state: 'unknown' }, liveBuild: { state: 'unknown' },
  }
  const remote = await git(['remote', 'get-url', 'origin'])
  if (!remote?.includes(SITE.repo)) {
    return { ...empty, problem: 'Open the smart-web-builder folder in this session to see the draft status.' }
  }

  const fetched = await git(['fetch', '--quiet', '--tags', 'origin'])
  const [branch, porcelain, unpushed, unpublished, lastEdit, version, rollbacks, draftBuild, liveBuild, run] =
    await Promise.all([
      git(['rev-parse', '--abbrev-ref', 'HEAD']),
      git(['status', '--porcelain']),
      git(['rev-list', '--count', 'origin/draft..HEAD']),
      git(['rev-list', '--count', 'origin/main..origin/draft']),
      git(['log', '-1', '--format=%s%x09%cr', 'origin/draft']),
      git(['for-each-ref', '--sort=-version:refname', '--count=1',
        '--format=%(refname:short)%09%(creatordate:short)%09%(creatordate:unix)%09%(contents:subject)', 'refs/tags/v*']),
      git(['for-each-ref', '--format=%(refname:short)', 'refs/tags/rollback']),
      readBuild(gh, 'draft'),
      readBuild(gh, 'main'),
      gh(['api', `repos/${SITE.repo}/actions/runs?per_page=1`, '--jq',
        '.workflow_runs[0] | [.name, .status, .conclusion // "", .html_url] | @tsv']),
    ])

  // Which version the live site shows: the newest publish, unless a
  // rollback (tag rollback/vN/<ms>) came after it.
  let live: SiteStatus['live']
  if (version) {
    const [tag = '', date = '', unix = '0', note = ''] = version.split('\t')
    live = { version: tag, date: shortDate(date), note, isRollback: false }
    const newest = (rollbacks ?? '').split('\n')
      .map(name => name.split('/'))
      .filter(parts => parts.length === 3)
      .sort((a, b) => Number(b[2]) - Number(a[2]))[0]
    if (newest && Number(newest[2]) > Number(unix) * 1000) {
      const d = new Date(Number(newest[2]))
      live = {
        version: newest[1] ?? '', date: `${d.getDate()} ${MONTHS[d.getMonth()]}`,
        note: `Rolled back from ${tag}`, isRollback: true,
      }
    }
  }

  const [subject = '', when = ''] = (lastEdit ?? '').split('\t')
  const [runName = '', runStatus = '', runConclusion = '', runUrl = ''] = (run ?? '').split('\t')

  return {
    ...empty,
    isRepo: true,
    branch: branch ?? '',
    uncommitted: porcelain ? porcelain.split('\n').length : 0,
    unpushed: Number(unpushed ?? 0),
    unpublished: Number(unpublished ?? 0),
    lastEdit: subject ? { subject, when } : undefined,
    live,
    draftBuild,
    liveBuild,
    release: runUrl
      ? { name: runName, state: runStatus === 'completed' ? buildState(runConclusion) : 'building', url: runUrl }
      : undefined,
    problem: fetched === undefined ? "Couldn't reach GitHub. The figures may be out of date." : undefined,
  }
}

// One refresh at a time; a call while one runs shares it.
let running: Promise<void> | undefined
function refresh($: EngineInterface): Promise<void> {
  running ??= (async () => {
    await update($, isRefreshing, () => true)
    try {
      const next = await readStatus($)
      await update($, status, () => next)
    } finally {
      await update($, isRefreshing, () => false)
      running = undefined
    }
  })()
  return running
}

// ---------- What the buttons ask Claude ----------

type Action = { label: string; hint: string; prompt: string }

const PUBLISH: Action = {
  label: 'Publish',
  hint: 'Put the draft live as a new version. You see what changes and confirm first.',
  prompt: 'I want to publish the draft to the live site. Show me what will go live and ask me to confirm before publishing.',
}
const ACTIONS: Action[] = [
  {
    label: 'What changed',
    hint: 'Edits in the draft that are not live yet',
    prompt: 'What is in the draft that is not on the live site yet? Summarise it in plain words.',
  },
  {
    label: 'Versions',
    hint: 'Every published version with its date and note',
    prompt: 'Show me the published versions of the website.',
  },
  {
    label: 'Roll back',
    hint: 'Take the live site back to an earlier version',
    prompt: 'I want to roll the live site back to an earlier version. Show me the versions, help me pick one, and confirm before doing anything.',
  },
  {
    label: 'Discard draft',
    hint: 'Throw away every unpublished edit',
    prompt: 'I want to throw away my draft. Tell me what would be lost and ask me to confirm before discarding it.',
  },
]

const PILL: Record<BuildState, { text: string; color: string }> = {
  ready: { text: '● Ready', color: 'success' },
  building: { text: '● Updating…', color: 'warning' },
  failed: { text: '● Build failed', color: 'error' },
  unknown: { text: '○ Status unknown', color: 'subtle' },
}

// ---------- Hooks ----------

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'website',
      description: 'Open the Website panel (links, build status, publish, roll back)',
    })
    void $.ui.open({ id: PANE, title: TITLE })
    const started = await next(e)
    void refresh($)

    return started
  })

  on('command.run', { command: 'website' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    void refresh($)

    return { text: 'Website panel opened.' }
  })

  // A turn may have saved, pushed, published or rolled back: look again.
  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    void refresh($)

    return done
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Link } = $.ui.resolve(e)
    const s = await read($, status)
    const busy = await read($, isRefreshing)
    const wide = e.props.bodyColumns >= 64

    const ask = (action: { label: string; prompt: string }) => () =>
      $.prompt.submit({
        text: action.prompt,
        asUser: true,
        consent: `Pressed "${action.label}" in the Website panel`,
      })

    const heading = (text: string) => (
      <Text size="footnote" weight="semibold" dimColor>{text.toUpperCase()}</Text>
    )
    const pill = (state: BuildState) => (
      <Text size="footnote" color={PILL[state].color}>{PILL[state].text}</Text>
    )

    const siteCard = (card: {
      name: string
      who: string
      url: string
      vercel: string
      build: Build
      detail?: string
      openPrompt: string
    }) => (
      <Box
        key={card.name}
        flexDirection="column"
        gap="xs"
        padding="sm"
        borderStyle="round"
        borderColor="promptBorder"
        flexGrow={1}
        flexShrink={1}
        width={wide ? '50%' : undefined}
      >
        <Box flexDirection="row" justifyContent="space-between" alignItems="center">
          <Text weight="semibold">{card.name}</Text>
          {s ? pill(card.build.state) : null}
        </Box>
        <Text size="footnote" dimColor>{card.who}</Text>
        <Link href={card.url}>{card.url.replace('https://', '')}</Link>
        {card.detail ? <Text size="footnote">{card.detail}</Text> : null}
        <Box flexDirection="row" gap="sm" flexWrap="wrap" alignItems="center">
          <Link href={card.vercel}>Vercel project</Link>
          {card.build.url ? <Link href={card.build.url}>Latest build</Link> : null}
        </Box>
        <Button onPress={ask({ label: `Open ${card.name}`, prompt: card.openPrompt })}>
          Open in Claude's browser
        </Button>
      </Box>
    )

    const liveDetail = s?.live
      ? s.live.isRollback
        ? `Rolled back to ${s.live.version} · ${s.live.date}`
        : `Showing ${s.live.version} · ${s.live.date} · ${s.live.note}`
      : s?.isRepo ? 'Nothing published yet' : undefined

    const draftLine = !s ? 'Checking…'
      : !s.isRepo ? ''
      : s.unpublished === 0 ? 'The draft matches the live site.'
      : `${plural(s.unpublished, 'saved edit is', 'saved edits are')} waiting to be published.`

    const warnings: string[] = []
    if (s?.isRepo && s.branch && s.branch !== 'draft') warnings.push(`Working on "${s.branch}", not the draft.`)
    if (s?.uncommitted) warnings.push(`${plural(s.uncommitted, 'file has', 'files have')} unsaved changes.`)
    if (s?.unpushed) warnings.push(`${plural(s.unpushed, 'edit is', 'edits are')} not sent to the draft preview yet.`)
    if (s?.problem) warnings.push(s.problem)

    return (
      <Box flexDirection="column" gap="md">
        <Box flexDirection="column" gap="xs">
          {heading('Your sites')}
          <Box flexDirection={wide ? 'row' : 'column'} gap="sm">
            {siteCard({
              name: 'Draft preview',
              who: 'Private. Every edit shows here first.',
              url: SITE.draft,
              vercel: SITE.vercelDraft,
              build: s?.draftBuild ?? { state: 'unknown' },
              detail: s?.lastEdit ? `Last edit ${s.lastEdit.when}` : undefined,
              openPrompt: 'Open the draft preview in your browser.',
            })}
            {siteCard({
              name: 'Live site',
              who: 'Public. Changes only when you publish.',
              url: SITE.live,
              vercel: SITE.vercelLive,
              build: s?.liveBuild ?? { state: 'unknown' },
              detail: liveDetail,
              openPrompt: 'Open the live site in your browser.',
            })}
          </Box>
        </Box>

        <Box flexDirection="column" gap="xs">
          {heading('Draft')}
          {draftLine !== '' ? <Text weight="medium">{draftLine}</Text> : null}
          {s?.lastEdit ? (
            <Text size="footnote" dimColor wrap="truncate-end">Latest: {s.lastEdit.subject}</Text>
          ) : null}
          {warnings.map(w => (
            <Text size="footnote" color="warning">⚠ {w}</Text>
          ))}
        </Box>

        <Box flexDirection="column" gap="sm">
          {heading('Actions')}
          <Box
            flexDirection="row"
            gap="sm"
            alignItems="center"
            padding="sm"
            borderStyle="round"
            borderColor="promptBorder"
          >
            <Box flexDirection="column" flexGrow={1} flexShrink={1}>
              <Text weight="semibold">
                {s?.unpublished ? `Publish ${plural(s.unpublished, 'edit', 'edits')}` : 'Publish'}
              </Text>
              <Text size="footnote" dimColor>{PUBLISH.hint}</Text>
            </Box>
            <Button variant="primary" onPress={ask(PUBLISH)}>Publish</Button>
          </Box>
          {ACTIONS.map(action => (
            <Box key={action.label} flexDirection="row" gap="sm" alignItems="center" paddingX="sm">
              <Box flexDirection="column" flexGrow={1} flexShrink={1}>
                <Text weight="medium">{action.label}</Text>
                <Text size="footnote" dimColor>{action.hint}</Text>
              </Box>
              <Button onPress={ask(action)}>{action.label}</Button>
            </Box>
          ))}
          <Text size="footnote" dimColor>
            Each button asks Claude in the chat. Nothing goes live until you confirm there.
          </Text>
        </Box>

        <Box flexDirection="column" gap="xs">
          {heading('More links')}
          <Box flexDirection="row" columnGap="md" rowGap="xs" flexWrap="wrap">
            <Link href={SITE.vercelTeam}>Vercel dashboard</Link>
            <Link href={GITHUB}>GitHub repository</Link>
            <Link href={`${GITHUB}/actions`}>Release checks</Link>
            <Link href={`${GITHUB}/tags`}>Published versions</Link>
            <Link href={`${GITHUB}/blob/main/SETUP.md`}>Setup guide</Link>
          </Box>
          {s?.release ? (
            <Box flexDirection="row" gap="sm" alignItems="center" flexWrap="wrap">
              <Text size="footnote" dimColor>Latest check:</Text>
              {pill(s.release.state)}
              <Link href={s.release.url}>{s.release.name}</Link>
            </Box>
          ) : null}
        </Box>

        <Box flexDirection="row" justifyContent="space-between" alignItems="center">
          <Text size="footnote" dimColor>
            {busy ? 'Checking…' : s ? `Checked at ${s.checkedAt}` : ''}
          </Text>
          <Button onPress={() => refresh($)}>Refresh</Button>
        </Box>
      </Box>
    )
  })
}
