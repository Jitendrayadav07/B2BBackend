// Run with: node scripts/seed-admin.js
// Creates (or resets) an admin user using DATABASE_URL from .env / env_local.
// Also seeds a small amount of demo data so the dashboard isn't empty.

require("dotenv").config();
const path = require("path");
const fs = require("fs");

// Reuse the same env-resolution logic the app does
const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env");
const envLocalPath = path.join(root, ".envl");
if (fs.existsSync(envPath)) require("dotenv").config({ path: envPath });
else if (fs.existsSync(envLocalPath)) require("dotenv").config({ path: envLocalPath });

const bcrypt = require("bcrypt");
const sequelize = require("../config/db");

// Register all models + associations
require("../models/Role");
const User = require("../models/User");
const Campaign = require("../models/Campaign");
const Template = require("../models/Template");
const Contact = require("../models/Contact");

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@lumen.dev";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin@12345";
const ADMIN_FIRST = process.env.ADMIN_FIRST_NAME || "Lumen";
const ADMIN_LAST = process.env.ADMIN_LAST_NAME || "Admin";

async function ensureAdmin() {
  const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const existing = await User.scope("withPassword").findOne({ where: { email: ADMIN_EMAIL } });
  if (existing) {
    await existing.update({
      password: hashed,
      first_name: ADMIN_FIRST,
      last_name: ADMIN_LAST,
      organization_name: existing.organization_name || "Lumen HQ",
      role: "owner",
    });
    console.log(`Updated existing admin: ${ADMIN_EMAIL}`);
    return existing;
  }
  const created = await User.create({
    first_name: ADMIN_FIRST,
    last_name: ADMIN_LAST,
    email: ADMIN_EMAIL,
    password: hashed,
    organization_name: "Lumen HQ",
    job_title: "Head of Growth",
    role: "owner",
  });
  console.log(`Created admin: ${ADMIN_EMAIL}`);
  return created;
}

async function seedDemoData(userId) {
  // Only seed if this user has no campaigns yet — don't duplicate on re-runs.
  const existingCount = await Campaign.count({ where: { owner_id: userId } });
  if (existingCount > 0) {
    console.log("Demo data already exists — skipping seed.");
    return;
  }

  const now = Date.now();
  const daysAgo = (n) => new Date(now - n * 24 * 60 * 60 * 1000);

  const campaigns = [
    { name: "Q4 Product Launch",       subject: "Introducing our most powerful release yet", sender_name: "Marketing", sender_email: "marketing@lumen.dev", status: "sent",      recipients_count: 12480, open_rate: 47.2, click_rate: 8.1, sent_at: daysAgo(4) },
    { name: "Enterprise Webinar Invite", subject: "Join us live: Scaling B2B GTM in 2026",     sender_name: "Events",    sender_email: "events@lumen.dev",    status: "scheduled", recipients_count: 5230,  scheduled_at: daysAgo(-3) },
    { name: "Monthly Newsletter — May",  subject: "What's new this month at Lumen",             sender_name: "Hello",     sender_email: "hello@lumen.dev",     status: "sent",      recipients_count: 18920, open_rate: 38.6, click_rate: 5.4, sent_at: daysAgo(12) },
    { name: "Cold Outreach — Fintech",   subject: "A 15-minute idea for {{company}}",           sender_name: "Sales",     sender_email: "sales@lumen.dev",     status: "active",    recipients_count: 2400,  open_rate: 52.1, click_rate: 11.7, sent_at: daysAgo(6) },
    { name: "Re-engagement Sequence",    subject: "We miss you, {{name}}",                       sender_name: "Growth",    sender_email: "growth@lumen.dev",    status: "draft",     recipients_count: 0 },
    { name: "Pricing Update Notice",     subject: "Important changes to your plan",              sender_name: "Billing",   sender_email: "billing@lumen.dev",   status: "failed",    recipients_count: 8910 },
    { name: "Customer Feedback Survey",  subject: "Got 2 minutes? Help shape our roadmap",       sender_name: "Product",   sender_email: "product@lumen.dev",   status: "sent",      recipients_count: 6720,  open_rate: 41.8, click_rate: 9.3, sent_at: daysAgo(18) },
    { name: "Partner Program Launch",    subject: "Become a Lumen partner",                      sender_name: "Partners",  sender_email: "partners@lumen.dev",  status: "scheduled", recipients_count: 3100,  scheduled_at: daysAgo(-8) },
  ];
  await Campaign.bulkCreate(campaigns.map((c) => ({ ...c, owner_id: userId })));
  console.log(`Inserted ${campaigns.length} demo campaigns.`);

  const templates = [
    { name: "Modern Newsletter",   category: "Newsletter",   thumbnail: "linear-gradient(135deg,#f59e0b,#ef4444)", favorite: true,  blocks: [] },
    { name: "Product Launch Hero", category: "Promotional",  thumbnail: "linear-gradient(135deg,#fb923c,#f43f5e)", favorite: false, blocks: [] },
    { name: "Webinar Invite",      category: "Event",        thumbnail: "linear-gradient(135deg,#f59e0b,#dc2626)", favorite: false, blocks: [] },
    { name: "Welcome Series",      category: "Onboarding",   thumbnail: "linear-gradient(135deg,#fbbf24,#f97316)", favorite: true,  blocks: [] },
    { name: "Re-engagement",       category: "Lifecycle",    thumbnail: "linear-gradient(135deg,#fb7185,#f97316)", favorite: false, blocks: [] },
    { name: "Cold Outreach",       category: "Sales",        thumbnail: "linear-gradient(135deg,#f97316,#b45309)", favorite: false, blocks: [] },
  ];
  await Template.bulkCreate(templates.map((t) => ({ ...t, owner_id: userId })));
  console.log(`Inserted ${templates.length} demo templates.`);

  const FIRST_NAMES = ["Alex", "Priya", "Liam", "Sofia", "Noah", "Maya", "Ethan", "Aria", "Kai", "Zara", "Diego", "Chloe"];
  const COMPANIES = ["Acme Corp", "Stripe", "Linear", "Notion", "Vercel", "Figma"];
  const TAGS = [["VIP", "Enterprise"], ["Trial"], ["Customer", "SMB"], ["Lead"], ["Churned"]];
  const STATUSES = ["subscribed", "subscribed", "subscribed", "unsubscribed", "bounced"];

  const contacts = Array.from({ length: 24 }).map((_, i) => ({
    name: FIRST_NAMES[i % FIRST_NAMES.length] + " " + ["Morgan", "Patel", "Chen", "Rossi"][i % 4],
    email: `contact${i + 1}@${["acme.io", "stripe.com", "linear.app", "notion.so", "vercel.com", "figma.com"][i % 6]}`,
    company: COMPANIES[i % COMPANIES.length],
    tags: TAGS[i % TAGS.length],
    status: STATUSES[i % STATUSES.length],
    owner_id: userId,
  }));
  await Contact.bulkCreate(contacts, { ignoreDuplicates: true });
  console.log(`Inserted ${contacts.length} demo contacts.`);
}

(async () => {
  try {
    await sequelize.authenticate();
    console.log("Connected to database.");
    // Make sure tables exist before we try to insert
    await sequelize.sync({ alter: true });
    console.log("Schema synced.");

    const admin = await ensureAdmin();
    await seedDemoData(admin.id);

    console.log("\n=========================================");
    console.log("Admin login credentials:");
    console.log(`  Email:    ${ADMIN_EMAIL}`);
    console.log(`  Password: ${ADMIN_PASSWORD}`);
    console.log("=========================================\n");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
})();
