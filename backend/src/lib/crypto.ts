import { scrypt, randomBytes, timingSafeEqual, createHash, randomInt } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>
const PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

/** scrypt hash, format: scrypt$<salt b64>$<hash b64>. Used for passwords and PINs. */
export async function hashSecret(secret: string): Promise<string> {
  const salt = randomBytes(16)
  const hash = await scryptAsync(secret, salt, 32, PARAMS)
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`
}
export async function verifySecret(secret: string, stored: string | null | undefined): Promise<boolean> {
  if (!stored) return false
  const [algo, saltB64, hashB64] = stored.split('$')
  if (algo !== 'scrypt' || !saltB64 || !hashB64) return false
  const expected = Buffer.from(hashB64, 'base64')
  const actual = await scryptAsync(secret, Buffer.from(saltB64, 'base64'), expected.length, PARAMS)
  return timingSafeEqual(expected, actual)
}
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')
export const randomToken = (bytes = 32) => randomBytes(bytes).toString('base64url')
export const otpCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0')
