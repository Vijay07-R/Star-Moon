/** Everything about the shop itself. Replace these sample details with the client's. */
export const STORE = {
  name: 'Navrin',
  area: 'Pondy Bazaar, T. Nagar',
  address: 'Pondy Bazaar, T. Nagar, Chennai 600017',
  map: 'https://www.google.com/maps/search/?api=1&query=Pondy+Bazaar+T+Nagar+Chennai',
  /** Digits only, with country code. Left empty, WhatsApp asks the visitor to choose a contact. */
  whatsapp: '',
  /** Shown on the Contact page once they are filled in. */
  phone: '',
  email: '',
  /** Sunday first: opening and closing hour, 24-hour clock. */
  hours: [[10, 22], [10, 21], [10, 21], [10, 21], [10, 21], [10, 22], [10, 22]] as [number, number][],
}
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const clock = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`
export const hoursText = (d: number) => `${clock(STORE.hours[d][0])} to ${clock(STORE.hours[d][1])}`

/** Shop status in Chennai time, wherever the visitor is. */
export function status(now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 3600e3), day = ist.getUTCDay(), h = ist.getUTCHours() + ist.getUTCMinutes() / 60
  const [open, close] = STORE.hours[day]
  if (h >= open && h < close) return { day, open: true, text: `Open now, until ${clock(close)}` }
  if (h < open) return { day, open: false, text: `Opens today at ${clock(open)}` }
  return { day, open: false, text: `Opens tomorrow at ${clock(STORE.hours[(day + 1) % 7][0])}` }
}
export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`
export const whatsapp = (text: string) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`
