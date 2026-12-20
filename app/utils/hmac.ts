import { hmac } from '@noble/hashes/hmac.js'
import { sha3_256 } from '@noble/hashes/sha3.js'
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js'

/**
 * Пересчитывает HMAC-SHA3-256 в браузере — так же, как сервер в round/start:
 * ключ — байты из hex-строки, сообщение — название хода.
 */
export function computeHmac(keyHex: string, message: string): string {
  return bytesToHex(hmac(sha3_256, hexToBytes(keyHex), utf8ToBytes(message)))
}
