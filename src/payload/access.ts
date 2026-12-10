import type { Access } from 'payload'

export const anyone: Access = () => true

export const authenticated: Access = ({ req: { user } }) => Boolean(user)

export const publishedOnly: Access = ({ req: { user } }) => {
  if (user) return true
  return {
    published: {
      equals: true,
    },
  }
}
