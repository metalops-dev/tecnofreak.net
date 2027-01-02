import * as migration_20260824_104855_initial_schema from './20260824_104855_initial_schema'
import * as migration_20260903_072603_add_tags_collection from './20260903_072603_add_tags_collection'
import * as migration_20260914_194500_add_product_category from './20260914_194500_add_product_category'
import * as migration_20260914_194501_cleanup_unused_taxonomy from './20260914_194501_cleanup_unused_taxonomy'
import * as migration_20260914_194502_repair_product_category from './20260914_194502_repair_product_category'
import * as migration_20260914_194503_repair_product_category_column from './20260914_194503_repair_product_category_column'
import * as migration_20261103_090000_add_reset_password_requested_at from './20261103_090000_add_reset_password_requested_at'
import * as migration_20261109_231742_add_category_image from './20261109_231742_add_category_image'

import * as migration_20261207_100000_add_product_description from './20261207_100000_add_product_description'

import * as migration_20261214_100000_add_featured_product_mode from './20261214_100000_add_featured_product_mode'
import * as migration_20261215_100000_add_related_posts_mode from './20261215_100000_add_related_posts_mode'
import * as migration_20270102_120000_add_comments_approved_index from './20270102_120000_add_comments_approved_index'

export const migrations = [
  {
    up: migration_20260824_104855_initial_schema.up,
    down: migration_20260824_104855_initial_schema.down,
    name: '20260824_104855_initial_schema',
  },
  {
    up: migration_20260903_072603_add_tags_collection.up,
    down: migration_20260903_072603_add_tags_collection.down,
    name: '20260903_072603_add_tags_collection',
  },
  {
    up: migration_20260914_194500_add_product_category.up,
    down: migration_20260914_194500_add_product_category.down,
    name: '20260914_194500_add_product_category',
  },
  {
    up: migration_20260914_194501_cleanup_unused_taxonomy.up,
    down: migration_20260914_194501_cleanup_unused_taxonomy.down,
    name: '20260914_194501_cleanup_unused_taxonomy',
  },
  {
    up: migration_20260914_194502_repair_product_category.up,
    down: migration_20260914_194502_repair_product_category.down,
    name: '20260914_194502_repair_product_category',
  },
  {
    up: migration_20260914_194503_repair_product_category_column.up,
    down: migration_20260914_194503_repair_product_category_column.down,
    name: '20260914_194503_repair_product_category_column',
  },
  {
    up: migration_20261103_090000_add_reset_password_requested_at.up,
    down: migration_20261103_090000_add_reset_password_requested_at.down,
    name: '20261103_090000_add_reset_password_requested_at',
  },
  {
    up: migration_20261109_231742_add_category_image.up,
    down: migration_20261109_231742_add_category_image.down,
    name: '20261109_231742_add_category_image',
  },
  {
    up: migration_20261207_100000_add_product_description.up,
    down: migration_20261207_100000_add_product_description.down,
    name: '20261207_100000_add_product_description',
  },
  {
    up: migration_20261214_100000_add_featured_product_mode.up,
    down: migration_20261214_100000_add_featured_product_mode.down,
    name: '20261214_100000_add_featured_product_mode',
  },
  {
    up: migration_20261215_100000_add_related_posts_mode.up,
    down: migration_20261215_100000_add_related_posts_mode.down,
    name: '20261215_100000_add_related_posts_mode',
  },
  {
    up: migration_20270102_120000_add_comments_approved_index.up,
    down: migration_20270102_120000_add_comments_approved_index.down,
    name: '20270102_120000_add_comments_approved_index',
  },
]
