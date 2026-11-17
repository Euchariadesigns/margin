/**
 * Notebook page photos, web version.
 *
 * A website has no private folder to keep files in, and on the web the
 * camera gives the photo as text (a "data:image/jpeg;base64,..." string).
 * So on the web the photo itself is saved in the database, where the
 * phone version saves the photo's name. It still stays on the phone:
 * the database lives in the browser's own storage, nothing is uploaded.
 *
 * Same functions as photos.ts, so the rest of the app doesn't change.
 */

/** Returns what to store in the database: the photo itself. */
export function keepPhoto(tempUri: string): string {
  return tempUri;
}

/** The stored value is already something an image can show. */
export function photoUri(stored: string): string {
  return stored;
}

/** Nothing to do: the photo goes away with its note in the database. */
export function deletePhoto(_stored: string): void {}

/** Nothing to do: an unused photo is just forgotten. */
export function discardTempPhoto(_tempUri: string): void {}

/** Nothing to do (see deletePhoto). */
export function deleteAllPhotos(): void {}
