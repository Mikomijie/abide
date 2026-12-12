/* Dates use the reader's own locale settings. */
const dateFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
export const formatDate = (iso: string) => dateFormat.format(new Date(iso))

export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName
