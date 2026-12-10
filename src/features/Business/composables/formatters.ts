export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
}

export function formatMonth(month: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
    .format(new Date(`${month}-01T00:00:00Z`))
    .replace('.', '')
}

export function formatDate(value: string, locale: string, time = false) {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    timeZone: 'America/Sao_Paulo',
    ...(time ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(value.length === 10 ? `${value}T12:00:00Z` : value))
}
