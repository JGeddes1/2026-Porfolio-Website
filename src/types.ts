export type NodeType = 'dir' | 'file' | 'exec'

export interface FsNode {
  name: string
  type: NodeType
  perms: string
  mtime: string
  size?: number
  content?: string
  children?: FsNode[]
  meta?: Record<string, unknown>
}

export interface FsRoot {
  root: FsNode
  home: string
  user: string
  host: string
}

export interface Project {
  slug: string
  title: string
  year: number
  role: string
  status: string
  featured: boolean
  order: number
  summary: string
  stack: string[]
  repo: string | null
  url: string | null
  images: { src: string, alt: string, width?: number, height?: number }[] | null
  body: string
}

export interface LogLine { ts: string, level: string, event: string, msg: string }

export interface Job {
  slug: string
  org: string
  role: string
  start: string
  end: string | null
  summary: string
  stack: string[]
  logLines: LogLine[]
}

export interface Skill {
  name: string
  category: string
  level: number
  lastUsed: string
  blurb: string
}

export interface Profile {
  name: string
  handle: string
  host: string
  role: string
  tagline: string
  location: string
  availability: { status: string, note: string }
  about: string
  contact: { email: string, github: string, linkedin: string, website: string }
  system: { os: string, kernel: string, shell: string, uptimeSince: string }
}

export interface Certification {
  slug: string
  name: string
  code: string | null
  issuer: string
  earned: string | null
  /** How much of `earned` is actually known. Display never asserts more. */
  precision?: 'year' | 'month' | 'day'
  expires: string | null
  url: string | null
  credentialId?: string
  image?: string
  blurb: string
}

export interface Education {
  slug: string
  qualification: string
  subject: string
  institution: string
  start: string | null
  end: string | null
  grade?: string
  note: string
  subjects?: string[]
  modules?: string[]
  dissertation?: { title: string, summary: string }
}

export interface Talk {
  slug: string
  title: string
  event: string
  role: string
  date: string
  precision?: 'year' | 'month' | 'day'
  location: string | null
  organiser?: string | null
  url?: string | null
  summary: string
}

export interface Content {
  profile: Profile
  career: { jobs: Job[] }
  skills: Skill[]
  projects: Project[]
  certifications: Certification[]
  education: Education[]
  talks: Talk[]
}
