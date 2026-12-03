// 最小 DOM stub：解析 HTML 为可 querySelector 的树，供测试用。
class Node {
  tag = '';
  attrs = {};
  children = [];
  _text = '';

  get textContent() {
    return this._text + this.children.map(c => c.textContent).join('');
  }

  getAttribute(name) {
    return name in this.attrs ? this.attrs[name] : null;
  }

  querySelector(sel) {
    for (const c of this.children) {
      if (this._match(c, sel)) return c;
      const found = c.querySelector(sel);
      if (found) return found;
    }
    return null;
  }

  querySelectorAll(sel) {
    const out = [];
    for (const c of this.children) {
      if (this._match(c, sel)) out.push(c);
      out.push(...c.querySelectorAll(sel));
    }
    // 模拟真实 NodeList：可迭代/有 length/可索引，但没有数组方法（find/indexOf/map）
    const nl = Object.create(null);
    out.forEach((n, i) => { nl[i] = n; });
    nl.length = out.length;
    nl[Symbol.iterator] = function* () { for (let i = 0; i < this.length; i++) yield this[i]; };
    nl.forEach = (fn) => out.forEach(fn);
    return nl;
  }

  _match(node, sel) {
    // [attr], [attr="val"]，含多属性串联 [lang][dir]
    if (sel.startsWith('[')) {
      const parts = sel.match(/\[[\w-]+(?:="[^"]*")?\]/g);
      if (!parts || parts.join('') !== sel) return false;
      return parts.every(part => {
        const m = part.match(/^\[([\w-]+)(?:="([^"]*)")?\]$/);
        const [, attr, val] = m;
        return val !== undefined ? node.attrs[attr] === val : attr in node.attrs;
      });
    }
    // tag[attr="val"] 组合，如 article[data-testid="tweet"][tabindex="-1"]
    const combo = sel.match(/^([\w-]+)((?:\[[\w-]+(?:="[^"]*")?\])+)$/);
    if (combo) {
      if (node.tag !== combo[1]) return false;
      return sel.match(/\[([\w-]+)(?:="([^"]*)")?\]/g).every(part => this._match(node, part));
    }
    // #id
    if (sel.startsWith('#')) return node.attrs.id === sel.slice(1);
    return node.tag === sel;
  }
}

export function parseHTML(html) {
  const doc = new Node();
  doc.tag = '#document';
  const stack = [doc];
  const re = /<(\/?)(\w+)([^>]*)>/g;
  let last = 0, m;
  while ((m = re.exec(html)) !== null) {
    const [, closing, tag, attrsStr] = m;
    const textBefore = html.slice(last, m.index).trim();
    if (textBefore && stack.length) stack.at(-1)._text += textBefore;
    if (closing) { stack.pop(); }
    else {
      const node = new Node();
      node.tag = tag;
      for (const am of attrsStr.matchAll(/([\w-]+)="([^"]*)"/g)) node.attrs[am[1]] = am[2];
      stack.at(-1).children.push(node);
      // void elements + self-closing: don't push stack
      if (!attrsStr.endsWith('/') && !['br','hr','img','input','meta','link'].includes(tag)) stack.push(node);
    }
    last = m.index + m[0].length;
  }
  return doc;
}
