import 'dotenv/config'

import { getPayload } from 'payload'

import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })
  await payload.updateGlobal({
    slug: 'site-settings',
    data: { telegram: '@masterna_chas_bot' },
  })
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  console.log('telegram:', settings.telegram)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
