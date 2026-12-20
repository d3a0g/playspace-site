import test from 'node:test'
import assert from 'node:assert/strict'
import { tsImport } from 'tsx/esm/api'

const { classify, endpoint } = await tsImport('../src/analytics.ts', import.meta.url)
const tag = (source, campaign = 'enter_your_space', medium = 'social') =>
  '?utm_source=' + source + '&utm_medium=' + medium + '&utm_campaign=' + campaign + '&utm_content=DO_NOT_LOG'

test('PlaySpace Growth links and source groups only yield the contracted dimensions', () => {
  const sources = ['youtube', 'tiktok', 'telegram', 'vk', 'reddit', 'discord', 'github', 'search', 'blogger', 'direct', 'unknown']
  for (const source of sources) {
    assert.deepEqual(classify(tag(source.toUpperCase()), 'youtube.com'), { source, campaign: 'enter_your_space' })
  }
  for (const query of [tag('youtube', 'winter', 'short_video'), tag('youtube_shorts', 'winter'), tag('shorts', 'winter')]) {
    assert.deepEqual(classify(query, ''), { source: 'shorts', campaign: 'winter' })
  }
  assert.deepEqual(classify(tag('telegram', 'site_launch'), ''), { source: 'telegram', campaign: 'launch' })
  assert.deepEqual(classify(tag('tiktok', 'release', 'short_video'), ''), { source: 'tiktok', campaign: 'release' })
  assert.deepEqual(classify('', ''), { source: 'direct', campaign: 'organic' })
})

test('No URL, unrecognised value or duplicated tag becomes a dimension', () => {
  for (const query of [
    '?utm_source=__proto__&utm_campaign=constructor',
    '?utm_source=https://example.com/&utm_campaign=user@example.org',
    '?utm_source=telegram&utm_source=vk&utm_campaign=launch&utm_campaign=release',
    '?utm_source=&utm_campaign=',
    '?utm_source=user%00&utm_campaign=..%2F',
  ]) {
    assert.deepEqual(classify(query, 'github.com'), { source: 'unknown', campaign: 'unknown' })
  }
  assert.deepEqual(classify('?utm_term=EmailSecret&token=TokenSecret', 'example.com'), { source: 'unknown', campaign: 'organic' })
})

test('Only known referring hosts are recognised and explicit tags win', () => {
  for (const host of ['www.google.com', 'yandex.ru', 'www.bing.com', 'duckduckgo.com'])
    assert.equal(classify('', host).source, 'search')
  for (const host of ['notyoutube.com', 'www.github.com.example.org', 'vk.ru.test'])
    assert.equal(classify('', host).source, 'unknown')
  assert.equal(classify('', 'm.youtube.com').source, 'youtube')
  assert.equal(classify('', 'web.telegram.org').source, 'telegram')
  assert.equal(classify(tag('vk'), 'github.com').source, 'vk')
})

test('Collection is off by default, origin-only and plaintext is loopback-only', () => {
  const site = 'd3a0g.github.io'
  const valid = 'https://stats.example.org'
  for (const origin of [undefined, '', 'not-a-server', '/path', 'data:text/plain,x', 'https://a:b@host',
    'http://127.0.0.1:8000', 'http://host', valid + '?leak', valid + '#leak', valid + '/user', valid + '/..'])
    assert.equal(endpoint(origin, site), null)
  for (const origin of [valid, valid + '/']) assert.equal(endpoint(origin, site), valid + '/api/v1/web')
  assert.equal(endpoint('http://127.0.0.1:8000', 'localhost'), 'http://127.0.0.1:8000/api/v1/web')
  assert.equal(endpoint('http://host', '127.0.0.1'), null)
})

test('A bare public IPv4 and explicit HTTPS 443 use the same canonical collector', () => {
  const site = 'd3a0g.github.io'
  const ip = 'https://203.0.113.42'
  for (const variant of [ip, ip + '/', ip + ':443', ip + ':443/'])
    assert.equal(endpoint(variant, site), ip + '/api/v1/web')
  for (const invalid of ['http://203.0.113.42:443', 'https://name@203.0.113.42:443',
    'https://203.0.113.042:443', ip + ':443/..', ip + ':443?token', ip + ':443#leak', ip + ':443/user'])
    assert.equal(endpoint(invalid, site), null)
})
