// Twilio WhatsApp Integration
// Set these environment variables:
//   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
//   TWILIO_WHATSAPP_FROM (e.g. whatsapp:+14155238886)
//   ALERT_WHATSAPP_TO (e.g. whatsapp:+1234567890)

let twilioClient = null;

try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    const twilio = require('twilio');
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    console.log('Twilio WhatsApp integration enabled');
  } else {
    console.log('Twilio credentials not set — WhatsApp alerts disabled');
  }
} catch (err) {
  console.log('Twilio not available:', err.message);
}

async function sendWhatsAppAlert(title, message) {
  if (!twilioClient) {
    throw new Error('Twilio not configured');
  }

  const from = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
  const to = process.env.ALERT_WHATSAPP_TO;

  if (!to) {
    throw new Error('ALERT_WHATSAPP_TO not configured');
  }

  const result = await twilioClient.messages.create({
    body: `🛡️ FocusGuard Alert\n\n*${title}*\n${message}\n\n— Sent from FocusGuard AI`,
    from,
    to,
  });

  console.log(`WhatsApp alert sent: ${result.sid}`);
  return result;
}

module.exports = { sendWhatsAppAlert };
