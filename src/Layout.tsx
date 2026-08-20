import { Outlet } from 'react-router'
import ClientOnly from './gui/components/ClientOnly'
import TerminalMount from './terminal/TerminalMount'
import Nav from './gui/components/Nav'

export default function Layout() {
  return (
    <>
      {/*
        GUI markup always renders and always prerenders. When the visitor is in
        terminal mode the shell mounts on top of it client-side — so the static
        HTML a crawler sees is the full, readable site (DESIGN.md §9).
      */}
      <div className="min-h-dvh bg-bg text-fg">
        <Nav />
        <main className="mx-auto w-full max-w-4xl px-6 py-12">
          <Outlet />
        </main>
      </div>

      <ClientOnly>{() => <TerminalMount />}</ClientOnly>
    </>
  )
}
