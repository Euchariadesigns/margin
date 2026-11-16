/**
 * Notebook page photos, stored privately inside Margin.
 * They never go to the phone's Photos app and never leave the phone.
 *
 * Important: we save only the photo's NAME in the database (like
 * 'pages/1731234567890.jpg'), not its full location. On iPhone the app's
 * folder location can change after an app update, so the full location is
 * rebuilt every time a photo is shown (see photoUri below).
 */
import { Directory, File, Paths } from 'expo-file-system';

const PAGES_FOLDER = 'pages';

/**
 * Moves a just-taken photo (a temporary file) into Margin's permanent
 * pages folder. Returns the name to store in the database.
 */
export function keepPhoto(tempUri: string): string {
  const folder = new Directory(Paths.document, PAGES_FOLDER);
  if (!folder.exists) folder.create({ intermediates: true });

  // The time plus a few random letters, so two photos never share a name.
  const name = `${PAGES_FOLDER}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  new File(tempUri).move(new File(Paths.document, name));
  return name;
}

/** The full location of a stored photo, for showing it on screen. */
export function photoUri(storedName: string): string {
  return new File(Paths.document, storedName).uri;
}

/** Deletes one stored photo, if it exists. Never throws. */
export function deletePhoto(storedName: string): void {
  try {
    const file = new File(Paths.document, storedName);
    if (file.exists) file.delete();
  } catch {
    // Already gone: fine.
  }
}

/** Deletes a temporary photo that wasn't kept (after "Retake"). Never throws. */
export function discardTempPhoto(tempUri: string): void {
  try {
    const file = new File(tempUri);
    if (file.exists) file.delete();
  } catch {
    // Already gone: fine.
  }
}

/** TESTING ONLY: deletes every stored page photo. */
export function deleteAllPhotos(): void {
  try {
    const folder = new Directory(Paths.document, PAGES_FOLDER);
    if (folder.exists) folder.delete();
  } catch {
    // Nothing to delete.
  }
}
