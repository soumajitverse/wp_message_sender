export const DEFAULT_BIODATA = `Biodata

Name: [Sister's Name]
Date of Birth: [DOB]
Height: [Height]
Education: [Education / Degree]
Profession: [Profession / Company]
Location: [City, State]

Family Details:
Father: [Father's Name & Profession]
Mother: [Mother's Name & Profession]
Siblings: [Sibling Details]

Contact Details:
Phone: [Contact Phone]
Email: [Contact Email]`;

export const STORAGE_KEYS = {
  BIODATA: 'biodata_sender_text',
  DRIVE_URL: 'biodata_sender_drive_url',
  COUNTRY_CODE: 'biodata_sender_country_code',
};

export const DEFAULT_COUNTRY_CODE = import.meta.env.VITE_DEFAULT_COUNTRY_CODE || '91';
export const DEFAULT_DRIVE_URL = import.meta.env.VITE_GOOGLE_DRIVE_IMAGE_URL || '';
