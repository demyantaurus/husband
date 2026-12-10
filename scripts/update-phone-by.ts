import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      phone: '+375 (29) 000-00-00',
      phoneHref: '+375290000000',
      email: 'info@masterna-chas.by',
    },
  })
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  console.log('phone=', settings.phone, 'href=', settings.phoneHref, 'email=', settings.email)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
