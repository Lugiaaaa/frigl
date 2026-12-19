import fs from 'node:fs';
import path from 'node:path';

/**
 * Safely wraps arbitrary Luau source code inside an XML CDATA section,
 * splitting any literal "]]>" sequence so the resulting .rbxmx is always valid XML.
 */
export function wrapCdata(source: string): string {
  return `<![CDATA[${source.replace(/\]\]>/g, ']]]]><![CDATA[>')}]]>`;
}

export function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface PluginNode {
  className: 'Script' | 'ModuleScript' | 'Folder';
  name: string;
  source?: string;
  children: PluginNode[];
}

function buildTreeFromDisk(pluginSrcDir: string): PluginNode {
  const initPath = path.join(pluginSrcDir, 'init.server.luau');
  const rootSource = fs.existsSync(initPath) ? fs.readFileSync(initPath, 'utf8') : '';

  const readDirChildren = (dir: string): PluginNode[] => {
    const nodes: PluginNode[] = [];
    const entries = fs
      .readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        nodes.push({
          className: 'Folder',
          name: entry.name,
          children: readDirChildren(fullPath),
        });
      } else if (entry.isFile() && entry.name.endsWith('.luau') && entry.name !== 'init.server.luau') {
        const modName = entry.name.replace(/\.luau$/, '');
        nodes.push({
          className: 'ModuleScript',
          name: modName,
          source: fs.readFileSync(fullPath, 'utf8'),
          children: [],
        });
      }
    }
    return nodes;
  };

  return {
    className: 'Script',
    name: 'FRIGL',
    source: rootSource,
    children: readDirChildren(pluginSrcDir),
  };
}

function serializeNode(node: PluginNode, refCounter: { id: number }, indent: string): string {
  const ref = `RBX${String(refCounter.id++).padStart(6, '0')}`;
  const lines: string[] = [
    `${indent}<Item class="${node.className}" referent="${ref}">`,
    `${indent}  <Properties>`,
    `${indent}    <string name="Name">${escapeXmlAttr(node.name)}</string>`,
  ];

  if (node.className === 'Script') {
    lines.push(`${indent}    <bool name="Disabled">false</bool>`);
  }

  if (node.className === 'Script' || node.className === 'ModuleScript') {
    lines.push(
      `${indent}    <ProtectedString name="Source">${wrapCdata(node.source ?? '')}</ProtectedString>`,
    );
  }

  lines.push(`${indent}  </Properties>`);

  for (const child of node.children) {
    lines.push(serializeNode(child, refCounter, indent + '  '));
  }

  lines.push(`${indent}</Item>`);
  return lines.join('\n');
}

/**
 * Generates a real, ready-to-install Roblox Studio plugin file (`FRIGL.rbxmx`)
 * directly from `/roblox-plugin/src`. No .zip archive or Rojo build step required.
 */
export function buildFriglRbxmx(pluginSrcDir: string): string {
  const root = buildTreeFromDisk(pluginSrcDir);
  const counter = { id: 1 };
  const body = serializeNode(root, counter, '  ');

  return [
    '<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">',
    '  <External>null</External>',
    '  <External>nil</External>',
    body,
    '</roblox>',
    '',
  ].join('\n');
}
