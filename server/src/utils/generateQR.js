import QRCode from 'qrcode';

// Generates QR code dataURL for a string (token)
export async function generateQRCodeString(input) {
  try {
    const qrDataUrl = await QRCode.toDataURL(input);
    return qrDataUrl; // Use in web frontend <img src={qrDataUrl} />
  } catch (err) {
    throw new Error('QR code generation failed: ' + err.message);
  }
}

// Generates QR code buffer (useful for sending as image file)
export async function generateQRCodeBuffer(input) {
  try {
    const buffer = await QRCode.toBuffer(input);
    return buffer;
  } catch (err) {
    throw new Error('QR code buffer failed: ' + err.message);
  }
}
