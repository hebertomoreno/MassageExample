import type { Access, CollectionConfig } from 'payload'
import { isClient } from '../lib/roles'

/** Admins manage everyone; the demo client can only see and edit their own account. */
const selfOrAdmin: Access = ({ req: { user } }) => {
  if (!user) return false
  return isClient(user) ? { id: { equals: user.id } } : true
}
const adminOnly: Access = ({ req: { user } }) => Boolean(user) && !isClient(user)

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    group: 'Admin',
    hidden: ({ user }) => isClient(user),
  },
  auth: true,
  access: {
    read: selfOrAdmin,
    update: selfOrAdmin,
    create: adminOnly,
    delete: adminOnly,
  },
  fields: [
    // Email added by default
  ],
}
