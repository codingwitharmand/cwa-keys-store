const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-line px-5 py-14 md:px-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-2xl font-bold">CWA-KEYS</p>
          <p className="mt-2 font-mono text-sm text-mute">Built for builders.</p>
        </div>
        <div className="max-w-md text-xs leading-relaxed text-mute md:text-right">
          <p>Demonstration store. No payment is processed and prices are for demonstration only.</p>
          <p className="mt-2">
            Product photography and film were generated with AI from reference photos of the keyboard. Some secondary
            keycap legends may differ from the physical product.
          </p>
          <p className="mt-4">© {YEAR} CWA-KEYS</p>
        </div>
      </div>
    </footer>
  )
}
