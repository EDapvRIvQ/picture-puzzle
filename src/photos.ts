const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;
const HEIC_EXT = /\.(heic|heif)$/i;
const SKIP_DIR = /^(thmbnl|thumbnails?|\.trashes|misc)$/i;
const MAX_PHOTOS = 4000;

export type PhotoFile = {
  id: string;
  name: string;
  file: File;
  lastModified: number;
  inDcim: boolean;
};

export type PhotoScan = {
  photos: PhotoFile[];
  heicCount: number;
  truncated: boolean;
};

export function sortPhotos(photos: PhotoFile[]): PhotoFile[] {
  return [...photos].sort((left, right) => {
    if (left.inDcim !== right.inDcim) return left.inDcim ? -1 : 1;
    return right.lastModified - left.lastModified;
  });
}

export function scanNote(scan: PhotoScan): string | null {
  const parts: string[] = [];
  if (scan.heicCount > 0) {
    parts.push(
      scan.heicCount === 1
        ? "1 photo is HEIC, so it was skipped. JPEG, PNG, and WebP photos work."
        : `${scan.heicCount} photos are HEIC, so they were skipped. JPEG, PNG, and WebP photos work.`,
    );
  }
  if (scan.truncated) {
    parts.push("This card has a lot of photos. Showing the first 4,000.");
  }
  return parts.length > 0 ? parts.join(" ") : null;
}

export function photosFromFileList(files: Iterable<File>): PhotoScan {
  const photos: PhotoFile[] = [];
  let heicCount = 0;
  for (const file of files) {
    const path = file.webkitRelativePath || file.name;
    if (HEIC_EXT.test(path) || HEIC_EXT.test(file.name)) {
      heicCount += 1;
      continue;
    }
    if (!IMAGE_EXT.test(path) && !IMAGE_EXT.test(file.name)) continue;
    photos.push({
      id: `${path}-${file.lastModified}-${file.size}`,
      name: file.name,
      file,
      lastModified: file.lastModified,
      inDcim: path.toLowerCase().includes("dcim/"),
    });
  }
  return { photos: sortPhotos(photos), heicCount, truncated: false };
}

async function walkDirectory(
  directory: FileSystemDirectoryHandle,
  prefix: string,
  photos: PhotoFile[],
  heic: { count: number },
  truncated: { value: boolean },
  depth: number,
): Promise<void> {
  if (depth > 8 || truncated.value) return;
  for await (const [name, handle] of directory.entries()) {
    if (photos.length >= MAX_PHOTOS) {
      truncated.value = true;
      return;
    }
    if (handle.kind === "directory") {
      if (SKIP_DIR.test(name)) continue;
      await walkDirectory(handle as FileSystemDirectoryHandle, `${prefix}${name}/`, photos, heic, truncated, depth + 1);
      continue;
    }
    if (handle.kind !== "file") continue;
    if (HEIC_EXT.test(name)) {
      heic.count += 1;
      continue;
    }
    if (!IMAGE_EXT.test(name)) continue;
    const file = await (handle as FileSystemFileHandle).getFile();
    const path = `${prefix}${name}`;
    photos.push({
      id: path,
      name,
      file,
      lastModified: file.lastModified,
      inDcim: path.toLowerCase().includes("dcim/"),
    });
  }
}

export async function pickCameraFolder(): Promise<PhotoScan | null> {
  if (typeof window.showDirectoryPicker !== "function") return null;
  let directory: FileSystemDirectoryHandle;
  try {
    directory = await window.showDirectoryPicker({ mode: "read" });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return null;
    throw error;
  }
  const photos: PhotoFile[] = [];
  const heic = { count: 0 };
  const truncated = { value: false };
  await walkDirectory(directory, "", photos, heic, truncated, 0);
  return {
    photos: sortPhotos(photos),
    heicCount: heic.count,
    truncated: truncated.value,
  };
}

export function canPickDirectory(): boolean {
  return typeof window.showDirectoryPicker === "function";
}
