import Link from "next/link"
import { logout } from "@/app/actions/auth"
import { ThemeToggle } from "@/components/theme-toggle"

export function AppHeader({ email }: { email?: string }) {
  return (
    <header className="sticky top-0 z-20 border-b border-ash/70 bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/lists" className="font-serif text-2xl tracking-tight text-ink">
          Vitalis
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          {email ? (
            <p className="hidden max-w-[220px] truncate text-sm text-graphite sm:block">
              {email}
            </p>
          ) : null}
          <ThemeToggle />
          {email ? (
            <form action={logout}>
              <button type="submit" className="pill-btn px-4 py-2 text-sm font-medium">
                Log out
              </button>
            </form>
          ) : null}
        </div>
      </div>
    </header>
  )
}
