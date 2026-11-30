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
 * Returns optimized preview and download URLs for Google Drive image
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
 * Downloads image directly to device via blob or direct link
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
    // CORS or network fallback: direct anchor download or new tab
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
 * Triggers Web Share API to share the actual photo file along with the biodata text.
 * When WhatsApp is selected from the Android share tray, both the image and text are attached!
 */
export async function shareImageOrBiodata({ title, text, imageUrls }) {
  if (!navigator.share) {
    return { supported: false, error: 'Web Share API not supported on this browser' };
  }

  // Normalize candidate URLs
  const urls = Array.isArray(imageUrls)
    ? imageUrls
    : (imageUrls ? [imageUrls] : []);

  let file = null;

  // Attempt to fetch image blob across candidate URLs
  for (const url of urls) {
    if (!url) continue;
    try {
      const response = await fetch(url, { mode: 'cors' });
      if (response.ok) {
        const blob = await response.blob();
        if (blob.size > 0) {
          const mimeType = blob.type && blob.type.startsWith('image/')
            ? blob.type
            : 'image/jpeg';
          const ext = mimeType === 'image/png' ? 'png' : 'jpg';
          file = new File([blob], `biodata-photo.${ext}`, { type: mimeType });
          break;
        }
      }
    } catch {
      // Continue to next URL candidate
    }
  }

  try {
    // 1. Try sharing File + Text (Supported on Android Chrome/Edge)
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: title || "Sister's Matrimonial Biodata",
        text,
        files: [file],
      });
      return { supported: true, shared: true, attachedFile: true };
    }

    // 2. Fallback: Share Text only
    await navigator.share({
      title: title || "Sister's Matrimonial Biodata",
      text,
    });
    return { supported: true, shared: true, attachedFile: false };
  } catch (err) {
    if (err.name === 'AbortError') {
      return { supported: true, cancelled: true };
    }
    return { supported: true, error: err.message };
  }
}
