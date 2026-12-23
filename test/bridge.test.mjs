import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import * as host from '../index.js'

test('DSH registers one removable client style without plugin dependencies', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const manifest = JSON.parse(read('package.json'))
  assert.equal(host.name, manifest.name)
  const patch = read('cordis.patch.yml')
  assert(patch.includes('name: ' + host.name))
  assert(patch.includes('id: ui-skin-claude-style'))
  assert(patch.includes('palette: host'))
  assert(patch.includes('typeface: host'))
  const styles = new Set()
  let client
  runInNewContext(read('client.js'), {
    window: { __ModuleLoader__: { load(bundle) {
      assert.equal(bundle.id, host.name)
      client = bundle.factory()
    } } },
    document: {
      createElement(tag) {
        assert.equal(tag, 'style')
        return { dataset: {}, remove() { styles.delete(this) } }
      },
      head: { appendChild(node) { styles.add(node) } }
    }
  })
  assert.equal(client.name, host.name)
  assert.equal(client.inject.length, 0)
  let dispose
  for (let cycle = 0; cycle < 2; cycle++) {
    client.apply({ effect(install) { dispose = install() } })
    assert.equal(styles.size, 1)
    const [sheet] = styles
    assert.equal(sheet.dataset.plugin, manifest.name)
    assert(sheet.textContent.includes('data-dsh-any-background-wallpaper'))
    dispose()
    assert.equal(styles.size, 0)
  }
})

test('Bridge syncs Claude Style palette and typeface to host and restores on dispose', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const makeEl = (initial = {}) => {
    const attrs = new Map(Object.entries(initial))
    return {
      attrs,
      onMutate: null,
      hasAttribute(k) { return attrs.has(k) },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null },
      setAttribute(k, v) {
        attrs.set(k, String(v))
        if (this.onMutate) this.onMutate()
      },
      removeAttribute(k) {
        attrs.delete(k)
        if (this.onMutate) this.onMutate()
      }
    }
  }

  const body = makeEl({
    'data-dsh-claude-style': '',
    'data-dsh-claude-palette': 'claude',
    'data-dsh-claude-typeface': 'claude'
  })
  const root = makeEl({
    'data-dsh-claude-style': '',
    'data-dsh-claude-palette': 'claude'
  })

  class MockObserver {
    constructor(cb) { this.cb = cb }
    observe(target) { target.onMutate = this.cb }
    disconnect() { body.onMutate = null }
  }

  let client
  runInNewContext(read('client.js'), {
    MutationObserver: MockObserver,
    window: { __ModuleLoader__: { load(bundle) { client = bundle.factory() } } },
    document: {
      body,
      documentElement: root,
      createElement() { return { dataset: {}, remove() {} } },
      head: { appendChild() {} }
    }
  })

  let dispose
  client.apply({ effect(install) { dispose = install() } })
  assert.equal(body.getAttribute('data-dsh-claude-palette'), 'host')
  assert.equal(root.getAttribute('data-dsh-claude-palette'), 'host')
  assert.equal(body.getAttribute('data-dsh-claude-typeface'), 'host')

  // Simulate Claude Style re-applying config or loading after the bridge
  body.setAttribute('data-dsh-claude-palette', 'claude')
  body.setAttribute('data-dsh-claude-typeface', 'system')
  assert.equal(body.getAttribute('data-dsh-claude-palette'), 'host')
  assert.equal(body.getAttribute('data-dsh-claude-typeface'), 'system')

  dispose()
  assert.equal(body.getAttribute('data-dsh-claude-palette'), 'claude')
  assert.equal(root.getAttribute('data-dsh-claude-palette'), 'claude')
  assert.equal(body.getAttribute('data-dsh-claude-typeface'), 'system')
})
