import Link from "next/link"
import type { ReactNode } from "react"
import { ThemeToggle } from "@/components/theme-toggle"

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/login" className="font-serif text-3xl tracking-tight">
          Vitalis
        </Link>
        <ThemeToggle />
      </div>
      <section className="card-surface p-6 sm:p-8">
        <h1 className="font-serif text-4xl leading-tight tracking-tight">{title}</h1>
        <p className="mt-3 text-base text-graphite">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <div className="mt-6 text-sm text-graphite">{footer}</div>
      </section>
    </main>
  )
}
