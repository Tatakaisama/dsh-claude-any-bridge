const {existsSync, readFileSync} = require("node:fs")
const path = require("node:path")
const assert = require("node:assert/strict")
const desktop = path.resolve(process.env.DSH_BRIDGE_PROFILE || path.join(require("node:os").homedir(),".dsh/profiles/desktop"),"node_modules")
const yaml = require(path.join(desktop,"yaml"))
const {chromium} = require(path.join(desktop, "playwright-core"))
const modules = process.argv[2] ? path.resolve(process.argv[2]) : desktop
const bridgeDir = existsSync(path.join(modules, "client.js")) ? modules : path.join(modules, "dsh-claude-any-bridge")
const config = yaml.parse(readFileSync(path.join(bridgeDir, "cordis.patch.yml"), "utf8"))
const style = config.find(entry=>entry.id==="ui-skin-claude-style").config
assert.equal(style.palette,"host")
assert.equal(style.typeface,"host")
const any = existsSync(path.join(modules, "dsh-any-background/lib/client.js"))
  ? path.join(modules, "dsh-any-background/lib/client.js")
  : path.join(desktop, "dsh-any-background/lib/client.js")
const bridge = path.join(bridgeDir, "client.js")
const claude = readFileSync(path.join(desktop, "dsh-claude-style/lib/client.js"), "utf8")
const rules = claude.match(/body\[data-dsh-claude-style\]\[data-dsh-claude-palette=(?:claude|host)\][^{}"'\n]{0,160}\{[^{}]*\}/g)
assert(rules.length > 10)
assert(rules.some(rule=>rule.includes("palette=host")))
async function checkSidebar(browser) {
  const source = readFileSync(path.join(desktop, "dsh-deepseek-chat/lib/client.js"), "utf8")
  const chat = source.match(/var chatStyles = String\.raw`([\s\S]*?)`;/)[1]
  const override = claude.match(/\{grid-template-rows:none;grid-auto-rows:max-content\}/)[0]
  const page = await browser.newPage({viewport:{width:720,height:480}})
  await page.setContent(`<!doctype html><html data-dsh-chat-mode="chat">
    <style>
      ${chat}
      .frame {width:280px;height:90vh;display:flex;flex-direction:column}
      .grid {display:grid;min-height:0;flex:1;grid-template-rows:8px max-content 2px max-content}
      .seat {grid-row:4;display:flex;flex-direction:column;min-height:0}
      [data-slot] {display:contents}
      body[data-dsh-claude-style] .frame:not([data-sidebar-collapsed]) .grid ${override}
    </style>
    <body data-dsh-claude-style><div class="frame">
      <div class="grid" data-sidebar-scrollport><div class="seat"><div data-slot="sidebar.workspaces">
        <section class="dsh-chat-navigation">
          <header class="dsh-chat-navigation-header">Conversations</header>
          <div class="dsh-chat-navigation-list-area"><div class="dsh-chat-navigation-list">
            ${'<div style="height:36px">Chat</div>'.repeat(80)}<button>Load more</button>
          </div></div>
        </section>
      </div></div></div>
      <footer>Account</footer>
    </div></body></html>`)
  await page.evaluate(() => {
    window.area = document.querySelector(".dsh-chat-navigation-list-area")
    window.__ModuleLoader__ = {load({factory}) {
      factory().apply({effect(install){window.dispose = install()}})
    }}
  })
  const metrics = () => page.evaluate(() => [area.clientHeight, area.scrollHeight, area.scrollTop,
    document.querySelector("header").offsetTop, document.querySelector("footer").offsetTop])
  const before = await metrics()
  assert.equal(before[0], before[1], "reproduce clipped list before loading bridge")
  await page.addScriptTag({path:bridge})
  const after = await metrics()
  assert(after[0] > 0 && after[0] < after[1])
  await page.mouse.move(110, 180)
  await page.mouse.wheel(0, 320)
  await page.waitForFunction(() => area.scrollTop > 0, null, {timeout:3000})
  const scrolled = await metrics()
  assert.deepEqual(scrolled.slice(3), after.slice(3))
  await page.mouse.wheel(0, 5000)
  await page.waitForFunction(() => area.scrollTop + area.clientHeight >= area.scrollHeight - 1, null, {timeout:3000})
  assert(await page.evaluate(() => document.querySelector("button").getBoundingClientRect().bottom <=
    document.querySelector("footer").getBoundingClientRect().top))
  await page.evaluate(() => {document.documentElement.dataset.dshChatMode = "harness"})
  assert.deepEqual(await metrics(), before)
  await page.evaluate(() => {document.documentElement.dataset.dshChatMode = "chat"; dispose()})
  assert.deepEqual(await metrics(), before)
  console.log("Sidebar [height, content, scrollTop, header, footer]", before, scrolled)
  await page.close()
}
async function test() {
  const browser = await chromium.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true})
  try {
    await checkSidebar(browser)
    const page = await browser.newPage({viewport:{width:900,height:580}})
    const errors = []
    page.on("pageerror", e=>{errors.push(e.message);console.error(e.message)})
    const video=process.env.DSH_BRIDGE_TEST_VIDEO
    await page.route("**/*",r=>{
      const url=new URL(r.request().url())
      if(url.origin!=="http://localhost")return r.abort()
      if(url.pathname==="/")return r.fulfill({contentType:"text/html",body:"<!doctype html>"})
      if(url.pathname==="/sample.mp4")return r.fulfill({contentType:"video/mp4",path:video})
      return r.abort()
    })
    await page.goto("http://localhost/")
    await page.setContent(`<style>body{margin:0;--dsw-specific-menu:#fff}
      #root,main{height:100vh;background:#fff}main{display:grid;grid-template-columns:240px auto}
      [data-composer-card]{margin:35px;padding:20px;color:var(--dsw-alias-label-primary);background:var(--dsw-specific-input-major)}
      aside{background:var(--dsw-specific-sidebar-fill)}
      html body[data-dsh-claude-style]:not([data-we-wallpaper]) main{background:var(--dsh-claude-canvas)!important}
      ${rules.join("\n")}</style>
      <body data-dsh-claude-style data-dsh-claude-palette=claude data-dsh-claude-typeface=claude>
      <div class="dsh-claude-popover-card" hidden></div>
      <div id="root"><main><aside class="mock_sidebarCol" data-pane="sidebar"></aside>
      <section data-pane="conversation"><div data-composer-card>Ask</div></section>
      <div data-rightbar-col hidden></div><div data-shell-overlay hidden></div></main></div></body>`)
    await page.evaluate(()=>{
      window.__ModuleLoader__={load({factory}){window.plugin=factory(name=>name==="react"?{memo:x=>x,Component:class {}}:{} )}}
    })
    const source = readFileSync(any,"utf8")
    assert(source.includes("ctx.theme.setTheme(") && !source.includes("CLAUDE_HOST"))
    await page.addScriptTag({path:bridge})
    await page.evaluate(()=>{
      window.bridge = plugin
      bridge.apply({effect(install){window.unmountBridge=install()}})
    })
    assert.deepEqual(await page.evaluate(()=>[
      document.body.getAttribute("data-dsh-claude-palette"),
      document.body.getAttribute("data-dsh-claude-typeface")
    ]), ["host", "host"])
    await page.addScriptTag({content:source.replace("const sectionInject = (actions) => {","window.getFace = buildFace; const sectionInject = (actions) => {")})
    await page.evaluate(()=>{
      window.cleanup=[]
      window.imageURL="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="580"><path fill="blue" d="M0 0h900v580H0z"/><circle fill="red" cx="300" cy="150" r="110"/></svg>')
      const themes=new Map()
      window.preference="system"
      plugin.apply({
        theme:{
          getTheme:()=>({preference,themes:[...themes.values()]}),
          register(theme){themes.set(theme.id,theme);return ()=>themes.delete(theme.id)},
          setTheme(id){if(!themes.has(id))throw Error("Theme not registered");window.preference=id}
        },
        effect(fn){const end=fn();if(typeof end==="function")cleanup.push(end)},on(){return ()=>{}},
        locale:{bind(){return x=>x},register(){}},slots:{inject(){}},
        connection:{rpc:{async call(channel,method){return {ok:true,value:method.endsWith("read")?{config:{color:[220,0,.9],backgroundType:"image",opacities:{bg:.62,sidebar:.55,input:.58,card:.62},blurs:{bg:20,sidebar:14,input:14,card:8}},wallpaperUrl:imageURL}:!method.endsWith("setVideo")}}}}
      })
      window.read=()=>{
        const css=(s,p)=>getComputedStyle(document.querySelector(s),p)
        return [css("section").backgroundColor,css("aside").backgroundColor,css("[data-composer-card]").backgroundColor,
          css("[data-composer-card]").color,document.querySelector("section .dab-part-underlay")?css("section .dab-part-underlay").backdropFilter:"none",
          css("[data-composer-card]","::before").backdropFilter,css("body","::after").content,css("#root").backgroundColor,
          css("body").colorScheme,css(".dsh-claude-popover-card").backdropFilter,css("main").backgroundColor,preference]
      }
    })
    await page.waitForTimeout(450)
    const check=async(label,expected)=>{
      await page.waitForTimeout(200)
      const values=await page.evaluate(()=>read())
      console.log(label,values[0],values[8])
      for(const [i,value] of Object.entries(expected))assert.equal(values[i],value,label+" "+i)
    }
    const pixel=async(x,y)=>{
      const png = await page.screenshot()
      return page.evaluate(async ([url,x,y])=>{
        const img=new Image()
        img.src=url
        await img.decode()
        const ctx=document.createElement("canvas").getContext("2d")
        ctx.drawImage(img,-x,-y)
        return Array.from(ctx.getImageData(0,0,1,1).data)
      },["data:image/png;base64,"+png.toString("base64"),x,y])
    }
    const red=await pixel(310,150),blue=await pixel(680,150),edge=await pixel(402,150)
    console.log("Wallpaper and frosted edge",red,blue,edge)
    assert(red[0]>red[2]+50 && blue[2]>blue[0]+50 && edge[0]<red[0]-10 && edge[2]>red[2]+10)
    await check("auto light",{0:"rgba(237, 237, 237, 0.62)",3:"rgb(0, 0, 0)",4:"blur(20px)",5:"blur(14px)",6:"none",7:"rgba(0, 0, 0, 0)",8:"light",9:"blur(8px)",10:"rgba(0, 0, 0, 0)",11:"custom-color"})
    await page.evaluate(()=>{window.face=getFace();face.setSchemeOverride("dark")})
    await check("forced dark",{3:"rgb(255, 255, 255)",8:"dark"})
    await page.evaluate(()=>face.setColor(120,.8,.5))
    await check("green",{3:"rgb(255, 255, 255)",8:"dark"})
    const green=await page.evaluate(()=>read()[0])
    await page.evaluate(()=>face.setColor(212,.8,.5))
    await check("blue",{3:"rgb(255, 255, 255)",8:"dark"})
    const blueTint=await page.evaluate(()=>read()[0])
    assert.notEqual(green,blueTint)
    await page.evaluate(()=>face.setSchemeOverride("light"))
    await check("forced light",{3:"rgb(0, 0, 0)",8:"light"})
    await page.evaluate(()=>face.setSchemeOverride("auto"))
    await check("auto dark",{0:blueTint,3:"rgb(255, 255, 255)",8:"dark"})
    await page.evaluate(()=>{face.setOps({bg:.25,sidebar:.4,input:.8,card:.5});face.setBlurs({bg:0,input:5,sidebar:8,card:0})})
    await check("sliders",{0:blueTint.replace("0.62","0.25"),4:"none",5:"blur(5px)",9:"none"})
    const searchSettings = await page.evaluate(() => {
      const theme = getComputedStyle(document.body)
      return ["--dsh-any-op-input","--dsh-any-input-blur","--dsh-any-op-sidebar","--dsh-any-blur-sidebar-band"]
        .map(key => theme.getPropertyValue(key).trim())
    })
    console.log("Search button and results panel", searchSettings)
    assert.match(searchSettings[0], /,\s*0?\.8\)$/)
    assert.equal(searchSettings[1], "blur(5px)")
    assert.match(searchSettings[2], /,\s*0?\.4\)$/)
    assert.equal(searchSettings[3], "blur(8px)")
    assert.deepEqual(await pixel(310,150),await pixel(402,150))
    await page.evaluate(()=>face.setWpFromServer(null))
    assert(await page.evaluate(()=>!document.body.hasAttribute("data-we-wallpaper")&&!document.querySelector("[data-dsh-any-background-wallpaper]")))
    await page.evaluate(()=>face.setWpFromServer(imageURL))
    await check("restored",{0:blueTint.replace("0.62","0.25")})
    // HARNESS renders native messages without data-bt-layout. Place one across
    // the red/blue edge to check the backdrop itself as well as computed styles.
    await page.addStyleTag({content:`
      [data-message-bubble]{background:var(--dsw-specific-bubble);border-radius:16px;
        position:fixed;left:270px;top:120px;width:260px;height:60px}
    `})
    await page.evaluate(()=>{
      document.querySelector("section").insertAdjacentHTML("beforeend",`
        <div class="native_userRow">
          <div class="native_userStack"><div data-message-bubble class="native_bubble">Sent</div></div>
          <span role="tooltip" class="tip_bubble">Copy</span>
        </div>`)
      window.nativeRead=()=>{
        const user=getComputedStyle(document.querySelector("[data-message-bubble]"))
        return [user.backgroundColor,user.backdropFilter,user.opacity,
          getComputedStyle(document.querySelector(".tip_bubble")).backdropFilter]
      }
      face.setOps({bg:.25,sidebar:.4,input:.35,card:.6})
      face.setBlurs({bg:0,input:0,sidebar:8,card:7})
    })
    await page.waitForTimeout(250)
    const sharp=await pixel(402,150)
    await page.evaluate(()=>face.setBlurs({bg:0,input:16,sidebar:8,card:7}))
    await page.waitForTimeout(250)
    const glass=await pixel(402,150)
    console.log("HARNESS user bubble edge",sharp,glass)
    assert(glass[0]<sharp[0]-15 && glass[2]>sharp[2]+15)
    assert.deepEqual(await page.evaluate(()=>nativeRead()),[
      await page.evaluate(()=>read()[2]),"blur(16px)","1","none"])
    await page.evaluate(()=>face.setWpFromServer(null))
    assert.equal(await page.evaluate(()=>nativeRead()[1]),"none")
    await page.evaluate(()=>face.setWpFromServer(imageURL))
    // Load the shipped DS Bot styles after the bridge so the cascade is tested in reverse order.
    const ds = readFileSync(path.join(desktop,"ds-bot/client.js"),"utf8")
    const dsRules = ds.split(/\r?\n/).filter(s=>/^(?:\.bt-(?:bubble|ububble|ubody|q)\{|\[data-bt-composer\]\{|\[class\*="_userRow"\] \[class\*="_bubble"\],|body\[data-bt-layout=flat\] \.bt-bubble\{)/.test(s))
    assert(dsRules.length>=7)
    const waitCSS=claude.match(/body\[data-dsh-claude-style\]\[data-dsh-claude-chat-follow\][^{}"']*\[data-dsh-claude-wait-tail\](?::after)?\{[^{}]*\}/g)
    assert(waitCSS.length>=2)
    await page.addStyleTag({content:dsRules.concat(waitCSS).join("\n").replace(/\$\{[^}]+\}/g,"0s")})
    await page.evaluate(()=>{
      document.body.dataset.btLayout="bubble"
      document.body.dataset.dshClaudeChatFollow=""
      document.body.style.cssText+=";--bt-bubble:#eee;--bt-user:#070707;--bt-user-ink:white;--bt-glass-bg:white;--bt-card:white;"
      document.querySelector("section").insertAdjacentHTML("beforeend",`
        <div data-bt-flow data-conversation-scroll>
          <div data-chat-following-tail><div data-chat-running data-dsh-claude-wait-tail>Waiting</div></div>
          <div class="bt-bubble">Answer</div><div class="bt-ububble">Sent</div><div class="bt-ubody">More</div>
          <div class="bt-uhost"><div class="a_userRow"><div class="x_bubble">Sent</div></div></div>
          <div class="bt-q-inline"><div class="bt-q bt-model-choice">Model</div></div>
          <div data-composer-card data-bt-composer><div contenteditable data-bt-composer-input>Ask</div></div>
        </div>`)
      window.botRead=()=>{
        const css=(s,p)=>getComputedStyle(document.querySelector(s),p)
        const wait="[data-dsh-claude-wait-tail]"
        return {
          bg:[".bt-bubble",".bt-q"].map(sel=>css(sel).backgroundColor),
          sent:[".bt-ububble",".bt-ubody",".x_bubble","[data-message-bubble]"].map(sel=>
            [css(sel).backgroundColor,css(sel).backdropFilter]),
          image:css(".x_bubble").backgroundImage, ink:css(".x_bubble").color,
          composer:css("[data-bt-composer]").backgroundColor,
          blur:css(".bt-bubble").backdropFilter,
          wait:[css(wait).backgroundColor,css(wait,"::after").backgroundColor]
        }
      }
      face.setOps({bg:.25,sidebar:.4,input:.35,card:.45})
      face.setBlurs({input:5,card:7,bg:0,sidebar:8})
    })
    await page.waitForTimeout(350)
    const bot=await page.evaluate(()=>botRead())
    console.log("DS Bot",bot)
    assert(bot.bg.every(v=>v.endsWith(", 0.45)")))
    assert(bot.composer.endsWith(", 0.35)"))
    for(const sent of bot.sent)assert.deepEqual(sent,[bot.composer,"blur(5px)"])
    assert.equal(bot.blur,"blur(7px)")
    assert.equal(bot.image,"none")
    assert.equal(bot.ink,"rgb(255, 255, 255)")
    assert(bot.wait.every(v=>v==="rgba(0, 0, 0, 0)"))
    await page.evaluate(()=>{document.body.dataset.btLayout="flat";face.setOps({bg:.25,sidebar:.4,input:.7,card:.6})})
    await page.waitForTimeout(350)
    const flat=await page.evaluate(()=>botRead())
    assert.equal(flat.bg[0],"rgba(0, 0, 0, 0)")
    assert(flat.bg[1].endsWith(", 0.6)")&&flat.composer.endsWith(", 0.7)"))
    for(const sent of flat.sent)assert.deepEqual(sent,[flat.composer,"blur(5px)"])
    await page.evaluate(()=>{document.body.dataset.btLayout="bubble";face.setWpFromServer(null)})
    assert.equal(await page.evaluate(()=>botRead().bg[0]),"rgb(238, 238, 238)")
    await page.evaluate(()=>face.setWpFromServer(imageURL))
    if (video && require("node:fs").existsSync(video)) {
      await page.evaluate(()=>face.setVideo("/sample.mp4","video/mp4"))
      await page.waitForFunction(()=>document.querySelector("[data-dsh-any-background-wallpaper] video")?.readyState>=2,null,{timeout:4000})
      await page.evaluate(()=>face.setSchemeOverride("light"))
      await check("video light",{3:"rgb(0, 0, 0)",8:"light",10:"rgba(0, 0, 0, 0)"})
      assert.equal(await page.evaluate(()=>botRead().ink),"rgb(0, 0, 0)")
      await page.evaluate(()=>face.setSchemeOverride("dark"))
      await check("video dark",{3:"rgb(255, 255, 255)",8:"dark"})
      assert(await page.evaluate(()=>{const v=document.querySelector("video");return v.loop&&v.muted&&!v.paused}))
    }
    await page.evaluate(()=>unmountBridge())
    assert.deepEqual(await page.evaluate(()=>[
      document.body.getAttribute("data-dsh-claude-palette"),
      document.body.getAttribute("data-dsh-claude-typeface")
    ]), ["claude", "claude"])
    const off=await page.evaluate(()=>botRead())
    assert.equal(off.bg[0],"rgb(238, 238, 238)")
    assert(off.image.includes("linear-gradient"))
    assert(!off.wait[0].endsWith(", 0)"))
    await page.evaluate(()=>cleanup.reverse().forEach(end=>end()))
    assert(await page.evaluate(()=>!document.querySelector(".dab-part-underlay,[data-dsh-any-background-wallpaper]")))
    assert.deepEqual(errors,[])
  } finally {await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
