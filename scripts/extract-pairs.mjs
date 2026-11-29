import ts from "typescript"
import { readFileSync, readdirSync, statSync, writeFileSync } from "fs"
import { join } from "path"

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (["node_modules", "out", ".git", "public", "messages", "scripts"].includes(name)) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, acc)
    else if (/\.(tsx|ts)$/.test(name)) acc.push(p)
  }
  return acc
}

function norm(text) {
  const value = text.replace(/\s+/g, " ").trim()
  return value || null
}

function partsFrom(node, sf, acc = []) {
  if (!node) return acc
  if (ts.isJsxAttribute(node) || ts.isJsxAttributes(node)) return acc
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    const value = norm(node.text)
    if (value) acc.push(value)
    return acc
  }
  if (ts.isJsxText(node)) {
    const value = norm(node.text)
    if (value) acc.push(value)
    return acc
  }
  if (ts.isJsxExpression(node)) {
    if (node.expression) partsFrom(node.expression, sf, acc)
    return acc
  }
  // forEachChild stops when the callback returns a truthy value.
  node.forEachChild((child) => {
    partsFrom(child, sf, acc)
  })
  return acc
}

const pairs = new Map()
const dynamic = []

function add(zh, en, file) {
  if (!zh || !en) return
  const id = `${zh}\u0001${en}`
  if (!pairs.has(id)) pairs.set(id, { zh, en, file })
}

function addNodes(zhNode, enNode, sf, file) {
  const zhLiteral = zhNode && (ts.isStringLiteral(zhNode) || ts.isNoSubstitutionTemplateLiteral(zhNode))
  const enLiteral = enNode && (ts.isStringLiteral(enNode) || ts.isNoSubstitutionTemplateLiteral(enNode))
  if (zhLiteral && enLiteral) {
    add(zhNode.text, enNode.text, file)
    return
  }
  if ((zhNode && ts.isTemplateExpression(zhNode)) || (enNode && ts.isTemplateExpression(enNode))) {
    dynamic.push({ file, text: `${zhNode?.getText(sf) ?? ""} || ${enNode?.getText(sf) ?? ""}` })
    return
  }
  const zhParts = zhNode ? partsFrom(zhNode, sf) : []
  const enParts = enNode ? partsFrom(enNode, sf) : []
  if (!zhParts.length && !enParts.length) return
  if (zhParts.length === enParts.length) {
    zhParts.forEach((zh, i) => add(zh, enParts[i], file))
    return
  }
  add(zhParts.join("\n"), enParts.join("\n"), file)
}

for (const file of walk(".")) {
  const src = readFileSync(file, "utf8")
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(sf) === "t" && node.arguments.length >= 2) {
      addNodes(node.arguments[0], node.arguments[1], sf, file)
    }
    if (ts.isCallExpression(node) && node.expression.getText(sf) === "tr" && node.arguments.length >= 3) {
      addNodes(node.arguments[1], node.arguments[2], sf, file)
    }
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ["L", "H", "Footnote"].includes(node.tagName.getText(sf))) {
      let zh
      let en
      for (const attr of node.attributes.properties) {
        if (!ts.isJsxAttribute(attr) || !attr.initializer) continue
        const name = attr.name.getText(sf)
        const init = ts.isJsxExpression(attr.initializer) ? attr.initializer.expression : attr.initializer
        if (name === "zh") zh = init
        if (name === "en") en = init
      }
      if (zh || en) addNodes(zh, en, sf, file)
    }
    if (ts.isVariableDeclaration(node) && node.initializer && ts.isObjectLiteralExpression(node.initializer) && node.name && ["PAGE_LABELS", "SECTION_TAGS"].includes(node.name.getText(sf))) {
      for (const prop of node.initializer.properties) {
        if (!ts.isPropertyAssignment(prop) || !prop.name || !ts.isStringLiteral(prop.initializer)) continue
        const en = ts.isIdentifier(prop.name) ? prop.name.text : ts.isStringLiteral(prop.name) ? prop.name.text : null
        if (en) add(prop.initializer.text, en, file)
      }
    }
    if (ts.isArrayLiteralExpression(node) && node.elements.length >= 2) {
      const take = (left, right) => {
        if (ts.isStringLiteral(left) && ts.isStringLiteral(right) && /[\u4e00-\u9fff]/.test(left.text)) add(left.text, right.text, file)
      }
      take(node.elements[0], node.elements[1])
      if (node.elements.length >= 3) take(node.elements[1], node.elements[2])
      if (node.elements.length >= 4) take(node.elements[2], node.elements[3])
    }
    if (ts.isObjectLiteralExpression(node)) {
      const fields = new Map()
      for (const prop of node.properties) {
        if (!ts.isPropertyAssignment(prop)) continue
        const name = prop.name && (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)) ? prop.name.text : null
        if (name && (ts.isStringLiteral(prop.initializer) || ts.isNoSubstitutionTemplateLiteral(prop.initializer))) fields.set(name, prop.initializer.text)
      }
      for (const [zhKey, enKey] of [["zh", "en"], ["dzh", "den"], ["czh", "cen"]]) {
        const zh = fields.get(zhKey)
        const en = fields.get(enKey)
        if (zh && en) add(zh, en, file)
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
}

function pairKey(zh, en) {
  const s = `${zh}\u0001${en}`
  let h = 0xcbf29ce484222325n
  const prime = 0x100000001b3n
  for (let i = 0; i < s.length; i++) {
    h ^= BigInt(s.charCodeAt(i))
    h = (h * prime) & 0xffffffffffffffffn
  }
  return h.toString(16)
}

const list = [...pairs.values()].map((item) => ({ id: pairKey(item.zh, item.en), ...item }))
const seen = new Map()
for (const item of list) {
  if (seen.has(item.id)) {
    console.error("HASH COLLISION", item, seen.get(item.id))
    process.exit(1)
  }
  seen.set(item.id, item)
}
writeFileSync("messages/pairs.json", JSON.stringify(list.map(({ id, zh, en }) => ({ id, zh, en })), null, 2))
console.log("pairs", list.length)
console.log("dynamic", dynamic.length)
for (const item of dynamic) console.log(item.file, item.text.slice(0, 160))
