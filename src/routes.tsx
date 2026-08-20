import { Route, Routes } from 'react-router'
import Layout from './Layout'
import Home from './gui/routes/Home'
import About from './gui/routes/About'
import Career from './gui/routes/Career'
import Projects from './gui/routes/Projects'
import ProjectDetail from './gui/routes/ProjectDetail'
import Contact from './gui/routes/Contact'
import NotFound from './gui/routes/NotFound'
import content from './content/content.json'

/** Every path the prerenderer emits as static HTML. */
export const staticPaths: string[] = [
  '/',
  '/about',
  '/career',
  '/projects',
  ...content.projects.map(p => `/projects/${p.slug}`),
  '/contact',
  '/404',
]

export const meta: Record<string, { title: string, description: string }> = {
  '/': {
    title: `${content.profile.name} — ${content.profile.role}`,
    description: content.profile.tagline,
  },
  '/about': {
    title: `About — ${content.profile.name}`,
    description: `Background and skills of ${content.profile.name}, ${content.profile.role}.`,
  },
  '/career': {
    title: `Career — ${content.profile.name}`,
    description: 'Employment history, rendered as a system log.',
  },
  '/projects': {
    title: `Projects — ${content.profile.name}`,
    description: 'Selected infrastructure and software work.',
  },
  '/contact': {
    title: `Contact — ${content.profile.name}`,
    description: `Get in touch with ${content.profile.name}.`,
  },
  '/404': { title: 'Kernel panic — 404', description: 'No such file or directory.' },
  ...Object.fromEntries(content.projects.map(p => [
    `/projects/${p.slug}`,
    { title: `${p.title} — ${content.profile.name}`, description: p.summary },
  ])),
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="career" element={<Career />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:slug" element={<ProjectDetail />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
