/*
 * POST /api/checkin/:visitId
 * A close one's page sends a location check-in here. The first check-in for a
 * visit triggers a WhatsApp alert; later ones just update the stored location.
 */
const { getCheckin, saveCheckin } = require('../../lib/store');
const { notifyWhatsApp } = require('../../lib/whatsapp');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method not allowed' });
  }

  const visitId = String(req.query.visitId || '').slice(0, 40);
  if (!visitId) return res.status(400).json({ error: 'missing visit id' });

  const body = req.body || {};
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const accuracy = Number(body.accuracy) || null;
  const name = (body.name ? String(body.name) : '').slice(0, 60).trim();

  if (!isFinite(lat) || !isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return res.status(400).json({ error: 'invalid coordinates' });
  }

  const point = { lat: lat, lng: lng, accuracy: accuracy, at: Date.now() };
  let rec = await getCheckin(visitId);
  const firstTime = !rec;

  if (firstTime) {
    rec = {
      visitId: visitId, name: name || 'Someone', createdAt: Date.now(),
      location: point, history: [point]
    };
  } else {
    if (name) rec.name = name;
    rec.location = point;
    rec.history = (rec.history || []).concat([point]).slice(-50);
  }
  await saveCheckin(visitId, rec);

  if (firstTime) {
    const proto = req.headers['x-forwarded-proto'] || 'https';
    const host  = req.headers.host || 'your-app.vercel.app';
    const token = process.env.DASHBOARD_TOKEN || 'changeme';
    await notifyWhatsApp(
      'SafeLink check-in\n' +
      rec.name + ' shared their location.\n' +
      'Google Maps: https://maps.google.com/?q=' + lat + ',' + lng + '\n' +
      (accuracy ? 'Accuracy: ~' + Math.round(accuracy) + ' m\n' : '') +
      'Dashboard: ' + proto + '://' + host + '/dashboard?token=' + token
    );
  }

  res.status(200).json({ ok: true });
};
