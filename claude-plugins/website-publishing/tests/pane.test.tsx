import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'website-publishing',
  component: 'Pane',
  requestId: 'website-publishing',
  props: {
    title: 'Website',
    isFocused: false,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

// Answers the git and gh commands the panel runs, as this repo would.
function fakeRun(argv: readonly string[]): string {
  const a = argv.join(' ')
  if (a.startsWith('git remote')) return 'git@github.com:arindam-viamagus/smart-web-builder.git'
  if (a.startsWith('git rev-parse')) return 'draft'
  if (a.startsWith('git status')) return ''
  if (a.includes('origin/draft..HEAD')) return '0'
  if (a.includes('origin/main..origin/draft')) return '8'
  if (a.startsWith('git log')) return 'Show the hand cursor on every button\t7 minutes ago'
  if (a.includes('refs/tags/v*')) return 'v2\t2026-12-21\t1797840000\tHome page button renamed to Deploy'
  if (a.includes('refs/tags/rollback')) return ''
  if (a.includes('commits/draft/status')) return 'success\thttps://vercel.com/x/draft/1'
  if (a.includes('commits/main/status')) return 'pending\thttps://vercel.com/x/live/2'
  if (a.includes('actions/runs')) return 'CI\tcompleted\tsuccess\thttps://github.com/x/actions/runs/1'
  return ''
}

test('the panel shows links, build status and the draft count', async ($, on) => {
  on('command.register', () => ({ value: { command: 'website' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.cwd', () => ({ value: '/repo' }))
  on('process.run', (_, e) => ({ value: { exitCode: 0, stdout: fakeRun(e.argv), stderr: '' } }))

  await $.command.run({ command: 'website', args: '' })
  await new Promise(r => setTimeout(r, 50))

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  for (const text of [
    /8 saved edits are waiting/,
    /Showing v2 · 21 Dec/,
    /● Ready/,
    /Updating/,
    /Publish 8 edits/,
  ]) {
    expect((await ui.find({ type: 'Text', text }))).toBeTruthy()
  }
  expect(await ui.find({ type: 'Link', href: 'https://smart-web-builder.vercel.app' })).toBeTruthy()
  expect(await ui.find({ type: 'Link', href: 'https://vercel.com/x/draft/1' })).toBeTruthy()
  await ui.unmount()
})

test('before the first check, every surface draws', async $ => {
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /Checking/ })).toBeTruthy()
    await ui.unmount()
  }
})
