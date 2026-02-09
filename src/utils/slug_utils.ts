/**
 * Slug utility functions for generating URL-friendly slugs
 */

/**
 * Generate a URL-friendly slug from a string
 * @param text - The text to convert to slug
 * @returns URL-friendly slug
 */
export function generate_slug(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w\-]+/g, "") // Remove all non-word chars except -
    .replace(/\-\-+/g, "-") // Replace multiple - with single -
    .replace(/^-+/, "") // Trim - from start of text
    .replace(/-+$/, ""); // Trim - from end of text
}

/**
 * Generate a unique slug by appending a number if slug already exists
 * @param base_slug - The base slug to make unique
 * @param existing_slugs - Array of existing slugs
 * @returns Unique slug
 */
export function generate_unique_slug(
  base_slug: string,
  existing_slugs: string[],
): string {
  let slug = base_slug;
  let counter = 1;

  while (existing_slugs.includes(slug)) {
    slug = `${base_slug}-${counter}`;
    counter++;
  }

  return slug;
}

/**
 * Validate if a string is a valid slug format
 * @param slug - The slug to validate
 * @returns True if valid slug format
 */
export function is_valid_slug(slug: string): boolean {
  const slug_pattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slug_pattern.test(slug);
}
