/** Headless exercise of the shell core — no React, no browser. */
import { commands, suggest } from '../src/terminal/commands'
import { complete } from '../src/terminal/completion'
import { parse } from '../src/terminal/parser'
import { bootDuration, WIPE_MS, BOOT_BUDGET_MS } from '../src/terminal/bootScript'
import { tourSteps } from '../src/terminal/tour'
import { getNode, loadFs } from '../src/terminal/fs'
import { toText, type CommandContext } from '../src/terminal/output'
import fsData from '../src/content/fs.json'
import content from '../src/content/content.json'

const fs = loadFs(fsData)
let cwd = fs.home
let prevCwd = fs.home
const history: string[] = []

function run(input: string): string {
  history.push(input)
  const pipeline = parse(input)
  let stdin: string | undefined
  let out = ''

  for (const [i, stage] of pipeline.entries()) {
    const command = commands.get(stage.name)
    if (!command) return `bash: ${stage.name}: command not found (did you mean ${suggest(stage.name)}?)`

    const ctx: CommandContext = {
      fs, cwd, prevCwd, history, stdin,
      piped: i < pipeline.length - 1,
      setCwd: (p) => { prevCwd = cwd; cwd = p },
      clear: () => {}, exitToGui: () => {}, startTour: () => {}, run: () => {},
      toggleCrt: () => true, playMatrix: () => {},
      openEditor: (name: string, content: string) => { opened = { name, content } },
    }
    const result = command.run(stage.args, ctx)
    if (i === pipeline.length - 1) out = toText(result.lines)
    else stdin = toText(result.lines)
  }
  return out
}

// Derived from the built filesystem, so renaming a job cannot break the suite.
const careerDir = getNode(fs.root, '/var/log/career')
const firstLog = '/var/log/career/' + (careerDir?.children?.[0]?.name ?? '')
const binDir = getNode(fs.root, '/usr/local/bin')
const someSkill = binDir?.children?.[0]?.name ?? ''
const projectsDir = getNode(fs.root, '/srv/projects')
const someProject = projectsDir?.children?.[0]?.name ?? ''
const otherSkill = binDir?.children?.[1]?.name ?? ''

