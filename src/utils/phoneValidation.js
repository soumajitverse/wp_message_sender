/**
 * Cleans phone number by removing spaces, dashes, parentheses, plus signs.
 */
export function cleanPhoneNumber(phone) {
  if (!phone) return '';
  return phone.replace(/[^\d]/g, '');
}

/**
 * Validates and formats recipient phone number with country code.
 * E.164 standard: 7 to 15 digits.
 */
export function processRecipientNumber(rawNumber, defaultCountryCode = '91') {
  const cleaned = cleanPhoneNumber(rawNumber);
  const cleanDefaultCC = cleanPhoneNumber(defaultCountryCode);

  if (!cleaned) {
    return {
      isValid: false,
      formattedNumber: '',
      fullNumber: '',
      error: 'Please enter a phone number',
    };
  }

  let finalNumber = cleaned;

  // If number starts with 0 (domestic trunk prefix), strip it
  if (finalNumber.startsWith('0')) {
    finalNumber = finalNumber.replace(/^0+/, '');
  }

  // If 10 digits entered (common for Indian numbers without CC), prepend country code
  if (finalNumber.length === 10 && cleanDefaultCC) {
    finalNumber = cleanDefaultCC + finalNumber;
  }

  // Check valid international length (7 to 15 digits per ITU E.164)
  if (finalNumber.length < 8 || finalNumber.length > 15) {
    return {
      isValid: false,
      formattedNumber: finalNumber,
      fullNumber: finalNumber,
      error: 'Enter a valid phone number (8-15 digits)',
    };
  }

  return {
    isValid: true,
    formattedNumber: `+${finalNumber}`,
    fullNumber: finalNumber,
    error: null,
  };
}
