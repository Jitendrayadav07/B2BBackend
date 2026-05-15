const { fn, col, literal, Op } = require("sequelize");
const Campaign = require("../models/Campaign");
const Contact = require("../models/Contact");

function deterministicRand(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
}

async function overview(userId) {
  const campaigns = await Campaign.findAll({ where: { owner_id: userId } });
  const active = campaigns.filter((c) => c.status === "active" || c.status === "scheduled").length;
  const sent = campaigns.filter((c) => c.status === "sent");
  const emailsSent = sent.reduce((acc, c) => acc + (c.recipients_count || 0), 0);
  const avg = (k) =>
    sent.length ? sent.reduce((a, c) => a + (c[k] || 0), 0) / sent.length : 0;
  const contactsTotal = await Contact.count({ where: { owner_id: userId } });

  return {
    totalCampaigns: campaigns.length,
    activeCampaigns: active,
    emailsSent,
    openRate: +avg("open_rate").toFixed(1),
    clickRate: +avg("click_rate").toFixed(1),
    bounceRate: +avg("bounce_rate").toFixed(1),
    contactsTotal,
  };
}

function performanceSeries(userId, days = 7) {
  const rand = deterministicRand(userId + "-perf-" + days);
  const today = new Date();
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const series = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const sent = Math.round(8000 + rand() * 12000);
    const opens = Math.round(sent * (0.32 + rand() * 0.18));
    const clicks = Math.round(opens * (0.12 + rand() * 0.1));
    series.push({
      date: labels[d.getDay()],
      iso: d.toISOString().slice(0, 10),
      sent,
      opens,
      clicks,
    });
  }
  return series;
}

function deviceBreakdown(userId) {
  const rand = deterministicRand(userId + "-device");
  const desktop = Math.round(40 + rand() * 20);
  const mobile = Math.round(35 + rand() * 20);
  const tablet = 100 - desktop - mobile;
  return [
    { name: "Desktop", value: desktop },
    { name: "Mobile", value: mobile },
    { name: "Tablet", value: Math.max(0, tablet) },
  ];
}

function geoBreakdown(userId) {
  const rand = deterministicRand(userId + "-geo");
  const base = [
    { country: "United States" },
    { country: "United Kingdom" },
    { country: "Germany" },
    { country: "France" },
    { country: "India" },
    { country: "Australia" },
  ];
  return base
    .map((g) => ({ ...g, opens: Math.round(2000 + rand() * 18000) }))
    .sort((a, b) => b.opens - a.opens);
}

// 7-day x 24-hour engagement heatmap (opens)
function engagementHeatmap(userId) {
  const rand = deterministicRand(userId + "-heatmap");
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const grid = days.map((day) => ({
    day,
    hours: Array.from({ length: 24 }, (_, hour) => {
      // model a workday peak shape
      const workday = hour >= 8 && hour <= 18 ? 1 : 0.25;
      const weekend = day === "Sat" || day === "Sun" ? 0.55 : 1;
      const value = Math.round(workday * weekend * (60 + rand() * 220));
      return { hour, value };
    }),
  }));
  return grid;
}

async function recentCampaignPerformance(userId) {
  return Campaign.findAll({
    where: { owner_id: userId, status: { [Op.in]: ["sent", "active"] } },
    order: [["sent_at", "DESC"]],
    limit: 5,
    attributes: ["id", "name", "subject", "recipients_count", "open_rate", "click_rate", "sent_at"],
  });
}

module.exports = {
  overview,
  performanceSeries,
  deviceBreakdown,
  geoBreakdown,
  engagementHeatmap,
  recentCampaignPerformance,
};
