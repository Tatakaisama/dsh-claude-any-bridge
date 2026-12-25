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
</style>
<body><div id="app"><main data-dsh-chat-content>
  <div class="fbb737a4">Question</div>
  <div class="ds-markdown">Answer<pre class="md-code-block">Code</pre></div>
  <footer class="_871cbca"><div class="d72636e2"></div>
    <div class="_77cefa5"><textarea class="_27c9245"></textarea></div>
  </footer>
  <div role="dialog"><div class="ds-markdown">Dialog</div></div>
</main></div></body></html>`
const host = `<!doctype html><html data-dsh-chat-mode="chat">
<style>
  :root{--dsh-any-op-input:rgba(11,22,33,.4);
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
  await check('.fbb737a4', 'rgba(11, 22, 33, 0.4)')
  await check('.fbb737a4', 'blur(9px)', 'backdropFilter')
  await check('.md-code-block', 'rgba(20, 21, 22, 0.6)')
  await check('.d72636e2', 'none', 'backgroundImage')
  await check('[role=dialog] .ds-markdown', white)
  await wait(200)
  for (const scheme of ['light', 'dark']) {
    await run(`document.documentElement.style.colorScheme='${scheme}'`)
    await inside(`document.body.toggleAttribute('data-ds-dark-theme', '${scheme}'==='dark')`)
    await wait(200)
    await check('.ds-markdown', scheme === 'dark' ? white : 'rgb(23, 23, 23)', 'color')
    const image = await owner.capturePage()
    const pixel = x => [...image.crop({ x, y: 350, width: 1, height: 1 }).toBitmap()]
    console.log(scheme, 'Webview pixels (BGRA)', pixel(100), pixel(650))
    assert.deepEqual(pixel(100), [0, 0, 255, 255])
    assert.deepEqual(pixel(650), [255, 0, 0, 255])
  }
  await run("document.documentElement.style.setProperty('--dsh-any-op-input','rgba(1,2,3,.8)')")
  await check('._77cefa5', 'rgba(1, 2, 3, 0.8)')
  await check('.fbb737a4', 'rgba(1, 2, 3, 0.8)')
  await run("document.documentElement.style.removeProperty('--dsh-any-input-blur')")
  await check('.fbb737a4', 'none', 'backdropFilter')
  await check('.md-code-block', 'rgba(20, 21, 22, 0.6)')
  await run("document.documentElement.dataset.dshChatMode='harness'")
  await check('body', white)
  await run("document.documentElement.dataset.dshChatMode='chat'")
  await check('body', clear)
  await run('wp.remove()')
  await check('body', white)
  await check('.fbb737a4', white)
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
  console.log('Theme, navigation, wallpaper, remount and cleanup passed')
  app.exit(0)
}).catch(error => { console.error(error); app.exit(1) })
