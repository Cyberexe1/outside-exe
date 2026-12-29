export const order = [0, 1, 7, 2, 8, 3, 9, 4, 10, 11, 5, 6]
export const numberOf = (id: number) =>
  String(order.indexOf(id) + 1).padStart(2, '0')
export const read = (key: string) => {
  try {
    return localStorage.getItem('outside' + key) || ''
  } catch {
    return ''
  }
}
export function save(key: string, value = '1') {
  try {
    localStorage.setItem('outside' + key, value)
  } catch {}
}
export const endings = () => ['Alone', 'Together', 'Free'].filter(read).length
export const total = () => order.filter((i) => read('Spark' + i)).length
export const high = () =>
  Math.max(+read('High') || 0, endings() ? 11 : read('Boss') ? 10 : 0)
export function unlock(i: number) {
  save('High', String(Math.max(high(), order.indexOf(i))))
}
export const trophies = () =>
  [
    ['First breach', 'Clear First Light', !!read('Best0')],
    ['Mirror image', 'Solve an echo puzzle', !!read('Best2')],
    ['Untouchable', 'Clear the laser corridor without a hit', !!read('Clean')],
    ['Light keeper', 'Collect all twelve sparks', total() === 12],
    ['Firewall down', 'Defeat the Warden', !!read('Best5') || endings() > 0],
    ['Third signal', 'Discover the hidden ending', !!read('Free')],
    ['Every timeline', 'Find all three endings', endings() === 3],
    [
      'Full circuit',
      'Clear all twelve rooms',
      order.every((i) => read('Best' + i)),
    ],
  ] as const
export function record(i: number, ms: number) {
  const best = +read('Best' + i)
  if (ms > 0 && (!best || ms < best)) save('Best' + i, String(Math.round(ms)))
}
export function library(levels: string[][], go: (id: number) => void) {
  const grid = document.getElementById('grid')!
  const book = document.getElementById('book') as HTMLDialogElement
  grid.replaceChildren()
  for (const i of order) {
    const button = document.createElement('button')
    const best = +read('Best' + i)
    button.disabled = order.indexOf(i) > high()
    button.innerHTML =
      '<small>' +
      numberOf(i) +
      ' ' +
      (read('Spark' + i) ? '✦' : '') +
      '</small> ' +
      levels[i][0] +
      '<em>' +
      (button.disabled
        ? 'Locked'
        : best
          ? (best / 1000).toFixed(2) + ' s'
          : 'Play') +
      '</em>'
    button.onclick = () => {
      book.close()
      go(i)
    }
    grid.append(button)
  }
  const list = trophies()
  document.getElementById('badges')!.innerHTML = list
    .map(
      ([name, desc, on]) =>
        '<div class="' +
        (on ? 'earned' : '') +
        '">' +
        (on ? '✦ ' : '◇ ') +
        name +
        '<em>' +
        desc +
        '</em></div>',
    )
    .join('')
  document.getElementById('counts')!.textContent =
    total() +
    ' / 12 sparks  ·  ' +
    list.filter((b) => b[2]).length +
    ' / 8 awards  ·  ' +
    endings() +
    ' / 3 endings'
  book.showModal()
}
