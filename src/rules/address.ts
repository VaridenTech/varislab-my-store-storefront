export type AddressFields = {
  address: string
  email: string
  phone: string
}

export type AddressErrors = Partial<Record<keyof AddressFields, string>>

export function normalizePhone(input: string): string {
  return input.replace(/[\s-]/g, '')
}

export function validateAddressFields(fields: AddressFields): AddressErrors {
  const errors: AddressErrors = {}
  const address = fields.address.trim()
  const email = fields.email.trim()
  const phone = normalizePhone(fields.phone)

  if (!address) {
    errors.address = 'Address is required'
  }
  if (!email) {
    errors.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address'
  }
  if (!fields.phone.trim()) {
    errors.phone = 'Phone number is required'
  } else if (phone.startsWith('+66') || !/^\d{9,10}$/.test(phone)) {
    errors.phone = 'Enter a valid phone number'
  }

  return errors
}

export function hasAddressErrors(errors: AddressErrors): boolean {
  return Object.keys(errors).length > 0
}