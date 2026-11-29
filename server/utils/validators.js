export const validateShippingAddress = (address) => {
  if (!address || typeof address !== 'object') {
    return 'Shipping address is required.';
  }
  const fullName = String(address.fullName || '').trim();
  const phone = String(address.phone || '').replace(/\s+/g, '');
  const email = String(address.email || '').trim();
  const street = String(address.street || '').trim();
  const city = String(address.city || '').trim();
  const state = String(address.state || '').trim();
  const pinCode = String(address.pinCode || '').trim();

  if (fullName.length < 2) return 'Please enter the recipient full name.';
  if (!/^(\+91)?[6-9]\d{9}$/.test(phone) && !/^\d{10,12}$/.test(phone)) {
    return 'Please enter a valid 10-digit phone number.';
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) return 'Please enter a valid contact email.';
  if (street.length < 5) return 'Please enter a complete house/street address.';
  if (city.length < 2) return 'Please enter a valid city.';
  if (state.length < 2) return 'Please enter a valid state.';
  if (!/^\d{6}$/.test(pinCode)) return 'Please enter a valid 6-digit Indian PIN code.';
  return null;
};

export const slugify = (text) => {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};
