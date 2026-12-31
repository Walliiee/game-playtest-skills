/**
 * Sample a small, explicit set of DOM controls in a disposable test page.
 * Supply static CSS selectors and public aliases. No text, values or IDs
 * from the page are included in the result. The page remains untouched.
 */
export async function inspectControls(page, selectors) {
  if (!selectors || typeof selectors !== 'object' || Array.isArray(selectors)) {
    throw new TypeError('Expected an object mapping aliases to CSS selectors')
  }
  const entries = Object.entries(selectors)
  if (!entries.length || entries.some(([name, selector]) =>
    !/^[a-z][a-z0-9_-]*$/i.test(name) || name === 'body' || name === 'other' ||
    typeof selector !== 'string' || !selector.trim())) {
    throw new TypeError('Supply nonempty selectors with simple aliases. Reserve body and other for focus.')
  }

  return page.evaluate(items => {
    const active = document.activeElement
    const controls = []
    for (const [name, selector] of items) {
      let nodes
      try {
        nodes = document.querySelectorAll(selector)
      } catch {
        throw new SyntaxError(`Invalid CSS selector for ${name}`)
      }
      if (nodes.length !== 1) {
        controls.push({ name, matches: nodes.length })
        continue
      }

      const node = nodes[0]
      const rect = node.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const hasBox = rect.width > 0 && rect.height > 0
      const inFrame = hasBox && cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight
      // An invisible element can still intercept input. Hit-test it too.
      const hit = inFrame && document.elementFromPoint(cx, cy)
      const style = getComputedStyle(node)
      const pressed = node.getAttribute('aria-pressed')
      controls.push({
        name, matches: 1, focused: node === active, hasBox, inFrame,
        centerReceivesPointer: Boolean(hit && node.contains(hit)),
        hiddenByStyle: style.visibility !== 'visible' || style.display === 'none' || Number(style.opacity) === 0,
        disabled: node.matches(':disabled') || Boolean(node.closest('[aria-disabled="true" i], [inert]')),
        pressed: pressed === 'true' ? true : pressed === 'false' ? false : null,
        width: Math.round(rect.width), height: Math.round(rect.height)
      })
    }
    return {
      focus: controls.find(control => control.focused)?.name ?? (active === document.body ? 'body' : 'other'),
      controls
    }
  }, entries)
}
