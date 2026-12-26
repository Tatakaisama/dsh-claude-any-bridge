// Run with Electron, not Node. All guest requests are served in memory.
const { app, BrowserWindow, session } = require('electron')
const assert = require('node:assert/strict')
const { readFileSync, mkdtempSync } = require('node:fs')
const { join } = require('node:path')
const { tmpdir } = require('node:os')
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const client = readFileSync(join(__dirname, '../client.js'), 'utf8')
const white = 'rgb(255, 255, 255)'
const clear = 'rgba(0, 0, 0, 0)'
const siteCSS = process.env.DSH_CHAT_TEST_CSS ? readFileSync(process.env.DSH_CHAT_TEST_CSS, 'utf8') : ''
const guest = `<!doctype html><html data-dsh-chat-presented>
<style>${siteCSS}</style>
<style>
  html,body,#app,[data-dsh-chat-content],.ds-markdown,.fbb737a4,._77cefa5,.md-code-block,[role=dialog]{background:white}
  .d72636e2 {background:linear-gradient(white,white)}
  body{margin:0}
  [data-dsh-chat-content]{height:100vh}
  #sample{position:absolute;left:80px;top:400px;width:380px}
  #sample .md-code-block{margin:0;position:relative;border-radius:12px}
  #sample pre{margin:0;padding:8px}
  #sample ._9bc997d{transition:none}
  #sample .md-code-block-action button{background:orange}
  #sources{position:absolute;top:220px;left:80px}
  #results{position:absolute;top:12px;right:0;width:220px;height:185px}
  #other-panel{display:none}
  ${siteCSS ? '' : `
    :root{--dsw-alias-bg-base:white;--dsw-alias-markdown-inline-code:#ebeef2}
    .f93f59e4{background:var(--search-sites-summary-bg-color,var(--dsw-alias-bg-base))}
    ._519be07{background:var(--dsw-alias-bg-base)}
    .fcd12e6e{height:100px;overflow-y:auto}
    .ds-markdown code{background:var(--dsw-alias-markdown-inline-code)}
    ._245c867:before,._245c867:after,.c99b79f8{content:"";background:var(--dsw-alias-bg-base)}
    ._9bc997d{color:var(--code-bottom-color,var(--dsw-alias-bg-base))}
    .md-code-block-light .token.punctuation{color:#383a42}
    .md-code-block-light .token.string{color:#50a14f}
    .md-code-block-dark .token.punctuation{color:#e3eaf2}
    ._189b4a0{display:flex;align-items:center;position:fixed;top:50%;right:16px;height:300px;transform:translateY(-50%)}
    ._4ce999d{position:absolute;right:0;border:1px solid transparent;overflow:hidden;max-height:100%;display:flex;flex-direction:column}
    .ds-virtual-list{overflow:auto;max-height:inherit}
    ._81e7b5e,.ef46fbc6{display:flex;align-items:center;flex-shrink:0}
    ._81e7b5e{height:30px}
    .fae5876e{flex-shrink:0}
    @media (width < 768px){._189b4a0{display:none}}
  `}
</style>
<body><div id="app"><main data-dsh-chat-content>
  <div class="fbb737a4">Question</div>
  <div class="ds-markdown">Answer <code id="inline">i[1]</code></div>
  <div id="sources" class="f93f59e4"><span class="_669a677">49 web pages</span></div>
  <div id="other-panel" class="_519be07"></div>
  <template id="results-template">
    <div id="results" class="_519be07 _233f913 scrollable _27fc06b">
      <div class="_26c5bc2" style="width:var(--sidebar-width);max-width:inherit">
        <div class="_2c74d7a"><div role="heading">Search results</div></div>
        <div class="fcd12e6e ds-scroll-area">
          <div class="_223dd7b"><div class="_3583d04 c2da4a0a" style="height:440px">
            <div class="search-view-card__title _8d3001c">Example</div>
            <div class="search-view-card__snippet d153a905">Description</div>
          </div></div>
        </div>
      </div>
    </div>
  </template>
  <section id="sample" style="--collapsible-area-title-height:34px;--group-title-sticky-base-top:0px">
    <div class="_245c867"><div class="_5ab5d64">Thinking</div><div class="c99b79f8"></div></div>
    <div class="ds-think-content"><div class="ds-markdown"><code id="thought">i[2]</code></div></div>
    <div class="ds-markdown"><div class="md-code-block md-code-block-light">
      <div class="md-code-block-banner-wrap"><div class="md-code-block-banner">python
        <div class="md-code-block-action"><button>Copy</button></div>
      </div></div>
      <pre>print<span class="token punctuation">(</span><span class="token string">"test"</span>)</pre>
      <svg class="_9bc997d _33882ae" width="12" height="12" fill="currentColor"></svg>
      <svg class="_9bc997d _28d7e84" width="12" height="12" fill="currentColor"></svg>
    </div></div>
  </section>
  <footer class="_871cbca"><div class="d72636e2"></div>
    <div class="_77cefa5"><textarea class="_27c9245"></textarea></div>
  </footer>
  <div role="dialog"><div class="ds-markdown">Dialog <code>code</code></div></div>
  <div class="_189b4a0">
    <div class="_6ffc3c9"></div>
    <div class="_4ce999d _42b9b3d">
      <div class="ds-virtual-list"><div class="ds-virtual-list-items" style="padding:15px 0 15px 24px">
        <div class="ds-virtual-list-visible-items">
          ${[0,1,2,3,4].map(i => `<div class="_81e7b5e ${i === 2 ? '_19d617c' : ''}">
            <div class="_72b6158">Conversation ${i}</div>
            <div class="ef46fbc6"><div class="fae5876e"></div></div>
          </div>`).join('')}
        </div>
      </div></div>
    </div>
  </div>
</main></div></body></html>`
const host = `<!doctype html><html data-dsh-chat-mode="chat">
<style>
  :root{--dsh-any-op-input:rgba(11,22,33,.4);
    --dsh-any-op-sidebar:rgba(32,44,56,.55);
    --dsh-any-op-card-1:rgba(17,18,19,.3);--dsh-any-prod-layer-1:rgba(20,21,22,.6)}
  body{margin:0}
  [data-dsh-any-background-wallpaper]{position:fixed;inset:0;background:linear-gradient(90deg,red 50%,blue 50%)}
  .dsh-chat-main-anchor,#dsh-chat-website-surface{position:fixed;inset:0;background:white}
  webview{height:100%;background:white}
</style><body>
<div data-dsh-any-background-wallpaper></div>
<div class="dsh-chat-main-anchor"></div>
<section id="dsh-chat-website-surface"></section></body></html>`

app.setPath('userData', mkdtempSync(join(tmpdir(), 'bridge-electron-')))
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 800, height: 580,
    webPreferences: { webviewTag: true, offscreen: true, backgroundThrottling: false } })
  const owner = win.webContents
  const run = script => owner.executeJavaScript(script)
  const inside = script => run('v.executeJavaScript(' + JSON.stringify(script) + ')')
  const css = (selector, prop = 'backgroundColor') =>
    inside(`getComputedStyle(document.querySelector('${selector}')).${prop}`)
  const check = async (selector, expected, prop) => {
    for (let i = 0; i < 60; i++) {
      if (await css(selector, prop) === expected) return
      await wait(40)
    }
    assert.equal(await css(selector, prop), expected, selector)
  }
  session.fromPartition('bridge-test').protocol.handle('https', () =>
    new Response(guest, { headers: { 'Content-Type': 'text/html' } }))
  await win.loadURL('data:text/html,' + encodeURIComponent(host))
  await run(`window.__ModuleLoader__ = {load({factory}) {
    factory().apply({effect(install){ window.stopBridge = install() }})
  }}
  ${client}
  document.documentElement.style.setProperty('--dsh-any-input-blur','blur(9px)')
  document.documentElement.style.setProperty('--dsh-any-blur-sidebar-band','blur(14px)')
  window.wp = document.querySelector('[data-dsh-any-background-wallpaper]')
  window.attach = () => new Promise(resolve => {
    window.v = document.createElement('webview')
    v.partition = 'bridge-test'
    v.className = 'dsh-chat-webview'
    v.src = 'https://chat.deepseek.com/a/chat/s/example'
    v.addEventListener('dom-ready', () => resolve(true), {once:true})
    document.querySelector('section').replaceChildren(v)
  })
  attach()`)
  await check('body', clear)
  await check('._77cefa5', 'rgba(11, 22, 33, 0.4)')
  await check('._77cefa5', 'blur(9px)', 'backdropFilter')
  await check('#sources', 'rgba(11, 22, 33, 0.4)')
  await check('#sources', 'blur(9px)', 'backdropFilter')
  await inside("document.querySelector('main').append(document.querySelector('template').content.cloneNode(true))")
  await check('#results', 'rgba(32, 44, 56, 0.55)')
  await check('#results', 'blur(14px)', 'backdropFilter')
  await check('#results .ds-scroll-area', clear)
  assert.equal(await inside(`(() => {
    const results = document.querySelector('#results .ds-scroll-area')
    results.scrollTop = 80
    return results.scrollTop
  })()`), 80)
  const nativePanel = await css('#other-panel')
  assert.notEqual(nativePanel, await css('#results'))
  await check('.fbb737a4', 'rgba(11, 22, 33, 0.4)')
  await check('.fbb737a4', 'blur(9px)', 'backdropFilter')
  await check('.md-code-block', 'rgba(20, 21, 22, 0.6)')
  const originalInline = await css('[role=dialog] code')
  const heading = () => inside(`['::before','::after'].map(pseudo =>
    getComputedStyle(document.querySelector('._245c867'),pseudo).backgroundColor)`)
  await check('#inline', 'rgba(20, 21, 22, 0.6)')
  await check('#thought', 'rgba(20, 21, 22, 0.6)')
  assert.deepEqual(await heading(), [clear, clear])
  await check('.c99b79f8', clear)
  await check('._33882ae', clear, 'color')
  await check('._28d7e84', clear, 'color')
  await check('.md-code-block pre', clear)
  await check('.md-code-block-action button', 'rgb(255, 165, 0)')
  await check('.d72636e2', 'none', 'backgroundImage')
  await check('[role=dialog] .ds-markdown', white)
  await check('._6ffc3c9', 'none', 'display')
  const marks = () => inside(`Array.from(document.querySelectorAll('.fae5876e'), el => {
    const box = el.getBoundingClientRect()
    return [box.x, box.y, box.width, box.height].map(Math.round)
  })`)
  await inside(`Promise.all(Array.from(document.querySelectorAll('.fae5876e'))
    .flatMap(el => el.getAnimations().map(animation => animation.finished))).then(() => true)`)
  const closed = await marks()
  console.log('CHAT rail [x, y, width, height]', closed)
  assert.deepEqual(closed.map(([x,y,w,h]) => [x,y-closed[0][1],w,h]),
    [0,1,2,3,4].map(i => [12,i*24,i===2?20:12,2]))
  assert.equal(closed[2][1]+1, await inside('Math.round(innerHeight/2 - 76)'))
  await inside(`document.querySelectorAll('._4ce999d,._72b6158').forEach(el=>el.classList.add('_7ae8ea4'))`)
  assert.deepEqual(await marks(),closed)
  assert(await inside(`(() => {
    const title = document.querySelector('._72b6158').getBoundingClientRect()
    const row = document.querySelector('._81e7b5e')
    return title.left > 32 && title.right < innerWidth &&
      row.contains(document.elementFromPoint(title.x+4,title.y+8))
  })()`))
  await inside(`document.querySelectorAll('._7ae8ea4').forEach(el=>el.classList.remove('_7ae8ea4'))`)
  await wait(200)
  const highlights = []
  for (const scheme of ['light', 'dark']) {
    await run(`document.documentElement.style.colorScheme='${scheme}'`)
    await inside(`document.body.toggleAttribute('data-ds-dark-theme', '${scheme}'==='dark')`)
    // Reproduce a guest code palette that is out of sync with the host.
    await inside(`document.querySelector('.md-code-block').className =
      'md-code-block md-code-block-${scheme === 'dark' ? 'light' : 'dark'}'`)
    await wait(200)
    await check('.ds-markdown', scheme === 'dark' ? white : 'rgb(23, 23, 23)', 'color')
    const ink = await css('.ds-markdown', 'color')
    await check('#inline', ink, 'color')
    await check('#thought', ink, 'color')
    await check('.token.punctuation', ink, 'color')
    highlights.push(await css('.token.string', 'color'))
    assert.notEqual(highlights.at(-1), ink)
    await check('._19d617c .fae5876e', scheme === 'dark' ? white : 'rgb(23, 23, 23)')
    const image = await owner.capturePage()
    const pixel = x => [...image.crop({ x, y: 350, width: 1, height: 1 }).toBitmap()]
    console.log(scheme, 'Webview pixels (BGRA)', pixel(100), pixel(650))
    assert.deepEqual(pixel(100), [0, 0, 255, 255])
    assert.deepEqual(pixel(650), [255, 0, 0, 255])
  }
  assert.notEqual(highlights[0], highlights[1])
  await run("document.documentElement.style.setProperty('--dsh-any-op-input','rgba(1,2,3,.8)')")
  await check('._77cefa5', 'rgba(1, 2, 3, 0.8)')
  await check('#sources', 'rgba(1, 2, 3, 0.8)')
  await check('#results', 'rgba(32, 44, 56, 0.55)')
  await run(`document.documentElement.style.setProperty('--dsh-any-op-sidebar','rgba(4,5,6,.22)')
    document.documentElement.style.removeProperty('--dsh-any-blur-sidebar-band')`)
  await check('#results', 'rgba(4, 5, 6, 0.22)')
  await check('#results', 'none', 'backdropFilter')
  await check('#sources', 'rgba(1, 2, 3, 0.8)')
  await check('#sources', 'blur(9px)', 'backdropFilter')
  await check('.fbb737a4', 'rgba(1, 2, 3, 0.8)')
  await run("document.documentElement.style.removeProperty('--dsh-any-input-blur')")
  await check('#sources', 'none', 'backdropFilter')
  await check('.fbb737a4', 'none', 'backdropFilter')
  await check('.md-code-block', 'rgba(20, 21, 22, 0.6)')
  await run("document.documentElement.style.setProperty('--dsh-any-prod-layer-1','rgba(10,20,30,.75)')")
  for (const selector of ['#inline', '#thought', '.md-code-block']) {
    await check(selector, 'rgba(10, 20, 30, 0.75)')
  }
  await inside("document.body.removeAttribute('data-ds-dark-theme')")
  await check('[role=dialog] code', originalInline)
  await inside("document.querySelector('pre').insertAdjacentHTML('beforeend', '<code>nested</code>')")
  await check('pre code', clear)
  await run("document.documentElement.dataset.dshChatMode='harness'")
  await check('body', white)
  await run("document.documentElement.dataset.dshChatMode='chat'")
  await check('body', clear)
  await run('wp.remove()')
  await check('body', white)
  await check('#sources', nativePanel)
  await check('#results', nativePanel)
  await check('#other-panel', nativePanel)
  await check('#inline', originalInline)
  await check('#thought', originalInline)
  assert.notEqual((await heading())[1], clear)
  assert.notEqual(await css('._33882ae', 'color'), clear)
  await check('.fbb737a4', white)
  await wait(250)
  assert.deepEqual(await marks(),closed)
  const longList = await inside(`(() => {
    const wrapper = document.querySelector('._4ce999d')
    wrapper.classList.add('_490b7a1')
    const list = wrapper.querySelector('.ds-virtual-list')
    const items = list.querySelector('.ds-virtual-list-visible-items')
    for (let i=0; i<45; i++) items.append(items.firstElementChild.cloneNode(true))
    list.scrollTop = 900
    const hit = items.children[30].querySelector('.fae5876e').getBoundingClientRect()
    return [list.scrollTop, wrapper.getBoundingClientRect().height, Math.round(hit.left),
      hit.top > 0 && hit.bottom < innerHeight]
  })()`)
  console.log('Long list [scroll, height, left, visible]', longList)
  assert.equal(longList[0],900)
  assert(longList[1] <= 242 && longList[2] === 12 && longList[3])
  await run("v.style.width='680px'")
  await check('._189b4a0','none','display')
  await run("v.style.removeProperty('width')")
  await run('document.body.prepend(wp)')
  await check('body', clear)
  await inside("history.pushState({}, '', '/sign_in')")
  await check('body', white)
  await inside("history.pushState({}, '', '/')")
  await check('body', clear)
  await run("v.loadURL('https://example.org/')")
  await wait(120)
  await check('body', white)
  await run("v.loadURL('https://chat.deepseek.com/')")
  await check('body', clear)
  await run("new Promise(resolve => {v.addEventListener('dom-ready', () => resolve(true), {once:true}); v.reload()})")
  await check('body', clear)
  await run('attach()')
  await check('body', clear)
  await run('stopBridge()')
  await check('body', white)
  assert.notEqual(await css('._6ffc3c9','display'), 'none')
  console.log('Search controls, theme, navigation, wallpaper, remount and cleanup passed')
  app.exit(0)
}).catch(error => { console.error(error); app.exit(1) })
