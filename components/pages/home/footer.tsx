export function Footer() {
  return (
    <footer className="border-border/30 border-t px-6 py-12">
      <div className="text-muted-foreground mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-sm sm:flex-row">
        <span>Graph Visualizer — Built for clarity</span>
        <div className="flex items-center gap-6">
          <a
            href="https://graph.kiron.dev/"
            className="hover:text-foreground transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            Original Tool
          </a>
          <a href="#" className="hover:text-foreground transition-colors">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  )
}
