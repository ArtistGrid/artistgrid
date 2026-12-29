import { blake3 } from "@noble/hashes/blake3.js";
import { bytesToHex } from "@noble/hashes/utils.js";
export function fastHashSync(input: string): string {
  const digest = blake3(new TextEncoder().encode(input), { dkLen: 8 });
  return bytesToHex(digest);
}
export async function fastHash(input: string): Promise<string> {
  return fastHashSync(input);
}
