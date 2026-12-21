// Apply the saved theme before the page paints, so there is no white flash in dark mode.
// A separate file (not inline) so the security policy can forbid all inline scripts.
;(function () {
  try {
    var t = localStorage.getItem('chapter.theme')
    var dark = t === 'dark' || ((!t || t === 'system') && matchMedia('(prefers-color-scheme: dark)').matches)
    if (dark) document.documentElement.classList.add('dark')
  } catch {
    // Storage blocked: keep the light theme.
  }
})()
