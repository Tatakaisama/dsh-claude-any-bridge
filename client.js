window.__ModuleLoader__.load({
  id: 'dsh-claude-any-bridge',
  factory: () => {
    const name = 'dsh-claude-any-bridge'
    const wallpaper = ':has(> [data-dsh-any-background-wallpaper])'
    const claude = 'body[data-dsh-claude-style][data-dsh-claude-palette="host"]'
    const bot = 'body' + wallpaper
    const css = `
      /* Let Any paint each column once, including the Windows title bar layout. */
      ${claude}${wallpaper} > #root .dab-frame-clear {
        background: transparent !important;
      }
      html:has(> head > style[data-plugin="dsh-any-background"]) ${claude}
        :is(.dsh-claude-popover-card,[data-dsh-claude-account-menu],[data-dsh-claude-more-menu]) {
        background: var(--dsh-any-op-menu,var(--dsh-claude-card)) !important;
        -webkit-backdrop-filter: var(--dsh-any-blur-card-panels,none) !important;
        backdrop-filter: var(--dsh-any-blur-card-panels,none) !important;
      }

      /* The sticky waiting row extends its own fill below the text with ::after. */
      body[data-dsh-claude-style]${wallpaper} [data-chat-running][data-dsh-claude-wait-tail],
      body[data-dsh-claude-style]${wallpaper} [data-chat-running][data-dsh-claude-wait-tail]::after,
      body[data-dsh-claude-style]${wallpaper} [data-variant="think"][data-expanded] [data-disclosure-header] {
        background: transparent !important;
      }

      /* DS Bot marks the host composer. Any already blurs its ::before layer. */
      ${bot} [data-bt-composer] {
        background: var(--dsh-any-op-input,var(--dsw-specific-input-major)) !important;
        color: var(--dsw-alias-label-primary,var(--bt-ink));
      }
      ${bot} [data-bt-composer]:not([data-composer-card]) {
        -webkit-backdrop-filter: var(--dsh-any-input-blur,none) !important;
        backdrop-filter: var(--dsh-any-input-blur,none) !important;
      }
      ${bot} [data-bt-composer] [data-bt-composer-input] {
        background: transparent !important;
        color: var(--dsw-alias-label-primary,var(--bt-ink)) !important;
      }

      /* Include DS Bot's own and host-rendered user messages. Reset the gradient
         as well as the fill. Keep the flat reply layout and code styling intact. */
      ${bot} :is(.bt-ububble,.bt-ubody,.bt-uhost [class*="_bubble"]),
      ${bot}[data-bt-layout] :is([class*="_userRow"],[data-chat-flow-kind="question-reply"],
        [data-chat-flow-kind="command-input"]) [class*="_bubble"],
      ${bot}:not([data-bt-layout="flat"]) .bt-bubble,
      ${bot} :is([data-bt-flow],.bt-q-inline) .bt-q {
        --bt-ink: var(--dsw-alias-label-primary);
        --bt-user-ink: var(--dsw-alias-label-primary);
        background: var(--dsh-any-op-card-1,var(--dsw-alias-bg-layer-1)) !important;
        color: var(--dsw-alias-label-primary) !important;
        -webkit-backdrop-filter: var(--dsh-any-blur-card-panels,none);
        backdrop-filter: var(--dsh-any-blur-card-panels,none);
      }
    `

    function apply(ctx) {
      ctx.effect(() => {
        const sheet = document.createElement('style')
        sheet.dataset.plugin = name
        sheet.textContent = css
        document.head.appendChild(sheet)

        const body = document.body
        const root = document.documentElement
        let prevPalette = null
        let prevTypeface = null
        let observer = null

        const sync = () => {
          if (!body || !body.hasAttribute('data-dsh-claude-style')) {
            prevPalette = null
            prevTypeface = null
            return
          }
          const palette = body.getAttribute('data-dsh-claude-palette')
          if (palette && palette !== 'host') {
            prevPalette = palette
            body.setAttribute('data-dsh-claude-palette', 'host')
          }
          if (root && root.hasAttribute('data-dsh-claude-palette') && root.getAttribute('data-dsh-claude-palette') !== 'host') {
            root.setAttribute('data-dsh-claude-palette', 'host')
          }
          const typeface = body.getAttribute('data-dsh-claude-typeface')
          if (typeface === 'claude') {
            prevTypeface = typeface
            body.setAttribute('data-dsh-claude-typeface', 'host')
          }
        }

        if (body) {
          sync()
          if (typeof MutationObserver === 'function') {
            observer = new MutationObserver(sync)
            observer.observe(body, {
              attributes: true,
              attributeFilter: ['data-dsh-claude-style', 'data-dsh-claude-palette', 'data-dsh-claude-typeface']
            })
          }
        }

        return () => {
          if (observer) observer.disconnect()
          sheet.remove()
          if (body && body.hasAttribute('data-dsh-claude-style')) {
            if (prevPalette && body.getAttribute('data-dsh-claude-palette') === 'host') {
              body.setAttribute('data-dsh-claude-palette', prevPalette)
              if (root && root.getAttribute('data-dsh-claude-palette') === 'host') {
                root.setAttribute('data-dsh-claude-palette', prevPalette)
              }
            }
            if (prevTypeface && body.getAttribute('data-dsh-claude-typeface') === 'host') {
              body.setAttribute('data-dsh-claude-typeface', prevTypeface)
            }
          }
        }
      }, name)
    }
    return { name, inject: [], apply }
  }
})
