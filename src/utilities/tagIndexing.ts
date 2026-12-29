export const MIN_INDEXABLE_TAG_POSTS = 3

export const isTagIndexable = (postCount: number) => postCount >= MIN_INDEXABLE_TAG_POSTS
