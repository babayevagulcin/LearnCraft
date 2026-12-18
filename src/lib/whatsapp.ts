const contactNumber = "994508966988";

export function getWhatsAppHref(message: string) {
  const phone = process.env.WHATSAPP_CONTACT_NUMBER;
  const number = phone?.trim().replace(/^\+/, "");
  const destination = number && /^[1-9]\d{6,14}$/.test(number) ? number : contactNumber;

  return `https://wa.me/${destination}?text=${encodeURIComponent(message)}`;
}
