export function getErrorMessage(e: unknown): string {
  if (typeof e === 'object' && e !== null && 'data' in e) {
    const data = e.data
    if (typeof data === 'object' && data !== null && 'statusMessage' in data && typeof data.statusMessage === 'string') {
      return data.statusMessage
    }
  }
  return 'Не удалось связаться с сервером'
}
