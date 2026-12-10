import { getPayload } from 'payload'
import config from '@payload-config'

/** Local Payload API for RSC / server actions. */
export async function getPayloadClient() {
  return getPayload({ config })
}
