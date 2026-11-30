/**
 * Checks if the provided Google Drive URL is a folder link rather than an individual file
 */
export function isDriveFolder(input) {
  if (!input) return false;
  return /\/folders\/[a-zA-Z0-9_-]+/.test(input.trim());
}

/**
 * Extracts Google Drive File ID from URL or ID string
 */
export function extractDriveFileId(input) {
  if (!input) return null;
  const trimmed = input.trim();

  // If it's a folder, do not treat as an image file ID
  if (isDriveFolder(trimmed)) {
    return null;
  }

  // Pattern matches individual file:
  // - https://drive.google.com/file/d/FILE_ID/...
  // - https://drive.google.com/open?id=FILE_ID
  // - https://drive.google.com/uc?id=FILE_ID
  // - https://lh3.googleusercontent.com/d/FILE_ID
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /[?&]id=([a-zA-Z0-9_-]+)/,
    /\/d\/([a-zA-Z0-9_-]+)/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  // If input itself is a raw ID (alphanumeric, dashes, underscores, length >= 20)
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Parses raw input (multiple lines, comma-separated) into array of image URLs/IDs
 */
export function parseMultipleDriveInputs(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean);

  return raw
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Returns optimized preview and download URLs for a single Google Drive image
 */
export function getDriveImageUrls(input) {
  const isFolder = isDriveFolder(input);
  const fileId = extractDriveFileId(input);

  if (!fileId) {
    return {
      fileId: null,
      isFolder,
      previewUrl: (!isFolder && input) ? input : null,
      fallbackPreviewUrl: null,
      altPreviewUrl: null,
      downloadUrl: (!isFolder && input) ? input : null,
      viewUrl: input || null,
    };
  }

  return {
    fileId,
    isFolder: false,
    previewUrl: `https://lh3.googleusercontent.com/d/${fileId}`,
    fallbackPreviewUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`,
    altPreviewUrl: `https://drive.google.com/uc?export=view&id=${fileId}`,
    downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
    viewUrl: `https://drive.google.com/file/d/${fileId}/view?usp=sharing`,
  };
}

/**
 * Generates official WhatsApp click-to-chat link
 * Format: https://wa.me/COUNTRYCODEPHONENUMBER?text=ENCODED_MESSAGE
 */
export function generateWhatsAppUrl(fullNumber, message) {
  const cleanNumber = fullNumber.replace(/[^\d]/g, '');
  const encodedText = encodeURIComponent(message || '');
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
}

/**
 * Downloads a single image to device
 */
export async function downloadImage(url, filename = 'sister-biodata-photo.jpg') {
  try {
    const response = await fetch(url, { mode: 'cors' });
    if (response.ok) {
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
      return { success: true };
    }
  } catch {
    // CORS or network fallback
  }

  // Fallback: Open download in new tab
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return { success: true, fallback: true };
}

/**
 * Fetches a single image from Drive candidate URLs as a File object
 */
async function fetchSingleDriveFile(input, index = 1) {
  const driveInfo = getDriveImageUrls(input);
  const candidates = [
    driveInfo.previewUrl,
    driveInfo.fallbackPreviewUrl,
    driveInfo.altPreviewUrl,
  ].filter(Boolean);

  for (const url of candidates) {
    try {
      const response = await fetch(url, { mode: 'cors' });
      if (response.ok) {
        const blob = await response.blob();
        if (blob && blob.size > 0) {
          const mimeType = blob.type && blob.type.startsWith('image/')
            ? blob.type
            : 'image/jpeg';
          const ext = mimeType === 'image/png' ? 'png' : 'jpg';
          return new File([blob], `biodata-photo-${index}.${ext}`, { type: mimeType });
        }
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

/**
 * Fetches multiple images in parallel and returns array of valid File objects
 */
export async function fetchMultipleDriveFiles(inputs) {
  const list = parseMultipleDriveInputs(inputs);
  if (list.length === 0) return [];

  const promises = list.map((item, idx) => fetchSingleDriveFile(item, idx + 1));
  const results = await Promise.allSettled(promises);

  return results
    .filter((r) => r.status === 'fulfilled' && r.value !== null)
    .map((r) => r.value);
}

/**
 * Triggers Web Share API to share MULTIPLE photo files along with the biodata text.
 * When WhatsApp is selected from Android share tray, ALL photos and text are attached together!
 */
export async function shareMultipleImagesAndBiodata({ title, text, driveInputs }) {
  if (!navigator.share) {
    return { supported: false, error: 'Web Share API not supported on this browser' };
  }

  // Fetch all images concurrently
  const files = await fetchMultipleDriveFiles(driveInputs);

  try {
    // 1. Share multiple files + text if supported
    if (files.length > 0 && navigator.canShare && navigator.canShare({ files })) {
      await navigator.share({
        title: title || "Sister's Matrimonial Biodata",
        text,
        files,
      });
      return { supported: true, shared: true, attachedCount: files.length };
    }

    // 2. Fallback: try sharing first file only if multiple files not supported
    if (files.length > 0 && navigator.canShare && navigator.canShare({ files: [files[0]] })) {
      await navigator.share({
        title: title || "Sister's Matrimonial Biodata",
        text,
        files: [files[0]],
      });
      return { supported: true, shared: true, attachedCount: 1 };
    }

    // 3. Fallback: Share text only
    await navigator.share({
      title: title || "Sister's Matrimonial Biodata",
      text,
    });
    return { supported: true, shared: true, attachedCount: 0 };
  } catch (err) {
    if (err.name === 'AbortError') {
      return { supported: true, cancelled: true };
    }
    return { supported: true, error: err.message };
  }
}
