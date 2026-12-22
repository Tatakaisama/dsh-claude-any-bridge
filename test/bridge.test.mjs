import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import * as host from '../index.js'

test('DSH registers one removable client style without plugin dependencies', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const manifest = JSON.parse(read('package.json'))
  assert.equal(host.name, manifest.name)
  assert(read('cordis.patch.yml').includes('name: ' + host.name))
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
