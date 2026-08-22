import type { Command } from '../output'
import { fail, line, ok, seg } from '../output'
import content from '../../content/content.json'

const { profile } = content

/**
 * `curl` against the resume endpoint. The same JSON is genuinely served at
 * /api/resume.json, so a visitor who tries this in their own terminal gets the
 * same thing back.
 */
export const curl: Command = {
  name: 'curl',
  summary: 'fetch the machine-readable resume',
  usage: 'curl /api/resume.json',
  run(args) {
    const target = args.find(a => !a.startsWith('-'))
    if (!target) return fail('curl: try `curl /api/resume.json`')

    if (!/resume(\.json)?$/.test(target.replace(/\/$/, ''))) {
      return ok([
        line(seg(`curl: (6) Could not resolve host: ${target}`, 'text-error')),
        line(seg('The only endpoint here is ', 'text-fg-dim'),
             { text: '/api/resume.json', run: 'curl /api/resume.json', cls: 'text-accent-2 underline' }),
      ])
    }

    // A summary rather than the full 13KB payload — the real file is linked.
    const body = {
      name: profile.name,
      role: profile.role,
      location: profile.location,
      available: profile.availability.status === 'open',
      contact: profile.contact,
      experience: `${content.career.jobs.length} roles`,
      skills: `${content.skills.length} entries`,
      projects: `${content.projects.length} entries`,
    }

    return ok([
      line(seg('HTTP/2 200', 'text-ok')),
      line(seg('content-type: application/json', 'text-fg-dim')),
      line(''),
      ...JSON.stringify(body, null, 2).split('\n').map(l => line(seg(l, 'text-accent-2'))),
      line(''),
      line(seg('Full document: ', 'text-fg-dim'),
           { text: '/api/resume.json', run: '__open /api/resume.json', cls: 'text-accent underline' }),
    ])
  },
}

export const wget: Command = {
  name: 'wget',
  summary: 'download the CV',
  usage: 'wget resume.pdf',
  run(args) {
    const target = args[0] ?? 'resume.pdf'
    return ok([
      line(seg(`--${new Date().toISOString().replace('T', ' ').slice(0, 19)}--  ${target}`, 'text-fg-dim')),
      line(seg('Resolving jamiegeddes… 127.0.0.1', 'text-fg-dim')),
      line(seg('HTTP request sent, awaiting response… 200 OK', 'text-ok')),
      line(''),
      line(seg('Saving to: ', 'text-fg-dim'),
           { text: 'resume.pdf', run: '__open /media/resume.pdf', cls: 'text-accent underline' }),
    ])
  },
}

export const ping: Command = {
  name: 'ping',
  summary: 'check something is up',
  hidden: true,
  run(args) {
    const host = args.find(a => !a.startsWith('-')) ?? profile.host
    const times = [0.042, 0.038, 0.051, 0.039]
    return ok([
      line(seg(`PING ${host} (127.0.0.1) 56(84) bytes of data.`)),
      ...times.map((t, i) => line(seg(
        `64 bytes from ${host}: icmp_seq=${i + 1} ttl=64 time=${t.toFixed(3)} ms`,
      ))),
      line(''),
      line(seg(`--- ${host} ping statistics ---`, 'text-fg-dim')),
      line(seg('4 packets transmitted, 4 received, 0% packet loss', 'text-ok')),
    ])
  },
}

export const ssh: Command = {
  name: 'ssh',
  summary: 'try your luck',
  hidden: true,
  run(args) {
    const target = args[0] ?? 'localhost'
    return ok([
      line(seg(`${target}: Permission denied (publickey).`, 'text-error')),
      line(seg('You are already in. Recursion is not the answer.', 'text-fg-dim')),
    ])
  },
}
