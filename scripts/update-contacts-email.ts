import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const PLACEHOLDER_EMAIL = 'info@masterna-chas.by'

async function main() {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({ slug: 'site-settings' })

  if (settings.email) {
    console.log('email already set:', settings.email)
    return
  }

  await payload.updateGlobal({
    slug: 'site-settings',
    data: { email: PLACEHOLDER_EMAIL },
  })

  const updated = await payload.findGlobal({ slug: 'site-settings' })
  console.log('email set to', updated.email)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })