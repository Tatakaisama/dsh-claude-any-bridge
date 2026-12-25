window.__ModuleLoader__.load({
  id: 'dsh-claude-any-bridge',
  factory: () => {
    const name = 'dsh-claude-any-bridge'
    const wallpaper = ':has(> [data-dsh-any-background-wallpaper])'
    const claude = 'body[data-dsh-claude-style][data-dsh-claude-palette="host"]'
    const bot = 'body' + wallpaper
    const css = `
      /* Claude Style sizes implicit rows to their content. CHAT needs a bounded
         fourth row so its own list can scroll below the pinned search header. */
      html[data-dsh-chat-mode="chat"] [data-sidebar-scrollport]:has(.dsh-chat-navigation-list-area) {
        grid-template-rows: 0 0 0 minmax(0,1fr) !important;
        overflow: hidden !important;
      }
      html[data-dsh-chat-mode="chat"] .dsh-chat-navigation-list-area {
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior-y: contain;
      }
      /* Any already paints the center column underneath the fixed webview. */
      html[data-dsh-chat-mode="chat"] body${wallpaper}
        :is(.dsh-chat-main-anchor,#dsh-chat-website-surface,.dsh-chat-webview) {
        background: transparent !important;
      }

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

      /* Native messages carry data-message-bubble even without DS Bot. Limit
         the fallback to bubble divs, excluding tooltip spans and bubbleWidth. */
      ${bot} :is([data-message-bubble],.bt-ububble,.bt-ubody),
      ${bot} :is(.bt-uhost,[class*="_userRow"],[data-question-reply],
        [data-chat-flow-kind="question-reply"],[data-chat-flow-kind="command-input"])
        div:is([class$="_bubble"],[class*="_bubble "]) {
        --bt-ink: var(--dsw-alias-label-primary);
        --bt-user-ink: var(--dsw-alias-label-primary);
        background: var(--dsh-any-op-input,var(--dsw-specific-input-major)) !important;
        color: var(--dsw-alias-label-primary) !important;
        -webkit-backdrop-filter: var(--dsh-any-input-blur,none) !important;
        backdrop-filter: var(--dsh-any-input-blur,none) !important;
      }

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

    // Only resolved color and blur values cross the webview boundary. Never
    // send a wallpaper URL, host stylesheet or an arbitrary custom property.
    function chatStyle() {
      const theme = getComputedStyle(document.body)
      function read(key, pattern, fallback) {
        const value = theme.getPropertyValue(key).trim()
        return pattern.test(value) ? value : fallback
      }
      const literal = /^(?:(?:rgb|hsl)a?\([\d.,% /]+\)|#[a-f\d]{3,8}|transparent)$/i
      const color = (key, fallback) => read(key, literal, fallback)
      const blur = key => read(key, /^blur\([\d.]+px\)$/, 'none')
      const card = color('--dsh-any-op-card-1', 'rgba(128,128,128,.16)')
      const ink = color('--dsw-alias-label-primary', theme.colorScheme === 'dark' ? '#fff' : '#171717')
      const scope = 'html[data-dsh-chat-presented]:not([data-dsh-chat-settings-view],[data-dsh-chat-fallback]):has([data-dsh-chat-content])'
      const content = scope + ' [data-dsh-chat-content]'
      const composer = '._77cefa5:has(textarea),.ds-chat-input:has(textarea)'
      const outsideDialogs = ':not([role="dialog"] *, .ds-modal-content *)'
      return `
        ${scope}, ${scope} body, ${scope} body :has([data-dsh-chat-content]),
        ${content}, ${content} :is([data-dsh-chat-header-row],.the-header,.ds-message,
          .ds-scroll-area,.ds-scroll-area__content,.ds-markdown,
          :has([data-dsh-chat-header-row],textarea._27c9245,.ds-chat-input))${outsideDialogs} {
          background: transparent !important;
          color: ${ink} !important;
        }
        ${content} {
          --dsw-alias-label-primary: ${ink};
          --dsw-alias-label-secondary: ${color('--dsw-alias-label-secondary', 'color-mix(in srgb,' + ink + ' 74%,transparent)')};
        }
        ${content} .ds-think-content .ds-markdown${outsideDialogs} {
          color: var(--dsw-alias-label-secondary) !important;
        }
        /* The sticky input and disclaimer paint separate gradients, including
           a sibling behind the input. Keep dialogs and button fills intact. */
        ${content} :is(._871cbca,.d72636e2,._0fcaa63,.b2ab7dec,.b5264194,.f8d1e4c0,._1667ad1)${outsideDialogs},
        ${content} .md-code-block-banner-wrap${outsideDialogs}::before {
          background: transparent !important;
        }
        ${content} :is(${composer},.fbb737a4)${outsideDialogs} {
          background: ${color('--dsh-any-op-input', card)} !important;
          backdrop-filter: ${blur('--dsh-any-input-blur')} !important;
          color: ${ink} !important;
        }
        ${content} :is(${composer})${outsideDialogs} :is(textarea,div:has(textarea)) {
          background: transparent !important;
          color: ${ink} !important;
        }
        ${content} .md-code-block${outsideDialogs} {
          background: ${color('--dsh-any-prod-layer-1', card)} !important;
          backdrop-filter: ${blur('--dsh-any-blur-prod')} !important;
        }
        ${content} .md-code-block${outsideDialogs} :is(.md-code-block-banner-wrap,.md-code-block-banner,.md-code-block-footer,pre,pre code) {
          background: transparent !important;
        }
      `
    }

    function watchChat(body, root) {
      const target = 'webview.dsh-chat-webview'
      const events = ['dom-ready', 'did-navigate', 'did-navigate-in-page', 'did-stop-loading']
      let surface, view, current, frame

      // An insertion can finish after a reload, a mode switch, or disposal.
      // Each promise owns its key, so a stale completion only removes itself.
      async function clear(entry) {
        if (!entry?.key || !entry.view.isConnected) return
        try { await entry.view.removeInsertedCSS(entry.key) } catch { /* Guest was replaced. */ }
      }
      async function update(next) {
        if (next === current?.css) return
        const previous = current
        if (!next) {
          current = undefined
          return clear(previous)
        }
        const entry = current = { view, css: next }
        try {
          entry.key = await entry.view.insertCSS(next)
          if (current !== entry) clear(entry)
        } catch {
          if (current === entry) current = undefined
        } finally {
          clear(previous)
        }
      }
      function schedule() {
        if (!frame) frame = requestAnimationFrame(syncChat)
      }
      function navigate(event) {
        if (event.type === 'dom-ready' || event.type === 'did-navigate') update()
        schedule()
      }
      function bind(next) {
        if (view === next) return
        update()
        for (const type of events) view?.removeEventListener(type, navigate)
        view = next
        for (const type of events) view?.addEventListener(type, navigate)
      }
      const children = new MutationObserver(schedule)
      function syncChat() {
        frame = 0
        const active = root.dataset.dshChatMode === 'chat' &&
          body.querySelector(':scope > [data-dsh-any-background-wallpaper]')
        const next = active && document.getElementById('dsh-chat-website-surface')
        if (next !== surface) {
          children.disconnect()
          surface = next
          if (surface) children.observe(surface, { childList: true, subtree: true })
        }
        bind(surface ? surface.querySelector(target) : null)
        if (!view || !view.insertCSS || !view.removeInsertedCSS) return
        let allowed = false
        try {
          const url = new URL(view.getURL())
          allowed = url.origin === 'https://chat.deepseek.com' &&
            /^\/(?:a\/chat(?:\/s\/[a-zA-Z0-9-]+)?\/?)?$/.test(url.pathname)
        } catch { /* The guest may still be attaching. dom-ready retries. */ }
        update(allowed ? chatStyle() : undefined)
      }
      const observer = new MutationObserver(schedule)
      observer.observe(root, { attributes: true, attributeFilter: ['data-dsh-chat-mode', 'style'] })
      observer.observe(body, { childList: true, attributes: true, attributeFilter: ['data-ds-dark-theme'] })
      schedule()
      return () => {
        observer.disconnect()
        children.disconnect()
        cancelAnimationFrame(frame)
        bind(null)
      }
    }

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

        const stopChat = body && root && typeof window.requestAnimationFrame === 'function'
          ? watchChat(body, root) : null
        return () => {
          stopChat?.()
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
