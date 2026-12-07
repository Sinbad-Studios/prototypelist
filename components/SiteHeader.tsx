/** Public site top bar, matching sinbadstudios.com's navbar. */
export function SiteHeader() {
  return (
    <header className="sb-nav">
      <div className="sb-nav-inner">
        <a className="sb-brand" href="https://sinbadstudios.com">
          <img className="sb-logo" src="/brand/sinbad-logo.webp" alt="" width={36} height={36} />
          <span className="sb-wordmark"><span className="sb-gold">Sinbad</span> Studios</span>
        </a>
        <span className="sb-nav-label">Playtest</span>
      </div>
    </header>
  );
}
