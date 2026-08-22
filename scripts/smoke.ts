/** Headless exercise of the shell core — no React, no browser. */
import { commands, suggest } from '../src/terminal/commands'
import { complete } from '../src/terminal/completion'
import { parse } from '../src/terminal/parser'
import { getNode, loadFs } from '../src/terminal/fs'
import { toText, type CommandContext } from '../src/terminal/output'
import fsData from '../src/content/fs.json'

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
check('contact reads conf', 'contact', o => o.includes('jamiegeddes32@gmail.com'))
check('neofetch', 'neofetch', o => o.includes('Kernel') && o.includes('Shell'))
check('neofetch label column aligns', 'neofetch', o => {
  const cols = o.split('\n').map(l => l.indexOf(' : '))
  return cols.every(c => c > 0 && c === cols[0])
})
check('help lists commands', 'help', o => o.includes('ls') && o.includes('grep') && o.includes('startx'))
check('history records', 'history', o => o.includes('whoami'))
check('crt toggles', 'crt off', o => o.includes('CRT'))
check('matrix replays', 'matrix', o => o.includes('Neo'))
check('unknown suggests', 'sl', o => o.includes('command not found'))
check('typo suggests neighbour', 'clera', o => o.includes('clear'))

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
