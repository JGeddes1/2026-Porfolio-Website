/**
 * Guided walkthrough — the primary path for visitors who will not type
 * (DESIGN.md §6.2). Each step prints a caption, runs a real command, and waits
 * for Enter. `q` quits at any point.
 */
export interface TourStep {
  caption: string
  command: string
}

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
    command: 'cat /var/log/career/2024-current.log',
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
