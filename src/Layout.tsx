import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import ClientOnly from './gui/components/ClientOnly'
import TerminalMount from './terminal/TerminalMount'
import Nav from './gui/components/Nav'
import Footer from './gui/components/Footer'

export default function Layout() {
  const { pathname } = useLocation()

  // Route changes should start at the top, as a document would.
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <>
      {/*
        GUI markup always renders and always prerenders. When the visitor is in
        terminal mode the shell mounts on top of it client-side — so the static
        HTML a crawler sees is the full, readable site (DESIGN.md §9).
      */}
      <div className="flex min-h-dvh flex-col bg-bg text-fg">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-bg-panel focus:px-3 focus:py-2 focus:text-sm">
          Skip to content
        </a>
        <Nav />
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-6 py-14">
          <Outlet />
        </main>
        <Footer />
      </div>

      <ClientOnly>{() => <TerminalMount />}</ClientOnly>
    </>
  )
}
