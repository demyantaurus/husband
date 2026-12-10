import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Пользователь',
    plural: 'Пользователи',
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role', 'updatedAt'],
    group: 'Система',
    description: 'Доступ в админку. Роль «Мастер» — исполнители заказов.',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Имя',
      admin: {
        description: 'Отображается в заявках и статистике по мастерам. Если пусто — берётся email.',
      },
    },
    {
      name: 'role',
      type: 'select',
      label: 'Роль',
      defaultValue: 'admin',
      required: true,
      options: [
        { label: 'Админ', value: 'admin' },
        { label: 'Редактор', value: 'editor' },
        { label: 'Мастер', value: 'master' },
      ],
      access: {
        update: ({ req: { user } }) =>
          Boolean(user && (user as { role?: string }).role === 'admin'),
      },
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
