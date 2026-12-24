/** Path of a file from public/, wherever the site is hosted. */
export const asset = (path: string) => import.meta.env.BASE_URL + path
