/**
 * Anti-Adblock Cleaner 2.0 - Synthetic DOM Simulator
 * Menyediakan persekitaran ujian DOM bebas kebergantungan (zero-dependency)
 * untuk menjalankan ujian unit dan integrasi penuh dalam Node.js.
 */

class MockNode {
  constructor(nodeType, nodeName) {
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    this.childNodes = [];
    this.parentElement = null;
    this.parentNode = null;
  }

  appendChild(child) {
    child.parentElement = this;
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  removeChild(child) {
    const idx = this.childNodes.indexOf(child);
    if (idx !== -1) {
      this.childNodes.splice(idx, 1);
      child.parentElement = null;
      child.parentNode = null;
      return child;
    }
    return null;
  }
}

class MockElement extends MockNode {
  constructor(tagName) {
    super(1, tagName.toUpperCase());
    this.tagName = tagName.toUpperCase();
    this.attributes = new Map();
    this.style = new Proxy({
      _props: new Map(),
      setProperty(prop, val, priority) {
        this._props.set(prop, { val, priority });
        this[prop] = String(val);
      },
      removeProperty(prop) {
        this._props.delete(prop);
        delete this[prop];
      },
      getPropertyValue(prop) {
        const item = this._props.get(prop);
        return item ? item.val : '';
      }
    }, {
      get(target, prop) {
        if (prop in target) {
          return target[prop];
        }
        if (typeof prop === 'string' && !prop.startsWith('_')) {
          return '';
        }
        return undefined;
      }
    });
    this.id = '';
    this.className = '';
    this._textContent = '';
    this.innerHTML = '';

    const self = this;
    this.classList = {
      contains(cls) {
        const classes = (self.className || '').trim().split(/\s+/).filter(Boolean);
        return classes.includes(cls);
      },
      add(...classes) {
        const current = (self.className || '').trim().split(/\s+/).filter(Boolean);
        for (const cls of classes) {
          if (!current.includes(cls)) current.push(cls);
        }
        self.className = current.join(' ');
      },
      remove(...classes) {
        const current = (self.className || '').trim().split(/\s+/).filter(Boolean);
        const filtered = current.filter(c => !classes.includes(c));
        self.className = filtered.join(' ');
      }
    };
  }

  get children() {
    return this.childNodes.filter(n => n.nodeType === 1);
  }

  get textContent() {
    if (this._textContent) return this._textContent;
    return this.childNodes.map(c => c.textContent || '').join(' ');
  }

  set textContent(val) {
    this._textContent = val;
    this.childNodes = [];
  }

  setAttribute(name, val) {
    this.attributes.set(name, String(val));
    if (name === 'id') this.id = String(val);
    if (name === 'class') this.className = String(val);
  }

  getAttribute(name) {
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  removeAttribute(name) {
    this.attributes.delete(name);
    if (name === 'id') this.id = '';
    if (name === 'class') this.className = '';
  }

  matches(selector) {
    if (!selector) return false;
    selector = selector.trim();

    // Pisahkan pemilih senarai koma
    if (selector.includes(',')) {
      return selector.split(',').some(s => this.matches(s.trim()));
    }

    // Atribut padanan [attr*="val"] atau [attr="val"] atau [attr]
    if (selector.includes('[')) {
      const attrMatch = selector.match(/\[([a-zA-Z0-9_-]+)([\*]?=)?"?([^"\]]*)"?\]/);
      if (attrMatch) {
        const attrName = attrMatch[1];
        const op = attrMatch[2];
        const attrVal = attrMatch[3];
        const actualVal = this.getAttribute(attrName);
        if (actualVal === null) return false;
        if (op === '*=') {
          if (!actualVal.includes(attrVal)) return false;
        } else if (op === '=') {
          if (actualVal !== attrVal) return false;
        }
        selector = selector.replace(attrMatch[0], '').trim();
        if (!selector) return true;
      }
    }

    // 1. Tag match
    if (selector.toUpperCase() === this.tagName) return true;

    // 2. ID match (#id)
    if (selector.startsWith('#')) {
      return this.id === selector.slice(1);
    }

    // 3. Class match (.class)
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      const classes = (this.className || '').split(/\s+/);
      return classes.includes(cls);
    }

    return false;
  }

  querySelector(selector) {
    function findFirst(node) {
      for (const child of node.childNodes) {
        if (child.nodeType === 1) {
          if (child.matches(selector)) {
            return child;
          }
          if (child.childNodes.length > 0) {
            const found = findFirst(child);
            if (found) return found;
          }
        }
      }
      return null;
    }
    return findFirst(this);
  }

  querySelectorAll(selector) {
    const matched = [];
    function traverse(node) {
      for (const child of node.childNodes) {
        if (child.nodeType === 1) {
          if (child.matches(selector)) {
            matched.push(child);
          }
          traverse(child);
        }
      }
    }
    traverse(this);
    return matched;
  }

  closest(selector) {
    let curr = this;
    while (curr) {
      if (curr.nodeType === 1 && curr.matches(selector)) {
        return curr;
      }
      curr = curr.parentElement;
    }
    return null;
  }
}

class MockMutationObserver {
  constructor(callback) {
    this.callback = callback;
    this.target = null;
    this.options = null;
    MockMutationObserver.instances.push(this);
  }

  observe(target, options) {
    this.target = target;
    this.options = options;
  }

  disconnect() {
    this.target = null;
    this.options = null;
    const idx = MockMutationObserver.instances.indexOf(this);
    if (idx !== -1) {
      MockMutationObserver.instances.splice(idx, 1);
    }
  }

  // Helper ujian untuk mencetuskan mutasi
  trigger(mutations) {
    if (this.target) {
      this.callback(mutations, this);
    }
  }
}
MockMutationObserver.instances = [];

function createSyntheticEnvironment() {
  const documentElement = new MockElement('html');
  const body = new MockElement('body');
  documentElement.appendChild(body);

  const document = {
    readyState: 'complete',
    documentElement,
    body,
    createElement(tag) {
      return new MockElement(tag);
    },
    querySelector(sel) {
      return documentElement.querySelector(sel);
    },
    querySelectorAll(sel) {
      return documentElement.querySelectorAll(sel);
    },
    getElementById(id) {
      return documentElement.querySelector('#' + id);
    },
    addEventListener() {},
    removeEventListener() {}
  };

  const window = {
    location: {
      href: 'https://kurakura21.net/digoyang-jilbab-langsing-kacamata/'
    },
    document,
    getComputedStyle(element) {
      return {
        position: element.style.position || 'static',
        zIndex: element.style.zIndex || 'auto',
        overflow: element.style.overflow || 'visible',
        overflowY: element.style.overflowY || 'visible',
        pointerEvents: element.style.pointerEvents || 'auto',
        display: element.style.display || 'block'
      };
    },
    requestAnimationFrame(cb) {
      return setTimeout(cb, 0);
    },
    cancelAnimationFrame(id) {
      clearTimeout(id);
    }
  };

  const chrome = {
    runtime: {
      onMessage: { addListener() {} },
      sendMessage(msg, cb) { if (cb) cb({ success: true }); }
    },
    storage: {
      local: {
        get(keys, cb) { cb({ enabled: true, diagnosticMode: false }); },
        set(obj, cb) { if (cb) cb(); }
      }
    }
  };

  return { document, window, chrome, MockMutationObserver, MockElement };
}

module.exports = {
  MockNode,
  MockElement,
  MockMutationObserver,
  createSyntheticEnvironment
};
