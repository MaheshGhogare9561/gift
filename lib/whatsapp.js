/*
 * Sends a WhatsApp message to the owner via the free CallMeBot API.
 * Needs CALLMEBOT_KEY (one-time registration). OWNER_WHATSAPP defaults to
 * the number baked in below; override it with an environment variable.
 */
async function notifyWhatsApp(text) {
  const phone = process.env.OWNER_WHATSAPP || '919561920061';
  const key   = process.env.CALLMEBOT_KEY  || '';
  if (!key) {
    console.log('[WhatsApp not configured] would send:\n' + text);
    return;
  }
  const url = 'https://api.callmebot.com/whatsapp.php'
            + '?phone='  + encodeURIComponent(phone)
            + '&text='   + encodeURIComponent(text)
            + '&apikey=' + encodeURIComponent(key);
  try {
    const r = await fetch(url);
    console.log('WhatsApp alert sent, status ' + r.status);
  } catch (e) {
    console.error('WhatsApp send failed:', e.message);
  }
}

module.exports = { notifyWhatsApp };