let opened: { name: string, content: string } | null = null
let failures = 0
function check(label: string, input: string, assertion: (out: string) => boolean) {
  const out = run(input)
  const pass = assertion(out)
  if (!pass) failures++
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label.padEnd(38)} $ ${input}`)
  if (!pass) console.log(`      got: ${JSON.stringify(out.slice(0, 200))}`)
}

check('ls lists home', 'ls', o => o.includes('about.txt') && o.includes('README.md'))
check('dotfiles hidden by default', 'ls', o => !o.includes('.bashrc'))
check('ls -a shows dotfiles', 'ls -a', o => o.includes('.bashrc'))
check('ls -l has perms and dates', 'ls -l /usr/local/bin', o => o.includes('-rwxr-xr-x') && o.includes('bash'))
check('cd absolute', 'cd /srv/projects', () => cwd === '/srv/projects')
check('cd relative', `cd ${someProject}`, () => cwd === `/srv/projects/${someProject}`)
check('cd ..', 'cd ..', () => cwd === '/srv/projects')
check('cd - returns', 'cd -', () => cwd === `/srv/projects/${someProject}`)
check('cd ~ goes home', 'cd ~', () => cwd === fs.home)
check('cd into file errors', 'cd ~/about.txt', o => o.includes('Not a directory'))
check('cd missing errors', 'cd /nope', o => o.includes('No such file'))
check('pwd', 'pwd', o => o === fs.home)
check('cat file', 'cat ~/README.md', o => o.includes('Jamie Geddes'))
check('cat dir errors', 'cat /etc', o => o.includes('Is a directory'))
check('cat missing errors', 'cat nope.txt', o => o.includes('No such file'))
check('tree recurses', 'tree /srv', o => o.includes(someProject) && o.includes('directories'))
check("grep on file", `grep role= ${firstLog}`, o => o.includes("role="))
check('grep glob across logs', 'grep -i role /var/log/career/*', o => o.includes('role') && o.includes('.log'))
check('grep no match exits quiet', 'grep zzzznope /var/log/career/*', o => o === '')
check('pipe ls into grep', `ls /usr/local/bin | grep ${someSkill}`, o => o.includes(someSkill) && !o.includes(otherSkill))
check('pipe cat into grep', `cat ${firstLog} | grep INFO`, o => o.includes('INFO'))
check('three-stage pipe', `cat ${firstLog} | grep INFO | wc`, o => Number(o) >= 1)
check('quoted args hold together', 'echo "one two"', o => o === 'one two')
check('whoami', 'whoami', o => o.includes('Jamie Geddes'))
check('contact reads conf', 'contact', o => o.includes(content.profile.contact.email))
check('neofetch', 'neofetch', o => o.includes('Kernel') && o.includes('Shell'))
check('neofetch label column aligns', 'neofetch', o => {
  const cols = o.split('\n').map(l => l.indexOf(' : '))
  return cols.every(c => c > 0 && c === cols[0])
})
check('help lists commands', 'help', o => o.includes('ls') && o.includes('grep') && o.includes('startx'))
check('history records', 'history', o => o.includes('whoami'))
check('crt toggles', 'crt off', o => o.includes('CRT'))
check('matrix replays', 'matrix', o => o.includes('Neo'))
check('unknown suggests', 'zzzq', o => o.includes('command not found'))
check('typo suggests neighbour', 'clera', o => o.includes('clear'))

// --- Tier 2: the sysadmin view -------------------------------------------
check('ps lists projects as processes', 'ps aux', o => o.includes('PID') && o.includes('portfolio-site'))
check('df shows skills as filesystems', 'df -h', o => o.includes('/dev/linux') && o.includes('Use%'))
check('df use% matches skill level', 'df -h', o => /\/dev\/linux\s+100G\s+75G/.test(o))
check('ps pids are unique', 'ps aux', o => {
  const pids = o.split('\n').slice(1).map(l => l.trim().split(/\s+/)[0])
  return new Set(pids).size === pids.length
})
check('df columns align', 'df -h', o => {
  const rows = o.split('\n')
  const mount = rows.map(l => l.indexOf('/usr/local/bin/')).filter(i => i > 0)
  return mount.every(i => i === mount[0]) && rows[0]!.indexOf('Mounted on') === mount[0]
})
check('top has header and tasks', 'top', o => o.includes('load average') && o.includes('Tasks:'))
check('uname -a names the kernel', 'uname -a', o => o.includes('Linux') && o.includes('x86_64'))
check('uptime reports years', 'uptime', o => /up\s+\d+\.\d years/.test(o))
check('find by name', 'find / -name README.md', o => o.includes('/srv/projects/') && o.includes('README.md'))
check('find with glob', 'find /usr/local/bin -name "l*"', o => o.includes('linux') && !o.includes('python'))
check('find missing path errors', 'find /nope', o => o.includes('No such file'))
check('curl returns json', 'curl /api/resume.json', o => o.includes('HTTP/2 200') && o.includes('"role"'))
check('curl rejects other hosts', 'curl example.com', o => o.includes('Could not resolve host'))
check('wget offers the cv', 'wget resume.pdf', o => o.includes('200 OK'))

// --- man ------------------------------------------------------------------
check('certifications mount', 'ls /opt/certifications', o => o.includes('az-900') && o.includes('mta-html5'))
check('education mounts', 'ls /opt/education', o => o.includes('bsc-computer-science'))
check('talks mount', 'ls /opt/talks', o => o.includes('caa-amsterdam-2023'))
check('talk file reads', 'cat /opt/talks/ai-in-archaeology-2026.txt', o =>
  o.includes('Panellist') && o.includes('training data'))
check('degree file reads', 'cat /opt/education/bsc-computer-science.txt', o =>
  o.includes('York St John') && o.includes('2:1') && o.includes('Cyber Security'))
check('msc lists its dissertation', 'cat /opt/education/msc-digital-archaeology.txt', o =>
  o.includes('Dissertation') && o.includes("Trowel's Edge") && o.includes('Survey123'))
check('grep across education', 'grep -i gis /opt/education/*', o => o.includes('GIS'))
check('certification file reads', 'cat /opt/certifications/az-900.txt', o =>
  o.includes('Azure Fundamentals') && o.includes('verify'))
check('man lists topics', 'man', o => o.includes('career') && o.includes('skills'))
check('man on a topic', 'man career', o => o.includes('CAREER(7)') && o.includes('WARN'))
check('man on a command', 'man grep', o => o.includes('GREP(1)') && o.includes('SYNOPSIS'))
check('man on unknown fails', 'man nonsense', o => o.includes('No manual entry'))

// --- Tier 3: easter eggs --------------------------------------------------
check('sudo refuses', 'sudo rm -rf /', o => o.includes('not in the sudoers file'))
check('rm -rf / refuses', 'rm -rf /', o => o.includes('preserve-root'))
check('vim traps you', 'vim', o => o.includes('VIM'))
check('nano opens a real file', 'nano /etc/contact.conf', () =>
  opened?.name === '/etc/contact.conf' && opened.content.includes('email'))
check('nano on a directory errors', 'nano /etc', o => o.includes('Is a directory'))
check('nano with no file opens a buffer', 'nano', () => opened?.name === 'New Buffer')
check('escaping vim works', ':q!', o => o.includes('escaped'))
check('sl draws a train', 'sl', o => o.includes('You meant ls'))
check('fortune says something', 'fortune', o => o.length > 20)
check('cowsay speaks', 'cowsay hello there', o => o.includes('hello there') && o.includes('^__^'))
check('ssh denies', 'ssh localhost', o => o.includes('Permission denied'))
check('ping replies', 'ping google.com', o => o.includes('0% packet loss'))

// --- boot budget ----------------------------------------------------------
{
  const total = bootDuration + WIPE_MS
  const pass = total <= BOOT_BUDGET_MS
  if (!pass) failures++
  console.log(`${pass ? 'PASS' : 'FAIL'}  boot fits its budget${' '.repeat(16)} ${total}ms of ${BOOT_BUDGET_MS}ms`)
}
{
  // Every tour step must name a command the shell actually has.
  const bad = tourSteps.filter(s => !commands.has(parse(s.command)[0]?.name ?? ''))
  const pass = bad.length === 0
  if (!pass) failures++
  console.log(`${pass ? 'PASS' : 'FAIL'}  tour steps all run real commands${pass ? '' : ' — ' + bad.map(b => b.command).join(', ')}`)
}
{
  // And must succeed. Checking only for "some output" was too weak: a failing
  // `cat` still prints a line, so a stale path passed silently.
  const broken = tourSteps.filter(s => {
    const out = run(s.command)
    return out.trim() === '' || /No such file|command not found|cannot access|missing operand/.test(out)
  })
  const pass = broken.length === 0
  if (!pass) failures++
  console.log(`${pass ? 'PASS' : 'FAIL'}  tour steps all succeed${pass ? '' : ' — ' + broken.map(b => b.command).join(', ')}`)
}

// --- registry integrity ---------------------------------------------------
{
  const missingSummary = [...commands.values()].filter(c => !c.summary)
  const pass = missingSummary.length === 0
  if (!pass) failures++
  console.log(`${pass ? 'PASS' : 'FAIL'}  every command has a summary`)
}
{
  // man renders a page for every registered command without throwing.
  let broke = ''
  for (const name of commands.keys()) {
    try { run(`man ${name}`) } catch (e) { broke = `${name}: ${e}` }
  }
  const pass = broke === ''
  if (!pass) failures++
  console.log(`${pass ? 'PASS' : 'FAIL'}  man renders for every command${pass ? '' : ' — ' + broke}`)
}

// Completion
const comp = (input: string) => complete(input, cwd, fs)
function checkComp(label: string, input: string, assertion: (c: ReturnType<typeof comp>) => boolean) {
  const result = comp(input)
  const pass = assertion(result)
  if (!pass) failures++
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label.padEnd(38)} TAB "${input}"`)
  if (!pass) console.log(`      got: ${JSON.stringify(result)}`)
}
checkComp('completes unique command', 'neo', c => c.value === 'neofetch ')
checkComp('ambiguous stops at common prefix', 'c', c => c.candidates.length > 1 && 'cat clear contact cd'.includes(c.value.trim()))
checkComp('completes a path', 'cat ~/READ', c => c.value.includes('README.md'))
checkComp('directory gets trailing slash', 'cd /sr', c => c.value.trim().endsWith('/'))
checkComp('nested path completion', 'ls /usr/local/b', c => c.value.includes('bin/'))

console.log(failures === 0 ? '\nall checks passed' : `\n${failures} FAILURES`)
process.exit(failures === 0 ? 0 : 1)
