import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateCollection } from '../hooks/revalidateCollection'

export const Tags: CollectionConfig = {
  slug: 'tags',
  hooks: {
    afterChange: [revalidateCollection('tags', { paths: ['/etiquetas/[tag]'] })],
    afterDelete: [revalidateCollection('tags', { paths: ['/etiquetas/[tag]'] })],
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    slugField({
      position: undefined,
    }),
  ],
}
