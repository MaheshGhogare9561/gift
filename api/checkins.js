/*
 * GET /api/checkins?token=...
 * Returns all check-ins for the owner dashboard. Requires DASHBOARD_TOKEN.
 */
const { listCheckins } = require('../lib/store');

module.exports = async (req, res) => {
  const token = process.env.DASHBOARD_TOKEN || 'changeme';
  if (req.query.token !== token) {
    return res.status(403).json({ error: 'forbidden' });
  }
  const list = await listCheckins();
  list.sort(function (a, b) {
    return (b.location ? b.location.at : 0) - (a.location ? a.location.at : 0);
  });
  res.status(200).json({ checkins: list });
};
