import content from '../content/content.json'

/**
 * Guided walkthrough — the primary path for visitors who will not type
 * (DESIGN.md §6.2). Each step prints a caption, runs a real command, and waits
 * for Enter. `q` quits at any point.
 */
export interface TourStep {
  caption: string
  command: string
}

// Derived from the content rather than hardcoded — a renamed job used to leave
// the tour running `cat` against a file that no longer existed.
const currentJob = content.career.jobs.find(job => job.end === null) ?? content.career.jobs[0]!
const currentLog = `/var/log/career/${currentJob.slug}.log`

export const tourSteps: TourStep[] = [
  {
    caption: 'This is a real shell. Every command below actually runs — nothing is faked.',
    command: 'whoami',
  },
  {
    caption: 'The site is a filesystem. Here is the top of it.',
    command: 'ls /',
  },
  {
    caption: 'Employment history lives in /var/log/career, written as system logs.',
    command: 'ls -l /var/log/career',
  },
  {
    caption: 'Each job is a log file. Achievements are log lines.',
    command: `cat ${currentLog}`,
  },
  {
    caption: 'Because they are real logs, you can search them. This is the useful part.',
    command: 'grep -i shipped /var/log/career/*',
  },
  {
    caption: 'Skills are executables. File size is proficiency; the date is when I last used it.',
    command: 'ls -l /usr/local/bin',
  },
  {
    caption: 'Projects live in /srv/projects, one directory each.',
    command: 'ls /srv/projects',
  },
  {
    caption: 'And here is how to get in touch.',
    command: 'contact',
  },
]

export const tourOutro = 'Tour complete. Explore with ls and cd, or run startx for the normal site.'
