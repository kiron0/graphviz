import { Config } from "@/config"
import {
  createPersistPlugin,
  decodeGraphStateFromShare,
  encodeGraphStateForShare,
  isShareableGraphState,
  loadFromLocalStorage,
  removeFromLocalStorage,
  saveToLocalStorage,
} from "@coreify/graph"

export type { ShareableGraphState } from "@/types"

const SHARE_PARAM = Config.keys.shareParam

export {
  createPersistPlugin,
  decodeGraphStateFromShare,
  encodeGraphStateForShare,
  isShareableGraphState,
  loadFromLocalStorage,
  removeFromLocalStorage,
  saveToLocalStorage,
}

export function buildShareUrl(baseUrl: string, encodedState: string) {
  const url = new URL(baseUrl)
  url.searchParams.set(SHARE_PARAM, encodedState)
  return url.toString()
}

export function getSharedGraphFromUrl(urlValue: string) {
  try {
    const url = new URL(urlValue)
    const raw = url.searchParams.get(SHARE_PARAM)
    if (!raw) return null
    return decodeGraphStateFromShare(raw)
  } catch {
    return null
  }
}
