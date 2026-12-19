import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { buildFriglRbxmx, wrapCdata, escapeXmlAttr } from './rbxmxBuilder';

test('wrapCdata splits nested ]]> sequences safely', () => {
  const wrapped = wrapCdata('local x = "a]]>b"');
  assert.equal(wrapped, '<![CDATA[local x = "a]]]]><![CDATA[>b"]]>');
});

test('escapeXmlAttr escapes reserved XML characters', () => {
  assert.equal(escapeXmlAttr('A & B <"C">'), 'A &amp; B &lt;&quot;C&quot;&gt;');
});

test('buildFriglRbxmx emits a valid Roblox XML v4 plugin containing all Luau modules', () => {
  const pluginSrc = path.resolve(process.cwd(), 'roblox-plugin/src');
  const xml = buildFriglRbxmx(pluginSrc);

  assert.match(xml, /^<roblox [^>]+version="4">/);
  assert.match(xml, /<\/roblox>\s*$/);
  assert.match(xml, /<Item class="Script" referent="RBX000001">/);
  assert.match(xml, /<string name="Name">FRIGL<\/string>/);
  assert.match(xml, /<string name="Name">BridgeClient<\/string>/);
  assert.match(xml, /<string name="Name">PermissionManager<\/string>/);
  assert.match(xml, /<string name="Name">ProjectInspector<\/string>/);
  assert.match(xml, /<string name="Name">ScriptTools<\/string>/);
  assert.match(xml, /<string name="Name">InstanceTools<\/string>/);
  assert.match(xml, /<string name="Name">UITools<\/string>/);
  assert.match(xml, /<string name="Name">TestingTools<\/string>/);
  assert.match(xml, /<string name="Name">FileStaging<\/string>/);
  assert.match(xml, /<string name="Name">Router<\/string>/);
  assert.match(xml, /<string name="Name">WidgetUI<\/string>/);

  const openItems = (xml.match(/<Item /g) || []).length;
  const closeItems = (xml.match(/<\/Item>/g) || []).length;
  assert.equal(openItems, closeItems);
  assert.ok(openItems >= 15);
});
