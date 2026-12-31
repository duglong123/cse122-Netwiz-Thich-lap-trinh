const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => entities[c]);

function childrenOf(content) {
  return [content]
    .flat(Infinity)
    .filter((c) => c != null && typeof c !== 'boolean')
    .map((c) => (c instanceof Node ? c : document.createTextNode(String(c))));
}

// Tags and attribute names come from templates. Dynamic text goes into children.
function build(el, attrs, children) {
  for (const [name, value] of Object.entries(attrs)) {
    if (value == null) continue;
    if (/^on/i.test(name)) {
      if (typeof value === 'function') el.addEventListener(name.slice(2).toLowerCase(), value);
    } else if (name === 'dataset') Object.assign(el.dataset, value);
    else if (name === 'style') {
      for (const [property, v] of Object.entries(value)) el.style.setProperty(property, v);
    } else if (name.startsWith('--')) el.style.setProperty(name, value);
    else if (typeof value === 'boolean' && !name.startsWith('aria-')) el.toggleAttribute(name, value);
    else if (
      /^(href|src|action|formaction|xlink:href)$/i.test(name) &&
      /^javascript:/i.test(String(value).replace(/\s/g, ''))
    )
      continue;
    else if (name.toLowerCase() !== 'srcdoc')
      el.setAttribute(name === 'className' ? 'class' : name, value);
  }
  el.append(...childrenOf(children));
  return el;
}

export const h = (tag, attrs = {}, children = []) => build(document.createElement(tag), attrs, children);
export const svgEl = (tag, attrs = {}, children = []) =>
  build(document.createElementNS('http://www.w3.org/2000/svg', tag), attrs, children);
export const clearAndMount = (container, content) => container.replaceChildren(...childrenOf(content));
