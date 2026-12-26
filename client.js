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
    function chatStyle(hasWallpaper) {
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
      const rail = scope + ' ._189b4a0'
      const navigation = `
        /* Center in the reading area, leaving space for the composer. */
        ${rail} {
          left: 11px !important; /* plus the wrapper's 1px border */
          right: auto !important;
          top: max(50vh - 76px, min(50vh, 132px)) !important;
          bottom: auto !important;
          width: 28px !important;
          box-sizing: border-box;
          max-height: calc(100vh - 24px);
          transition: none !important;
        }
        ${rail} ._6ffc3c9 { display: none !important }
        /* The guest virtualizes 30px rows. Scale the track to a 24px pitch
           and restore the children so text and marks retain their proportions. */
        ${rail} ._4ce999d {
          left: 0 !important;
          right: auto !important;
          transform: scaleY(.8);
          box-sizing: border-box;
          border-radius: 12px;
        }
        ${rail} ._4ce999d:not(._7ae8ea4) {
          width: 28px !important;
          background: transparent !important;
          box-shadow: none !important;
        }
        ${rail} ._4ce999d._7ae8ea4 {
          width: 288px !important;
          padding-inline: 10px;
          margin-left: -10px;
        }
        ${rail} .ds-virtual-list { scrollbar-width: none; overflow-x: hidden }
        ${rail} ._4ce999d:not(._7ae8ea4) .ds-scroll-area__gutters { visibility: hidden }
        ${rail} .ds-virtual-list-items { padding-inline: 0 !important }
        ${rail} ._81e7b5e {
          width: 100%;
          margin-inline: 0 !important;
          justify-content: flex-start;
          gap: 12px;
        }
        ${rail} ._81e7b5e:dir(rtl) { flex-direction: row-reverse }
        ${rail} ._81e7b5e:hover { background: var(--dsw-alias-interactive-bg-hover); border-radius: 6px }
        ${rail} ._81e7b5e > * { scale: 1 1.25 }
        ${rail} .ef46fbc6 { order: -1; width: 20px; justify-content: left }
        ${rail} .fae5876e {
          width: 20px;
          height: 2px;
          border-radius: 2px;
          background: ${color('--dsw-alias-border-l4', 'var(--dsw-alias-border-l4)')};
          transform: scaleX(.6);
          transform-origin: left;
          transition: transform .15s, background-color .15s;
        }
        ${rail} ._81e7b5e:hover .fae5876e {
          background: var(--dsw-alias-label-tertiary);
          transform: scaleX(.9);
        }
        ${rail} ._81e7b5e._19d617c .fae5876e,
        ${rail} ._81e7b5e._19d617c ._72b6158 {
          color: ${ink};
          transform: none;
        }
        ${rail} ._81e7b5e._19d617c .fae5876e { background: currentColor }
      `
      if (!hasWallpaper) return navigation
      const content = scope + ' [data-dsh-chat-content]'
      const composer = '._77cefa5:has(textarea),.ds-chat-input:has(textarea)'
      const outsideDialogs = ':not([role="dialog"] *, .ds-modal-content *)'
      const input = color('--dsh-any-op-input', card)
      const product = color('--dsh-any-prod-layer-1', card)
      const block = content + ' .md-code-block' + outsideDialogs
      const token = block + ' pre .token'
      return navigation + `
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
        /* The sticky thinking title paints both pseudo-elements and its
           fading bottom edge with this variable. Leave the body alone. */
        ${content} :is(._245c867,[style*="--collapsible-area-title-height"] > :first-child)${outsideDialogs} {
          --dsw-alias-bg-base: transparent;
        }
        /* The sticky input and disclaimer paint separate gradients, including
           a sibling behind the input. Keep dialogs and button fills intact. */
        ${content} :is(._871cbca,.d72636e2,._0fcaa63,.b2ab7dec,.b5264194,.f8d1e4c0,._1667ad1)${outsideDialogs},
        ${content} .md-code-block-banner-wrap${outsideDialogs}::before {
          background: transparent !important;
        }
        ${content} :is(${composer},.fbb737a4)${outsideDialogs} {
          background: ${input} !important;
        }
        /* Keep the site's hover state on the web-page count and remove the
           opaque rings behind its overlapping favicons. */
        ${content} .f93f59e4${outsideDialogs} {
          --search-sites-summary-bg-color: ${input};
          --dsw-alias-bg-base: transparent;
        }
        ${content} :is(${composer},.fbb737a4,.f93f59e4)${outsideDialogs} {
          backdrop-filter: ${blur('--dsh-any-input-blur')} !important;
          color: ${ink} !important;
        }
        /* Search and document previews share the sidebar shell. Paint only
           the search panel, using Any's root mirror of the sidebar blur. */
        ${content} :is(._233f913,.scrollable:has(> [style*="--sidebar-width"] .search-view-card__title))${outsideDialogs} {
          background: ${color('--dsh-any-op-sidebar', card)} !important;
          backdrop-filter: ${blur('--dsh-any-blur-sidebar-band')} !important;
          --dsw-alias-label-tertiary: ${color('--dsw-alias-label-tertiary', 'var(--dsw-alias-label-secondary)')};
          color: ${ink} !important;
        }
        ${content} :is(${composer})${outsideDialogs} :is(textarea,div:has(textarea)) {
          background: transparent !important;
          color: ${ink} !important;
        }
        ${content} .ds-markdown code:not(pre *, .md-code-block *)${outsideDialogs},
        ${block} {
          background: ${product} !important;
          color: ${ink} !important;
        }
        ${block} {
          /* The two corner masks use currentColor, not background-color. */
          --code-bottom-color: transparent;
          backdrop-filter: ${blur('--dsh-any-blur-prod')} !important;
        }
        ${block} :is(.md-code-block-banner-wrap,.md-code-block-banner,.md-code-block-footer,pre,pre code) {
          background: transparent !important;
        }
        /* The site's Prism palette can be light while the host uses light
           text on a dark wallpaper. Keep highlights tied to the host ink. */
        ${block} :is(pre,pre code), ${token}.punctuation { color: ${ink} !important }
        ${token}:is(.keyword,.builtin,.atrule) { color: color-mix(in srgb, ${ink} 46%, #c149c9) !important }
        ${token}:is(.string,.char,.selector,.attr-value,.inserted) { color: color-mix(in srgb, ${ink} 46%, #42b45e) !important }
        ${token}:is(.function,.operator,.variable,.url) { color: color-mix(in srgb, ${ink} 46%, #448aff) !important }
        ${token}:is(.number,.boolean,.class-name,.attr-name,.constant) { color: color-mix(in srgb, ${ink} 46%, #e49a26) !important }
        ${token}:is(.property,.tag,.symbol,.deleted) { color: color-mix(in srgb, ${ink} 46%, #ee5959) !important }
        ${token}:is(.comment,.prolog,.doctype,.cdata) { color: var(--dsw-alias-label-secondary) !important }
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
        const next = root.dataset.dshChatMode === 'chat' && document.getElementById('dsh-chat-website-surface')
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
        update(allowed ? chatStyle(body.querySelector(':scope > [data-dsh-any-background-wallpaper]')) : undefined)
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
