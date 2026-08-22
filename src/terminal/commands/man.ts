import type { Command } from '../output'
import { fail, line, link, ok, seg } from '../output'

/** Longer-form pages for topics that are not commands. */
const TOPICS: Record<string, { title: string, body: string[] }> = {
  career: {
    title: 'CAREER(7)',
    body: [
      'Employment history is stored as log files under /var/log/career, one per',
      'role, newest last. Each line is a real event with a timestamp, a level and',
      'an event name.',
      '',
      'Levels are INFO, WARN, OK and ERROR. A WARN followed by an OK is a problem',
      'found and then fixed — those pairs are the most informative lines there.',
      '',
      'Because they are ordinary text, they are searchable:',
      '',
      '    grep -i automated /var/log/career/*',
      '    grep WARN /var/log/career/*',
      '    cat /var/log/career/2025-current.log | grep shipped',
    ],
  },
  skills: {
    title: 'SKILLS(7)',
    body: [
      'Skills are executables in /usr/local/bin. Two properties carry meaning:',
      '',
      '    size    proficiency, self-assessed, 0-100 scaled',
      '    mtime   when it was last used in earnest',
      '',
      'So `ls -l /usr/local/bin` sorts by nothing useful, but reading it tells you',
      'both how strong something is and whether it is current. `df -h` shows the',
      'same data as disk usage.',
      '',
      'The low numbers are deliberate. A list where everything is high is noise.',
    ],
  },
  projects: {
    title: 'PROJECTS(7)',
    body: [
      'Projects live in /srv/projects, one directory each, containing:',
      '',
      '    README.md      the writeup — problem, approach, outcome',
      '    stack.txt      what it was built with',
      '    screenshots/   images, where they exist',
      '',
      '`ps` lists them as processes; live projects show as R, internal ones as S.',
    ],
  },
  jamie: {
    title: 'JAMIE(1)',
    body: [
      'A systems administrator and programmer in York, England.',
      '',
      'Keeps a national archaeology archive online. Interested in the point where',
      'digital preservation and infrastructure turn out to be the same discipline:',
      'both are asking whether this will still be here, and still readable, long',
      'after the person who set it up has gone.',
      '',
      'SEE ALSO',
      '    cat ~/about.txt, contact, career(7)',
    ],
  },
}

export function makeMan(commands: Map<string, Command>): Command {
  return {
    name: 'man',
    summary: 'read the manual',
    usage: 'man <command|topic>',
    run(args) {
      const topic = args[0]

      if (!topic) {
        return ok([
          line(seg('What manual page do you want?', 'text-fg-dim')),
          line(''),
          line(seg('Topics: ', 'text-fg-dim'),
            ...Object.keys(TOPICS).flatMap((name, i, all) => [
              link(name, `man ${name}`, 'text-accent'),
              seg(i === all.length - 1 ? '' : ', ', 'text-fg-dim'),
            ])),
          line(seg('Or any command name — try ', 'text-fg-dim'),
               link('man grep', 'man grep', 'text-accent-2')),
        ])
      }

      const page = TOPICS[topic]
      if (page) {
        return ok([
          line(seg(page.title, 'text-accent glow')),
          line(''),
          ...page.body.map(l => line(seg('  ' + l, l.startsWith('    ') ? 'text-accent-2' : undefined))),
        ])
      }

      const command = commands.get(topic)
      if (!command) {
        return fail(`No manual entry for ${topic}`)
      }

      return ok([
        line(seg(`${topic.toUpperCase()}(1)`, 'text-accent glow')),
        line(''),
        line(seg('NAME', 'text-fg')),
        line(seg(`      ${command.name} — ${command.summary}`, 'text-fg-dim')),
        line(''),
        line(seg('SYNOPSIS', 'text-fg')),
        line(seg(`      ${command.usage ?? command.name}`, 'text-accent-2')),
        ...(command.hidden ? [line(''), line(seg('      Undocumented. You found it anyway.', 'text-fg-faint'))] : []),
      ])
    },
  }
}
