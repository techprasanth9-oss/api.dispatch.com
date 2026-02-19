import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { eq } from 'drizzle-orm';
import { connectMongo } from '../src/config/mongoose.js';
import { db, superAdmins } from '../src/config/drizzle.js';
import { connectPostgres } from '../src/config/drizzle.js';
import { Block } from '../src/modules/block/block.model.js';
import { Template } from '../src/modules/template/template.model.js';
import { Category } from '../src/modules/category/category.model.js';
import { User } from '../src/modules/auth/auth.model.js';
import { Workspace } from '../src/modules/workspace/workspace.model.js';
import { WorkspaceMember } from '../src/modules/workspace/member.model.js';
import { Subscription } from '../src/modules/billing/billing.model.js';
import { ActivityLog } from '../src/modules/log/log.model.js';
import { toEjs } from '../src/modules/template/renderer/toEjs.js';
import { extractVariables } from '../src/modules/template/renderer/variables.js';
import { compileTemplate } from '../src/modules/template/renderer/index.js';
import { uniqueSlug } from '../src/utils/slug.js';

// ═══════════════════════════════════════════════════════════════════
// 1. SUPER ADMIN (PostgreSQL)
// ═══════════════════════════════════════════════════════════════════

async function seedSuperAdmin() {
  console.log('\n┌─────────────────────────────────────────────────┐');
  console.log('│  Step 1/8: Seeding Super Admin (PostgreSQL)     │');
  console.log('└─────────────────────────────────────────────────┘');

  const email = 'admin@mailcraft.app';

  const [existing] = await db
    .select({ id: superAdmins.id })
    .from(superAdmins)
    .where(eq(superAdmins.email, email))
    .limit(1);

  if (existing) {
    console.log('  ⏭  Super admin already exists, skipping...');
    return;
  }

  const hashedPassword = await bcrypt.hash('changeme123', 10);
  await db.insert(superAdmins).values({
    name: 'MailCraft Admin',
    email,
    password: hashedPassword,
    status: 'active',
  });

  console.log('  ✅ Super admin created (admin@mailcraft.app)');
}

// ═══════════════════════════════════════════════════════════════════
// 2. GLOBAL BLOCKS (MongoDB)
// ═══════════════════════════════════════════════════════════════════

interface BlockSeed {
  name: string;
  category: string;
  editorData: { blocks: Array<{ type: string; data: Record<string, unknown> }> };
  sortOrder: number;
}

const GLOBAL_BLOCKS: BlockSeed[] = [
  // ── Headers (3) ──────────────────────────────────────────────
  {
    name: 'Minimal Header',
    category: 'header',
    sortOrder: 0,
    editorData: {
      blocks: [
        { type: 'header', data: { text: '{{company.name}}', level: 1 } },
      ],
    },
  },
  {
    name: 'Logo Header',
    category: 'header',
    sortOrder: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/200x60?text=Logo' }, caption: '{{company.name}}' } },
      ],
    },
  },
  {
    name: 'Nav Header',
    category: 'header',
    sortOrder: 2,
    editorData: {
      blocks: [
        { type: 'header', data: { text: '{{company.name}}', level: 2 } },
        { type: 'paragraph', data: { text: '<a href="{{home.url}}">Home</a> | <a href="{{products.url}}">Products</a> | <a href="{{contact.url}}">Contact</a>' } },
      ],
    },
  },

  // ── Footers (3) ──────────────────────────────────────────────
  {
    name: 'Simple Footer',
    category: 'footer',
    sortOrder: 0,
    editorData: {
      blocks: [
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 {{company.name}}. All rights reserved.' } },
      ],
    },
  },
  {
    name: 'Social Footer',
    category: 'footer',
    sortOrder: 1,
    editorData: {
      blocks: [
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Follow us: <a href="{{social.twitter}}">Twitter</a> | <a href="{{social.linkedin}}">LinkedIn</a> | <a href="{{social.facebook}}">Facebook</a>' } },
        { type: 'paragraph', data: { text: '&copy; 2025 {{company.name}}' } },
      ],
    },
  },
  {
    name: 'Unsubscribe Footer',
    category: 'footer',
    sortOrder: 2,
    editorData: {
      blocks: [
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '{{company.address}}' } },
        { type: 'paragraph', data: { text: '<a href="{{unsubscribe.url}}">Unsubscribe</a> from these emails.' } },
      ],
    },
  },

  // ── Heroes (2) ───────────────────────────────────────────────
  {
    name: 'Full Width Hero',
    category: 'hero',
    sortOrder: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/600x250?text=Hero+Image' }, caption: '' } },
        { type: 'header', data: { text: '{{hero.title}}', level: 1 } },
        { type: 'paragraph', data: { text: '{{hero.subtitle}}' } },
        { type: 'button', data: { text: '{{hero.cta_text}}', url: '{{hero.cta_url}}' } },
      ],
    },
  },
  {
    name: 'Split Hero',
    category: 'hero',
    sortOrder: 1,
    editorData: {
      blocks: [
        { type: 'header', data: { text: '{{hero.title}}', level: 1 } },
        { type: 'paragraph', data: { text: '{{hero.description}}' } },
        { type: 'button', data: { text: 'Get Started', url: '{{hero.cta_url}}' } },
      ],
    },
  },

  // ── CTAs (3) ─────────────────────────────────────────────────
  {
    name: 'Single Button CTA',
    category: 'cta',
    sortOrder: 0,
    editorData: {
      blocks: [
        { type: 'header', data: { text: '{{cta.heading}}', level: 2 } },
        { type: 'button', data: { text: '{{cta.button_text}}', url: '{{cta.button_url}}' } },
      ],
    },
  },
  {
    name: 'Dual Button CTA',
    category: 'cta',
    sortOrder: 1,
    editorData: {
      blocks: [
        { type: 'header', data: { text: '{{cta.heading}}', level: 2 } },
        { type: 'paragraph', data: { text: '{{cta.description}}' } },
        { type: 'button', data: { text: '{{cta.primary_text}}', url: '{{cta.primary_url}}' } },
        { type: 'button', data: { text: '{{cta.secondary_text}}', url: '{{cta.secondary_url}}' } },
      ],
    },
  },
  {
    name: 'Card CTA',
    category: 'cta',
    sortOrder: 2,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/600x200?text=CTA+Image' }, caption: '' } },
        { type: 'paragraph', data: { text: '{{cta.description}}' } },
        { type: 'button', data: { text: '{{cta.button_text}}', url: '{{cta.button_url}}' } },
      ],
    },
  },

  // ── Content (3) ──────────────────────────────────────────────
  {
    name: 'Single Column Text',
    category: 'content',
    sortOrder: 0,
    editorData: {
      blocks: [
        { type: 'header', data: { text: '{{content.heading}}', level: 2 } },
        { type: 'paragraph', data: { text: '{{content.paragraph_1}}' } },
        { type: 'paragraph', data: { text: '{{content.paragraph_2}}' } },
      ],
    },
  },
  {
    name: 'Image Left Text',
    category: 'content',
    sortOrder: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/280x200?text=Image' }, caption: '' } },
        { type: 'header', data: { text: '{{content.heading}}', level: 3 } },
        { type: 'paragraph', data: { text: '{{content.body}}' } },
      ],
    },
  },
  {
    name: 'Feature List',
    category: 'content',
    sortOrder: 2,
    editorData: {
      blocks: [
        { type: 'header', data: { text: '{{features.heading}}', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{features.item_1}}', '{{features.item_2}}', '{{features.item_3}}'] } },
      ],
    },
  },

  // ── Social (2) ───────────────────────────────────────────────
  {
    name: 'Social Links Bar',
    category: 'social',
    sortOrder: 0,
    editorData: {
      blocks: [
        { type: 'paragraph', data: { text: '<a href="{{social.twitter}}">Twitter</a> &bull; <a href="{{social.linkedin}}">LinkedIn</a> &bull; <a href="{{social.instagram}}">Instagram</a> &bull; <a href="{{social.facebook}}">Facebook</a>' } },
      ],
    },
  },
  {
    name: 'Follow Us',
    category: 'social',
    sortOrder: 1,
    editorData: {
      blocks: [
        { type: 'header', data: { text: 'Stay Connected', level: 3 } },
        { type: 'paragraph', data: { text: 'Follow us on social media to stay up to date with the latest news and updates from {{company.name}}.' } },
        { type: 'paragraph', data: { text: '<a href="{{social.twitter}}">Twitter</a> | <a href="{{social.linkedin}}">LinkedIn</a> | <a href="{{social.facebook}}">Facebook</a>' } },
      ],
    },
  },
];

async function seedGlobalBlocks() {
  console.log('\n┌─────────────────────────────────────────────────┐');
  console.log('│  Step 2/8: Seeding Global Blocks (MongoDB)      │');
  console.log('└─────────────────────────────────────────────────┘');

  const existingCount = await Block.countDocuments({ scope: 'global' });
  if (existingCount > 0) {
    console.log(`  ⏭  Global blocks already seeded (${existingCount} found), skipping...`);
    return;
  }

  for (let i = 0; i < GLOBAL_BLOCKS.length; i++) {
    const blockData = GLOBAL_BLOCKS[i];
    const slug = await uniqueSlug(blockData.name, async (s) =>
      !!(await Block.findOne({ scope: 'global', workspaceId: null, slug: s })),
    );

    const compiledHtml = toEjs(blockData.editorData);
    const variables = extractVariables(blockData.editorData);

    await Block.create({
      scope: 'global',
      workspaceId: null,
      createdBy: null,
      name: blockData.name,
      slug,
      category: blockData.category,
      editorData: blockData.editorData,
      compiledHtml,
      variables,
      sortOrder: blockData.sortOrder,
      status: 'active',
    });

    console.log(`  ✅ [${i + 1}/${GLOBAL_BLOCKS.length}] Created block: ${blockData.name} (${blockData.category})`);
  }

  console.log(`  ✅ Done — ${GLOBAL_BLOCKS.length} global blocks seeded.`);
}

// ═══════════════════════════════════════════════════════════════════
// 3. PREDEFINED TEMPLATES (MongoDB)
// ═══════════════════════════════════════════════════════════════════

interface TemplateSeed {
  name: string;
  description: string;
  subjectLine: string;
  editorData: { blocks: Array<{ type: string; data: Record<string, unknown> }> };
}

const PREDEFINED_TEMPLATES: TemplateSeed[] = [
  {
    name: 'Welcome Email',
    description: 'Onboarding email sent to new users after registration.',
    subjectLine: 'Welcome to {{company.name}}, {{user.name}}!',
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/200x60?text=Logo' }, caption: '{{company.name}}' } },
        { type: 'header', data: { text: 'Welcome aboard, {{user.name}}!', level: 1 } },
        { type: 'paragraph', data: { text: "We're thrilled to have you join {{company.name}}. Your account is all set up and ready to go." } },
        { type: 'header', data: { text: 'Getting Started', level: 2 } },
        { type: 'list', data: { style: 'ordered', items: ['Complete your profile', 'Create your first email template', 'Invite your team members'] } },
        { type: 'button', data: { text: 'Go to Dashboard', url: '{{dashboard.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Need help? Reply to this email or visit our <a href="{{help.url}}">Help Center</a>.' } },
        { type: 'paragraph', data: { text: '&copy; 2025 {{company.name}}. All rights reserved.' } },
      ],
    },
  },
  {
    name: 'Password Reset',
    description: 'Transactional email for password reset requests.',
    subjectLine: 'Reset your {{company.name}} password',
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/200x60?text=Logo' }, caption: '{{company.name}}' } },
        { type: 'header', data: { text: 'Password Reset Request', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{user.name}},' } },
        { type: 'paragraph', data: { text: 'We received a request to reset your password. Click the button below to choose a new password. This link expires in 30 minutes.' } },
        { type: 'button', data: { text: 'Reset Password', url: '{{reset.url}}' } },
        { type: 'paragraph', data: { text: "If you didn't request this, you can safely ignore this email. Your password will remain unchanged." } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 {{company.name}}' } },
      ],
    },
  },
  {
    name: 'Order Confirmation',
    description: 'Transactional email confirming a new order.',
    subjectLine: 'Order #{{order.id}} confirmed!',
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/200x60?text=Logo' }, caption: '{{company.name}}' } },
        { type: 'header', data: { text: 'Order Confirmed!', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{user.name}}, thank you for your order!' } },
        { type: 'header', data: { text: 'Order Details', level: 2 } },
        {
          type: 'table',
          data: {
            content: [
              ['Order ID', '{{order.id}}'],
              ['Date', '{{order.date}}'],
              ['Total', '{{order.total}}'],
              ['Status', 'Confirmed'],
            ],
          },
        },
        { type: 'button', data: { text: 'View Order', url: '{{order.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Questions about your order? Contact us at <a href="mailto:{{support.email}}">{{support.email}}</a>.' } },
        { type: 'paragraph', data: { text: '&copy; 2025 {{company.name}}. All rights reserved.' } },
      ],
    },
  },
  {
    name: 'Monthly Newsletter',
    description: 'Marketing newsletter template with multiple content sections.',
    subjectLine: '{{company.name}} Newsletter — {{newsletter.month}}',
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/200x60?text=Logo' }, caption: '{{company.name}}' } },
        { type: 'paragraph', data: { text: '{{newsletter.month}} Edition' } },
        { type: 'image', data: { file: { url: 'https://placehold.co/600x250?text=Newsletter+Banner' }, caption: '' } },
        { type: 'header', data: { text: '{{newsletter.headline}}', level: 1 } },
        { type: 'paragraph', data: { text: '{{newsletter.intro}}' } },
        { type: 'header', data: { text: '{{section1.title}}', level: 2 } },
        { type: 'paragraph', data: { text: '{{section1.body}}' } },
        { type: 'button', data: { text: 'Read More', url: '{{section1.url}}' } },
        { type: 'header', data: { text: '{{section2.title}}', level: 2 } },
        { type: 'paragraph', data: { text: '{{section2.body}}' } },
        { type: 'button', data: { text: 'Learn More', url: '{{section2.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Follow us: <a href="{{social.twitter}}">Twitter</a> | <a href="{{social.linkedin}}">LinkedIn</a>' } },
        { type: 'paragraph', data: { text: '<a href="{{unsubscribe.url}}">Unsubscribe</a> | &copy; 2025 {{company.name}}' } },
      ],
    },
  },
  {
    name: 'Event Invitation',
    description: 'Marketing email for event invitations with RSVP.',
    subjectLine: "You're invited: {{event.name}}",
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/200x60?text=Logo' }, caption: '{{company.name}}' } },
        { type: 'image', data: { file: { url: 'https://placehold.co/600x300?text=Event+Banner' }, caption: '{{event.name}}' } },
        { type: 'header', data: { text: "You're Invited!", level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{user.name}},' } },
        { type: 'paragraph', data: { text: 'We would love to have you join us at <b>{{event.name}}</b>.' } },
        { type: 'header', data: { text: 'Event Details', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['Date: {{event.date}}', 'Time: {{event.time}}', 'Location: {{event.location}}'] } },
        { type: 'paragraph', data: { text: '{{event.description}}' } },
        { type: 'button', data: { text: 'RSVP Now', url: '{{event.rsvp_url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: "Can't make it? Let us know by replying to this email." } },
        { type: 'paragraph', data: { text: '&copy; 2025 {{company.name}}. All rights reserved.' } },
      ],
    },
  },
];

async function seedPredefinedTemplates() {
  console.log('\n┌─────────────────────────────────────────────────┐');
  console.log('│  Step 3/8: Seeding Predefined Templates         │');
  console.log('└─────────────────────────────────────────────────┘');

  const existingCount = await Template.countDocuments({ isPredefined: true });
  if (existingCount > 0) {
    console.log(`  ⏭  Predefined templates already seeded (${existingCount} found), skipping...`);
    return;
  }

  const systemUserId = new mongoose.Types.ObjectId('000000000000000000000000');

  for (let i = 0; i < PREDEFINED_TEMPLATES.length; i++) {
    const tplData = PREDEFINED_TEMPLATES[i];
    const slug = await uniqueSlug(tplData.name, async (s) =>
      !!(await Template.findOne({ workspaceId: null, slug: s, isPredefined: true })),
    );

    console.log(`  ⏳ [${i + 1}/${PREDEFINED_TEMPLATES.length}] Compiling: ${tplData.name}...`);
    const compiled = compileTemplate(tplData.editorData);

    await Template.create({
      workspaceId: null,
      categoryId: null,
      createdBy: systemUserId,
      name: tplData.name,
      slug,
      description: tplData.description,
      subjectLine: tplData.subjectLine,
      editorData: tplData.editorData,
      compiledEjs: compiled.compiledEjs,
      compiledMjml: compiled.compiledMjml,
      compiledHtml: compiled.compiledHtml,
      variables: compiled.variables,
      status: 'published',
      isPredefined: true,
    });

    console.log(`  ✅ [${i + 1}/${PREDEFINED_TEMPLATES.length}] Created: ${tplData.name}`);
  }

  console.log(`  ✅ Done — ${PREDEFINED_TEMPLATES.length} predefined templates seeded.`);
}

// ═══════════════════════════════════════════════════════════════════
// 4. DEMO USERS (MongoDB)
// ═══════════════════════════════════════════════════════════════════

const DEMO_USERS = [
  { name: 'Sai Chandra', email: 'demo@mailcraft.app' },
  { name: 'Sarah Mitchell', email: 'sarah@mailcraft.app' },
  { name: 'James Parker', email: 'james@mailcraft.app' },
  { name: 'Priya Sharma', email: 'priya@mailcraft.app' },
];

async function seedDemoUsers(): Promise<mongoose.Types.ObjectId[]> {
  console.log('\n┌─────────────────────────────────────────────────┐');
  console.log('│  Step 4/8: Seeding Demo Users                   │');
  console.log('└─────────────────────────────────────────────────┘');

  const userIds: mongoose.Types.ObjectId[] = [];

  for (const userData of DEMO_USERS) {
    let user = await User.findOne({ email: userData.email });

    if (!user) {
      user = await User.create({
        name: userData.name,
        email: userData.email,
        isVerified: true,
        status: 'active',
        lastLoginAt: new Date(),
      });
      console.log(`  ✅ Created user: ${userData.name} (${userData.email})`);
    } else {
      console.log(`  ⏭  User ${userData.email} already exists, skipping...`);
    }

    userIds.push(user._id as mongoose.Types.ObjectId);
  }

  console.log(`  ✅ Done — ${DEMO_USERS.length} demo users ready.`);
  return userIds;
}

// ═══════════════════════════════════════════════════════════════════
// 5. DEMO WORKSPACE + SUBSCRIPTION + MEMBERS (MongoDB)
// ═══════════════════════════════════════════════════════════════════

async function seedDemoWorkspace(
  userIds: mongoose.Types.ObjectId[],
): Promise<mongoose.Types.ObjectId> {
  console.log('\n┌─────────────────────────────────────────────────┐');
  console.log('│  Step 5/8: Seeding Demo Workspace & Members     │');
  console.log('└─────────────────────────────────────────────────┘');

  const [ownerId, adminId, managerId1, managerId2] = userIds;

  let workspace = await Workspace.findOne({ slug: 'acme-corp' });

  if (!workspace) {
    workspace = await Workspace.create({
      name: 'Acme Corporation',
      slug: 'acme-corp',
      ownerId,
      logo: null,
      brandColor: '#2563EB',
      brandFont: 'Inter',
      plan: 'pro',
      maxTemplates: 100,
      maxMembers: 5,
      maxExportsMo: 500,
      exportsUsed: 23,
      status: 'active',
    });
    console.log('  ✅ Created workspace: Acme Corporation');
  } else {
    console.log('  ⏭  Demo workspace already exists, skipping...');
    return workspace._id;
  }

  const wsId = workspace._id;

  // Subscription
  const existingSub = await Subscription.findOne({ workspaceId: wsId });
  if (!existingSub) {
    await Subscription.create({
      workspaceId: wsId,
      plan: 'pro',
      status: 'active',
      provider: 'razorpay',
      interval: 'monthly',
      currentPeriodEnd: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    });
    console.log('  ✅ Created Pro subscription (monthly, 25 days remaining)');
  } else {
    console.log('  ⏭  Subscription already exists, skipping...');
  }

  // Members
  const memberData = [
    { userId: ownerId, role: 'owner' as const, status: 'active' as const, joinedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), label: 'Sai Chandra (owner)' },
    { userId: adminId, role: 'admin' as const, status: 'active' as const, joinedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), label: 'Sarah Mitchell (admin)' },
    { userId: managerId1, role: 'manager' as const, status: 'active' as const, joinedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), label: 'James Parker (manager)' },
    { userId: managerId2, role: 'manager' as const, status: 'active' as const, joinedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), label: 'Priya Sharma (manager)' },
  ];

  for (const m of memberData) {
    const exists = await WorkspaceMember.findOne({ workspaceId: wsId, userId: m.userId });
    if (!exists) {
      await WorkspaceMember.create({
        workspaceId: wsId,
        userId: m.userId,
        role: m.role,
        status: m.status,
        joinedAt: m.joinedAt,
      });
      console.log(`  ✅ Added member: ${m.label}`);
    } else {
      console.log(`  ⏭  Member ${m.label} already exists, skipping...`);
    }
  }

  console.log('  ✅ Done — Workspace with 4 members ready.');
  return wsId;
}

// ═══════════════════════════════════════════════════════════════════
// 6. CATEGORIES (MongoDB)
// ═══════════════════════════════════════════════════════════════════

const CATEGORY_NAMES = [
  'Welcome & Onboarding',
  'Newsletters',
  'Product Announcements',
  'Promotions & Offers',
  'Transactional',
  'Event Invitations',
  'Customer Engagement',
  'Re-engagement',
  'Company Updates',
  'Surveys & Feedback',
  'Seasonal & Holiday',
  'Internal Communications',
];

async function seedCategories(
  wsId: mongoose.Types.ObjectId,
): Promise<mongoose.Types.ObjectId[]> {
  console.log('\n┌─────────────────────────────────────────────────┐');
  console.log('│  Step 6/8: Seeding Categories                   │');
  console.log('└─────────────────────────────────────────────────┘');

  const existingCount = await Category.countDocuments({ workspaceId: wsId });
  if (existingCount > 0) {
    console.log(`  ⏭  Categories already seeded (${existingCount} found), returning existing...`);
    const cats = await Category.find({ workspaceId: wsId }).sort({ sortOrder: 1 });
    return cats.map((c) => c._id);
  }

  const categoryIds: mongoose.Types.ObjectId[] = [];

  for (let i = 0; i < CATEGORY_NAMES.length; i++) {
    const name = CATEGORY_NAMES[i];
    const slug = await uniqueSlug(name, async (s) =>
      !!(await Category.findOne({ workspaceId: wsId, slug: s })),
    );

    const cat = await Category.create({
      workspaceId: wsId,
      name,
      slug,
      sortOrder: i,
    });

    categoryIds.push(cat._id);
    console.log(`  ✅ [${i + 1}/${CATEGORY_NAMES.length}] Created: ${name}`);
  }

  console.log(`  ✅ Done — ${CATEGORY_NAMES.length} categories seeded.`);
  return categoryIds;
}

// ═══════════════════════════════════════════════════════════════════
// 7. WORKSPACE TEMPLATES (MongoDB) — 40 professional templates
// ═══════════════════════════════════════════════════════════════════

interface WorkspaceTemplateSeed {
  name: string;
  description: string;
  subjectLine: string;
  categoryIndex: number;
  status: 'draft' | 'published';
  creatorIndex: number;
  editorData: { blocks: Array<{ type: string; data: Record<string, unknown> }> };
}

const WORKSPACE_TEMPLATES: WorkspaceTemplateSeed[] = [
  // ── Welcome & Onboarding (cat 0) ────────────────────────────
  {
    name: 'New Customer Welcome',
    description: 'Primary welcome email for newly registered customers.',
    subjectLine: 'Welcome to Acme — Your account is ready',
    categoryIndex: 0,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Welcome to Acme, {{customer.first_name}}', level: 1 } },
        { type: 'paragraph', data: { text: 'Thank you for creating your account. We are delighted to have you on board and look forward to helping you get the most out of our platform.' } },
        { type: 'paragraph', data: { text: 'Your account has been activated and is ready for use. Below are a few things you can do right away to get started.' } },
        { type: 'header', data: { text: 'Your First Steps', level: 2 } },
        { type: 'list', data: { style: 'ordered', items: ['Complete your company profile with your logo and brand colours', 'Import your existing contact list from CSV or your CRM', 'Browse our template gallery and customise your first email', 'Invite your team members to collaborate'] } },
        { type: 'button', data: { text: 'Open Your Dashboard', url: '{{dashboard.url}}' } },
        { type: 'paragraph', data: { text: 'If you have any questions during setup, our support team is available Monday through Friday, 9 AM to 6 PM IST.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; 14th Floor, Cyber Towers, Hyderabad 500081' } },
        { type: 'paragraph', data: { text: '<a href="{{unsubscribe.url}}">Unsubscribe</a> &bull; <a href="{{preferences.url}}">Email Preferences</a>' } },
      ],
    },
  },
  {
    name: 'Account Verification',
    description: 'Email verification link sent immediately after sign-up.',
    subjectLine: 'Please verify your email address',
    categoryIndex: 0,
    status: 'published',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Verify Your Email Address', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear {{customer.first_name}},' } },
        { type: 'paragraph', data: { text: 'To complete your registration and ensure the security of your account, please verify your email address by clicking the button below. This link will expire in 24 hours.' } },
        { type: 'button', data: { text: 'Verify Email Address', url: '{{verification.url}}' } },
        { type: 'paragraph', data: { text: 'If you did not create an account with Acme Corporation, please disregard this email. No further action is required on your part.' } },
        { type: 'paragraph', data: { text: 'For security, this request was received from {{request.ip}} using {{request.browser}} on {{request.date}}.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation. All rights reserved.' } },
      ],
    },
  },
  {
    name: 'Onboarding Day 3',
    description: 'Third-day onboarding email with helpful resources.',
    subjectLine: 'Getting the most out of Acme — Tips for you',
    categoryIndex: 0,
    status: 'published',
    creatorIndex: 2,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'How Are You Settling In?', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, you have been with us for a few days now. We wanted to share some resources that our most successful users find valuable during their first week.' } },
        { type: 'header', data: { text: 'Recommended Resources', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['<strong>Video Walkthrough:</strong> A 5-minute tour of the template editor and its features', '<strong>Help Centre:</strong> Step-by-step guides for common tasks and workflows', '<strong>Community Forum:</strong> Connect with other users, ask questions, and share ideas', '<strong>API Documentation:</strong> Integrate Acme into your existing systems and tools'] } },
        { type: 'image', data: { file: { url: 'https://placehold.co/560x220?text=Template+Editor+Preview' }, caption: 'The Acme template editor — drag, drop, and design with ease' } },
        { type: 'button', data: { text: 'Explore Help Centre', url: '{{help.url}}' } },
        { type: 'paragraph', data: { text: 'Would you prefer a guided walkthrough? Reply to this email and we will schedule a 15-minute call with one of our onboarding specialists.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Team Invitation Email',
    description: 'Sent when a workspace owner invites a new team member.',
    subjectLine: '{{inviter.name}} has invited you to join {{workspace.name}}',
    categoryIndex: 0,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'You Have Been Invited', level: 1 } },
        { type: 'paragraph', data: { text: 'Hello {{invitee.name}},' } },
        { type: 'paragraph', data: { text: '<strong>{{inviter.name}}</strong> has invited you to collaborate on the <strong>{{workspace.name}}</strong> workspace at Acme. You will have {{invitee.role}} access, which allows you to create and manage email templates for the team.' } },
        { type: 'button', data: { text: 'Accept Invitation', url: '{{invite.url}}' } },
        { type: 'paragraph', data: { text: 'This invitation will expire in 7 days. If you believe this was sent in error, you may safely ignore this email.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation' } },
      ],
    },
  },

  // ── Newsletters (cat 1) ─────────────────────────────────────
  {
    name: 'Weekly Product Digest',
    description: 'Weekly roundup of product updates and tips.',
    subjectLine: 'This Week at Acme — {{digest.date_range}}',
    categoryIndex: 1,
    status: 'published',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'paragraph', data: { text: 'Weekly Digest &bull; {{digest.date_range}}' } },
        { type: 'header', data: { text: 'What Happened This Week', level: 1 } },
        { type: 'paragraph', data: { text: 'Here is your weekly summary of product updates, new features, and helpful tips from the Acme team.' } },
        { type: 'header', data: { text: 'New This Week', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{update_1.title}} — {{update_1.summary}}', '{{update_2.title}} — {{update_2.summary}}', '{{update_3.title}} — {{update_3.summary}}'] } },
        { type: 'header', data: { text: 'Tip of the Week', level: 2 } },
        { type: 'paragraph', data: { text: '{{tip.content}}' } },
        { type: 'button', data: { text: 'Read the Full Changelog', url: '{{changelog.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'You are receiving this because you opted in to weekly updates. <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Monthly Industry Report',
    description: 'Monthly insights and trends in email marketing.',
    subjectLine: 'Email Marketing Insights — {{report.month}} {{report.year}}',
    categoryIndex: 1,
    status: 'published',
    creatorIndex: 3,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: '{{report.month}} Industry Report', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear {{subscriber.first_name}}, here are the key email marketing trends and benchmarks from the past month that matter for your business.' } },
        { type: 'header', data: { text: 'Key Metrics This Month', level: 2 } },
        { type: 'table', data: { content: [['Metric', 'Industry Avg', 'Your Performance'], ['Open Rate', '21.5%', '{{metrics.open_rate}}'], ['Click Rate', '2.8%', '{{metrics.click_rate}}'], ['Unsubscribe Rate', '0.3%', '{{metrics.unsub_rate}}']] } },
        { type: 'header', data: { text: 'Trend to Watch', level: 2 } },
        { type: 'paragraph', data: { text: '{{trend.summary}}' } },
        { type: 'image', data: { file: { url: 'https://placehold.co/560x280?text=Trend+Chart' }, caption: '{{trend.chart_caption}}' } },
        { type: 'button', data: { text: 'Download Full Report (PDF)', url: '{{report.download_url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Community Spotlight',
    description: 'Highlights from the user community and success stories.',
    subjectLine: 'Community Spotlight: How {{featured.company}} boosted engagement by 40%',
    categoryIndex: 1,
    status: 'published',
    creatorIndex: 2,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Community Spotlight', level: 1 } },
        { type: 'image', data: { file: { url: 'https://placehold.co/560x300?text=Featured+Customer' }, caption: '' } },
        { type: 'header', data: { text: '{{featured.company}} — {{featured.headline}}', level: 2 } },
        { type: 'paragraph', data: { text: '{{featured.story}}' } },
        { type: 'quote', data: { text: '{{featured.quote}}', caption: '{{featured.author}}, {{featured.role}} at {{featured.company}}', alignment: 'left' } },
        { type: 'header', data: { text: 'Results at a Glance', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{result_1}}', '{{result_2}}', '{{result_3}}'] } },
        { type: 'button', data: { text: 'Read the Full Case Study', url: '{{casestudy.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '<a href="{{unsubscribe.url}}">Unsubscribe</a> &bull; <a href="{{community.url}}">Visit Community</a>' } },
      ],
    },
  },

  // ── Product Announcements (cat 2) ───────────────────────────
  {
    name: 'New Feature Release',
    description: 'Announcement of a major new feature with details.',
    subjectLine: 'Introducing {{feature.name}} — Now available on your plan',
    categoryIndex: 2,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Introducing {{feature.name}}', level: 1 } },
        { type: 'paragraph', data: { text: 'We have been listening to your feedback and are thrilled to announce the release of <strong>{{feature.name}}</strong>, a feature that many of you have been requesting.' } },
        { type: 'image', data: { file: { url: 'https://placehold.co/560x320?text=Feature+Screenshot' }, caption: '{{feature.name}} in action — cleaner workflows, better results' } },
        { type: 'header', data: { text: 'What It Does', level: 2 } },
        { type: 'paragraph', data: { text: '{{feature.description}}' } },
        { type: 'header', data: { text: 'Key Benefits', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{benefit_1}}', '{{benefit_2}}', '{{benefit_3}}', '{{benefit_4}}'] } },
        { type: 'button', data: { text: 'Try It Now', url: '{{feature.url}}' } },
        { type: 'paragraph', data: { text: 'Need help getting started? Our <a href="{{guide.url}}">step-by-step guide</a> walks you through everything in under five minutes.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Platform Update v2.5',
    description: 'Release notes for platform version 2.5.',
    subjectLine: 'Acme Platform v2.5 — Performance, reliability, and new tools',
    categoryIndex: 2,
    status: 'published',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Platform Update v2.5', level: 1 } },
        { type: 'paragraph', data: { text: 'We have rolled out version 2.5 of the Acme platform. This release focuses on performance improvements, bug fixes, and several highly requested features.' } },
        { type: 'header', data: { text: 'What Changed', level: 2 } },
        { type: 'table', data: { content: [['Area', 'Change', 'Impact'], ['Editor', 'Real-time autosave every 30 seconds', 'Never lose work again'], ['Exports', 'HTML minification enabled by default', '15% smaller file sizes'], ['API', 'Rate limits increased to 1,000 req/min', 'Better integrations'], ['Security', 'Two-factor authentication support', 'Stronger account protection']] } },
        { type: 'header', data: { text: 'Bug Fixes', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['Fixed template duplication issue with custom fonts', 'Resolved slow loading on workspaces with 500+ templates', 'Corrected MJML rendering for nested table structures', 'Fixed invite email not sending for certain domain configurations'] } },
        { type: 'button', data: { text: 'View Full Release Notes', url: '{{release.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Beta Access Invitation',
    description: 'Invitation to join the beta program for a new feature.',
    subjectLine: 'You are invited to beta test {{beta.feature_name}}',
    categoryIndex: 2,
    status: 'draft',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Join Our Beta Programme', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear {{customer.first_name}},' } },
        { type: 'paragraph', data: { text: 'Based on your usage patterns and feedback, we believe you would be an excellent candidate for early access to <strong>{{beta.feature_name}}</strong>. This feature is currently in closed beta and will be available to all users in Q2 2025.' } },
        { type: 'header', data: { text: 'What to Expect', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['Early access before general availability', 'Direct communication channel with our product team', 'Your feedback will directly influence the final release', 'Beta testers receive a permanent 10% loyalty discount'] } },
        { type: 'button', data: { text: 'Join the Beta', url: '{{beta.signup_url}}' } },
        { type: 'paragraph', data: { text: 'Spaces are limited to 200 participants. This invitation expires on {{beta.expiry_date}}.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation' } },
      ],
    },
  },

  // ── Promotions & Offers (cat 3) ─────────────────────────────
  {
    name: 'End of Quarter Sale',
    description: 'Quarterly promotional campaign with limited-time discounts.',
    subjectLine: 'Final 48 hours — Save {{promo.discount}} on annual plans',
    categoryIndex: 3,
    status: 'published',
    creatorIndex: 3,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Last Chance: {{promo.discount}} Off Annual Plans', level: 1 } },
        { type: 'paragraph', data: { text: 'Our end-of-quarter promotion ends in 48 hours. Upgrade to an annual plan and lock in these savings for the entire year.' } },
        { type: 'header', data: { text: 'Plan Comparison', level: 2 } },
        { type: 'table', data: { content: [['Plan', 'Monthly', 'Annual (with discount)', 'You Save'], ['Pro', '₹999/mo', '₹{{promo.pro_annual}}/yr', '₹{{promo.pro_savings}}'], ['Business', '₹2,999/mo', '₹{{promo.biz_annual}}/yr', '₹{{promo.biz_savings}}']] } },
        { type: 'button', data: { text: 'Upgrade Now', url: '{{promo.upgrade_url}}' } },
        { type: 'paragraph', data: { text: 'Use code <strong>{{promo.code}}</strong> at checkout. Offer valid until {{promo.expiry_date}} at 11:59 PM IST.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Loyalty Rewards',
    description: 'Reward email for long-term customers.',
    subjectLine: 'Thank you for {{loyalty.months}} months — Here is a gift for you',
    categoryIndex: 3,
    status: 'published',
    creatorIndex: 2,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'You Have Been With Us for {{loyalty.months}} Months', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear {{customer.first_name}}, we wanted to take a moment to say thank you for your continued trust in Acme. Your loyalty means the world to us.' } },
        { type: 'paragraph', data: { text: 'As a token of our appreciation, we are offering you an exclusive benefit:' } },
        { type: 'header', data: { text: 'Your Reward', level: 2 } },
        { type: 'paragraph', data: { text: '<strong>{{loyalty.reward_description}}</strong> — valid until {{loyalty.expiry_date}}. This offer is exclusive to long-term customers and cannot be combined with other promotions.' } },
        { type: 'button', data: { text: 'Claim Your Reward', url: '{{loyalty.claim_url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Referral Programme',
    description: 'Invitation to join the customer referral programme.',
    subjectLine: 'Give ₹500, Get ₹500 — Invite your colleagues to Acme',
    categoryIndex: 3,
    status: 'published',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Share Acme, Earn Rewards', level: 1 } },
        { type: 'paragraph', data: { text: 'Know someone who would benefit from Acme? Share your personal referral link and you will both receive ₹500 in account credit when they sign up for a paid plan.' } },
        { type: 'header', data: { text: 'How It Works', level: 2 } },
        { type: 'list', data: { style: 'ordered', items: ['Share your unique referral link with a colleague or friend', 'They sign up and activate any paid plan within 30 days', 'You both receive ₹500 credit applied to your next billing cycle', 'There is no limit — refer as many people as you like'] } },
        { type: 'paragraph', data: { text: 'Your personal referral link:' } },
        { type: 'paragraph', data: { text: '<strong>{{referral.url}}</strong>' } },
        { type: 'button', data: { text: 'Share Your Link', url: '{{referral.share_url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Exclusive Member Discount',
    description: 'Special discount offer for existing paid customers.',
    subjectLine: 'Exclusive: {{discount.percent}} off your next renewal',
    categoryIndex: 3,
    status: 'draft',
    creatorIndex: 3,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'A Special Offer Just for You', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, as a valued member of the Acme community, we are pleased to offer you an exclusive {{discount.percent}} discount on your upcoming renewal.' } },
        { type: 'paragraph', data: { text: 'This offer is not available to the general public and has been extended to a select group of customers based on account tenure and engagement.' } },
        { type: 'button', data: { text: 'Apply Discount', url: '{{discount.apply_url}}' } },
        { type: 'paragraph', data: { text: 'Offer expires on {{discount.expiry_date}}. Discount applies to your next billing cycle only.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation' } },
      ],
    },
  },

  // ── Transactional (cat 4) ───────────────────────────────────
  {
    name: 'Invoice & Payment Receipt',
    description: 'Automated payment confirmation with invoice details.',
    subjectLine: 'Payment received — Invoice #{{invoice.number}}',
    categoryIndex: 4,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Payment Confirmation', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear {{customer.first_name}}, we have successfully processed your payment. Here are the details for your records.' } },
        { type: 'table', data: { content: [['Invoice Number', '{{invoice.number}}'], ['Date', '{{invoice.date}}'], ['Plan', '{{invoice.plan}} ({{invoice.interval}})'], ['Amount', '₹{{invoice.amount}}'], ['Payment Method', '{{invoice.payment_method}}'], ['Next Billing Date', '{{invoice.next_date}}']] } },
        { type: 'button', data: { text: 'Download Invoice (PDF)', url: '{{invoice.pdf_url}}' } },
        { type: 'paragraph', data: { text: 'If you have any questions about this charge, please contact our billing team at <a href="mailto:billing@acmecorp.in">billing@acmecorp.in</a>.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; GST: 36AABCA1234F1ZP &bull; CIN: U72200TG2024PTC123456' } },
      ],
    },
  },
  {
    name: 'Export Completed',
    description: 'Notification when a template export finishes processing.',
    subjectLine: 'Your export is ready — {{export.template_name}}',
    categoryIndex: 4,
    status: 'published',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Your Export Is Ready', level: 1 } },
        { type: 'paragraph', data: { text: 'The export you requested has been processed and is ready for download.' } },
        { type: 'table', data: { content: [['Template', '{{export.template_name}}'], ['Format', '{{export.format}}'], ['Generated At', '{{export.timestamp}}'], ['File Size', '{{export.file_size}}']] } },
        { type: 'button', data: { text: 'Download Export', url: '{{export.download_url}}' } },
        { type: 'paragraph', data: { text: 'This download link will remain active for 72 hours. After that, you can regenerate the export from your dashboard.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation' } },
      ],
    },
  },
  {
    name: 'Password Changed Confirmation',
    description: 'Security notification when account password is changed.',
    subjectLine: 'Your Acme password has been changed',
    categoryIndex: 4,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Password Changed Successfully', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear {{customer.first_name}}, this is a confirmation that the password for your Acme account ({{customer.email}}) was changed on {{change.date}} at {{change.time}} IST.' } },
        { type: 'paragraph', data: { text: 'If you made this change, no further action is required.' } },
        { type: 'warning', data: { title: 'Did not make this change?', message: 'If you did not change your password, your account may have been compromised. Please reset your password immediately and contact our security team.' } },
        { type: 'button', data: { text: 'Reset Password', url: '{{reset.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Security Team &bull; <a href="mailto:security@acmecorp.in">security@acmecorp.in</a>' } },
      ],
    },
  },

  // ── Event Invitations (cat 5) ───────────────────────────────
  {
    name: 'Webinar Registration',
    description: 'Invitation to an upcoming live webinar.',
    subjectLine: 'Register now: {{webinar.title}} — {{webinar.date}}',
    categoryIndex: 5,
    status: 'published',
    creatorIndex: 3,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: '{{webinar.title}}', level: 1 } },
        { type: 'paragraph', data: { text: 'Join us for a live session where our experts will walk you through {{webinar.topic}} and answer your questions in real time.' } },
        { type: 'image', data: { file: { url: 'https://placehold.co/560x280?text=Webinar+Banner' }, caption: '' } },
        { type: 'header', data: { text: 'Session Details', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['<strong>Date:</strong> {{webinar.date}}', '<strong>Time:</strong> {{webinar.time}} IST ({{webinar.duration}} minutes)', '<strong>Speaker:</strong> {{webinar.speaker}}, {{webinar.speaker_title}}', '<strong>Format:</strong> Live presentation followed by Q&A'] } },
        { type: 'header', data: { text: 'What You Will Learn', level: 2 } },
        { type: 'list', data: { style: 'ordered', items: ['{{webinar.learning_1}}', '{{webinar.learning_2}}', '{{webinar.learning_3}}'] } },
        { type: 'button', data: { text: 'Reserve Your Seat', url: '{{webinar.register_url}}' } },
        { type: 'paragraph', data: { text: 'Cannot attend live? Register anyway and we will send you the recording within 24 hours.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Annual User Conference',
    description: 'Save-the-date for the annual user conference.',
    subjectLine: 'Save the Date: AcmeConf {{conference.year}} — {{conference.dates}}',
    categoryIndex: 5,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/560x300?text=AcmeConf+2025' }, caption: '' } },
        { type: 'header', data: { text: 'AcmeConf {{conference.year}}', level: 1 } },
        { type: 'paragraph', data: { text: 'Our flagship annual event is back. Two days of keynotes, workshops, and networking with the brightest minds in email marketing and communication design.' } },
        { type: 'header', data: { text: 'Event Information', level: 2 } },
        { type: 'table', data: { content: [['Dates', '{{conference.dates}}'], ['Venue', '{{conference.venue}}'], ['Location', '{{conference.city}}'], ['Expected Attendance', '500+ professionals'], ['Early Bird Pricing', '₹{{conference.early_price}} (Regular: ₹{{conference.regular_price}})']] } },
        { type: 'header', data: { text: 'Track Highlights', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['Email Design Mastery — advanced templating techniques', 'Deliverability Deep Dive — land in the inbox every time', 'Automation Workflows — scale your communications', 'Hands-on Labs — build and ship templates in real time'] } },
        { type: 'button', data: { text: 'Get Early Bird Tickets', url: '{{conference.register_url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Workshop Reminder',
    description: 'Reminder sent 24 hours before a scheduled workshop.',
    subjectLine: 'Reminder: {{workshop.title}} is tomorrow',
    categoryIndex: 5,
    status: 'published',
    creatorIndex: 2,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Your Workshop Is Tomorrow', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{attendee.first_name}}, just a friendly reminder that <strong>{{workshop.title}}</strong> begins tomorrow. Here is everything you need to know.' } },
        { type: 'table', data: { content: [['Date', '{{workshop.date}}'], ['Time', '{{workshop.time}} IST'], ['Duration', '{{workshop.duration}}'], ['Platform', '{{workshop.platform}}'], ['Join Link', '{{workshop.join_url}}']] } },
        { type: 'header', data: { text: 'Before You Join', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['Ensure you have a stable internet connection', 'Have your Acme account open in a separate tab', 'Prepare any questions you would like answered during the Q&A'] } },
        { type: 'button', data: { text: 'Add to Calendar', url: '{{workshop.calendar_url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation' } },
      ],
    },
  },

  // ── Customer Engagement (cat 6) ─────────────────────────────
  {
    name: 'Monthly Usage Report',
    description: 'Personalised monthly usage summary for each customer.',
    subjectLine: 'Your {{report.month}} activity summary is ready',
    categoryIndex: 6,
    status: 'published',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Your {{report.month}} Summary', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, here is a snapshot of your activity on Acme this past month.' } },
        { type: 'table', data: { content: [['Metric', 'This Month', 'Last Month'], ['Templates Created', '{{stats.templates_created}}', '{{stats.prev_templates}}'], ['Exports', '{{stats.exports}}', '{{stats.prev_exports}}'], ['Team Members Active', '{{stats.active_members}}', '{{stats.prev_members}}'], ['Storage Used', '{{stats.storage}}', '{{stats.prev_storage}}']] } },
        { type: 'paragraph', data: { text: 'You have used <strong>{{stats.export_percent}}</strong> of your monthly export allowance. Your limit resets on {{stats.reset_date}}.' } },
        { type: 'button', data: { text: 'View Detailed Analytics', url: '{{analytics.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Milestone Celebration',
    description: 'Congratulates the customer on reaching a usage milestone.',
    subjectLine: 'Congratulations — You have created {{milestone.count}} templates!',
    categoryIndex: 6,
    status: 'published',
    creatorIndex: 3,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: '{{milestone.count}} Templates and Counting!', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, we just noticed that you have reached a fantastic milestone — <strong>{{milestone.count}} templates created</strong> on Acme. That is impressive.' } },
        { type: 'image', data: { file: { url: 'https://placehold.co/560x200?text=Milestone+Achievement' }, caption: '' } },
        { type: 'paragraph', data: { text: 'Your most popular template, <strong>{{milestone.top_template}}</strong>, has been exported {{milestone.top_exports}} times. Your team is clearly putting Acme to great use.' } },
        { type: 'paragraph', data: { text: 'Keep up the excellent work. We are here to support you every step of the way.' } },
        { type: 'button', data: { text: 'View Your Templates', url: '{{templates.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation' } },
      ],
    },
  },
  {
    name: 'Feature Recommendation',
    description: 'Personalised suggestion based on usage patterns.',
    subjectLine: 'Have you tried {{feature.name}}? It could save you hours',
    categoryIndex: 6,
    status: 'published',
    creatorIndex: 2,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'A Feature You Might Love', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, based on how you use Acme, we think <strong>{{feature.name}}</strong> could significantly improve your workflow.' } },
        { type: 'header', data: { text: 'Why We Recommend This', level: 2 } },
        { type: 'paragraph', data: { text: '{{feature.recommendation_reason}}' } },
        { type: 'header', data: { text: 'What Users Are Saying', level: 2 } },
        { type: 'quote', data: { text: '{{feature.testimonial}}', caption: '{{feature.testimonial_author}}', alignment: 'left' } },
        { type: 'button', data: { text: 'Try {{feature.name}}', url: '{{feature.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },

  // ── Re-engagement (cat 7) ───────────────────────────────────
  {
    name: 'We Miss You',
    description: 'Re-engagement email for inactive users (30+ days).',
    subjectLine: 'It has been a while, {{customer.first_name}} — We have been busy',
    categoryIndex: 7,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'We Have Missed You', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, it has been over 30 days since your last visit to Acme. We have been making improvements and would love to show you what is new.' } },
        { type: 'header', data: { text: 'What You Have Missed', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{update_1}}', '{{update_2}}', '{{update_3}}'] } },
        { type: 'paragraph', data: { text: 'Your workspace and all your templates are exactly as you left them, waiting for you to pick up where you stopped.' } },
        { type: 'button', data: { text: 'Return to Your Dashboard', url: '{{dashboard.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Account Reactivation',
    description: 'Sent to users whose accounts are about to be archived.',
    subjectLine: 'Action required: Your Acme account will be archived in 7 days',
    categoryIndex: 7,
    status: 'published',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Your Account Will Be Archived Soon', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear {{customer.first_name}}, due to extended inactivity, your Acme account is scheduled for archival on {{archive.date}}.' } },
        { type: 'header', data: { text: 'What This Means', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['Your templates and workspace data will be preserved but made read-only', 'You will not be able to create new templates or exports', 'Team member access will be suspended', 'You can reactivate at any time by logging in'] } },
        { type: 'paragraph', data: { text: 'To prevent archival, simply log in to your account before {{archive.date}}. No other action is required.' } },
        { type: 'button', data: { text: 'Log In Now', url: '{{login.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation' } },
      ],
    },
  },
  {
    name: 'Come Back Offer',
    description: 'Special discount to win back churned customers.',
    subjectLine: 'We would like you back — Here is {{offer.discount}} off for 3 months',
    categoryIndex: 7,
    status: 'draft',
    creatorIndex: 3,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'We Would Like You Back', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, we noticed you cancelled your Acme subscription. We respect your decision, and we have been working hard to address the feedback we received.' } },
        { type: 'header', data: { text: 'What Has Changed', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{improvement_1}}', '{{improvement_2}}', '{{improvement_3}}'] } },
        { type: 'paragraph', data: { text: 'As a gesture of goodwill, we would like to offer you <strong>{{offer.discount}} off for your first 3 months</strong> back. No strings attached.' } },
        { type: 'button', data: { text: 'Reactivate with Discount', url: '{{offer.reactivate_url}}' } },
        { type: 'paragraph', data: { text: 'This offer is valid until {{offer.expiry_date}}.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },

  // ── Company Updates (cat 8) ─────────────────────────────────
  {
    name: 'Quarterly Business Review',
    description: 'Quarterly update on company performance and roadmap.',
    subjectLine: 'Acme Q{{quarter.number}} {{quarter.year}} Update — Growth, milestones, and what is next',
    categoryIndex: 8,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Q{{quarter.number}} {{quarter.year}} Business Update', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear customers and partners, as we close another quarter, we wanted to share our progress, celebrate our milestones, and give you a preview of what lies ahead.' } },
        { type: 'header', data: { text: 'Quarter at a Glance', level: 2 } },
        { type: 'table', data: { content: [['Metric', 'Q{{quarter.number}}', 'Growth'], ['Active Workspaces', '{{stats.workspaces}}', '+{{stats.ws_growth}}%'], ['Templates Created', '{{stats.templates}}', '+{{stats.tpl_growth}}%'], ['Exports Processed', '{{stats.exports}}', '+{{stats.exp_growth}}%'], ['Uptime', '{{stats.uptime}}', '—']] } },
        { type: 'header', data: { text: 'Roadmap Preview', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{roadmap_1}}', '{{roadmap_2}}', '{{roadmap_3}}'] } },
        { type: 'button', data: { text: 'Read the Full Report', url: '{{report.url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Thank you for being part of the Acme community.' } },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'New Office Announcement',
    description: 'Announcement of a new office location.',
    subjectLine: 'Acme is expanding — New office in {{office.city}}',
    categoryIndex: 8,
    status: 'published',
    creatorIndex: 2,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'We Are Growing', level: 1 } },
        { type: 'paragraph', data: { text: 'We are excited to announce the opening of our new office in <strong>{{office.city}}</strong>. This expansion reflects our commitment to serving our customers better and attracting top talent across the country.' } },
        { type: 'image', data: { file: { url: 'https://placehold.co/560x300?text=New+Office' }, caption: 'Our new {{office.city}} headquarters' } },
        { type: 'header', data: { text: 'What This Means for You', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['Extended support hours covering additional time zones', 'Faster response times for customers in the {{office.region}} region', 'New local events, meetups, and workshops', 'Continued investment in product development and innovation'] } },
        { type: 'paragraph', data: { text: 'Our new address: {{office.address}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation' } },
      ],
    },
  },
  {
    name: 'Leadership Update',
    description: 'Announcement of new leadership appointments.',
    subjectLine: 'Introducing our new {{leader.title}} — {{leader.name}}',
    categoryIndex: 8,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'A New Chapter in Leadership', level: 1 } },
        { type: 'paragraph', data: { text: 'We are pleased to announce that <strong>{{leader.name}}</strong> has joined Acme as our new <strong>{{leader.title}}</strong>, effective {{leader.start_date}}.' } },
        { type: 'image', data: { file: { url: 'https://placehold.co/200x200?text=Headshot' }, caption: '{{leader.name}}, {{leader.title}}' } },
        { type: 'paragraph', data: { text: '{{leader.bio}}' } },
        { type: 'quote', data: { text: '{{leader.quote}}', caption: '{{leader.name}}', alignment: 'left' } },
        { type: 'paragraph', data: { text: 'This appointment strengthens our leadership team and positions Acme for its next phase of growth. We are confident that {{leader.first_name}} will bring tremendous value to our customers and team.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Year in Review',
    description: 'Annual retrospective highlighting key achievements.',
    subjectLine: 'Acme {{year}} Year in Review — Thank you for an incredible year',
    categoryIndex: 8,
    status: 'draft',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/560x280?text={{year}}+Year+in+Review' }, caption: '' } },
        { type: 'header', data: { text: '{{year}} — A Year to Remember', level: 1 } },
        { type: 'paragraph', data: { text: 'As we close out {{year}}, we want to reflect on the journey we have shared with you. It has been a year of growth, innovation, and meaningful connections.' } },
        { type: 'header', data: { text: 'By the Numbers', level: 2 } },
        { type: 'table', data: { content: [['Metric', '{{year}}'], ['Customers Served', '{{review.customers}}'], ['Templates Created', '{{review.templates}}'], ['Emails Exported', '{{review.exports}}'], ['New Features Shipped', '{{review.features}}'], ['Support Tickets Resolved', '{{review.tickets}}']] } },
        { type: 'header', data: { text: 'Highlights', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{highlight_1}}', '{{highlight_2}}', '{{highlight_3}}', '{{highlight_4}}'] } },
        { type: 'paragraph', data: { text: 'None of this would have been possible without you. Thank you for choosing Acme, and here is to an even better {{next_year}}.' } },
        { type: 'button', data: { text: 'See Your Personal Year in Review', url: '{{review.personal_url}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; {{year}} Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },

  // ── Surveys & Feedback (cat 9) ──────────────────────────────
  {
    name: 'Customer Satisfaction Survey',
    description: 'CSAT survey sent after key interactions.',
    subjectLine: 'How was your experience? Quick 2-minute survey',
    categoryIndex: 9,
    status: 'published',
    creatorIndex: 3,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'We Value Your Feedback', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, you recently interacted with our {{interaction.type}} team. We would love to hear about your experience so we can continue to improve.' } },
        { type: 'paragraph', data: { text: 'This survey takes approximately 2 minutes to complete. Your responses are anonymous and will be used solely to improve our service.' } },
        { type: 'button', data: { text: 'Take the Survey', url: '{{survey.url}}' } },
        { type: 'paragraph', data: { text: 'As a thank you for your time, all survey participants will be entered into a monthly draw for a ₹5,000 account credit.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Product Feedback Request',
    description: 'Request for feedback on a specific product feature.',
    subjectLine: 'Your thoughts on {{feature.name}} would mean a lot to us',
    categoryIndex: 9,
    status: 'published',
    creatorIndex: 2,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Help Us Make {{feature.name}} Better', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, we noticed you have been using <strong>{{feature.name}}</strong> frequently. Your experience with this feature is incredibly valuable to our product team.' } },
        { type: 'paragraph', data: { text: 'We have prepared a short feedback form that covers:' } },
        { type: 'list', data: { style: 'unordered', items: ['How easy the feature is to use', 'Whether it meets your expectations', 'What improvements you would like to see', 'Any issues you have encountered'] } },
        { type: 'button', data: { text: 'Share Your Feedback', url: '{{feedback.url}}' } },
        { type: 'paragraph', data: { text: 'Your input directly influences our product roadmap. Thank you for helping us build a better Acme.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Acme Product Team &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'Net Promoter Score',
    description: 'NPS survey to measure customer loyalty.',
    subjectLine: 'One quick question about your Acme experience',
    categoryIndex: 9,
    status: 'published',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'How Likely Are You to Recommend Acme?', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi {{customer.first_name}}, we have one simple question for you. Your honest answer helps us understand how well we are serving our customers.' } },
        { type: 'paragraph', data: { text: '<strong>On a scale of 0 to 10, how likely are you to recommend Acme to a colleague or friend?</strong>' } },
        { type: 'paragraph', data: { text: 'Click the number that best represents your answer:' } },
        { type: 'paragraph', data: { text: '<a href="{{nps.url_0}}">0</a> &bull; <a href="{{nps.url_1}}">1</a> &bull; <a href="{{nps.url_2}}">2</a> &bull; <a href="{{nps.url_3}}">3</a> &bull; <a href="{{nps.url_4}}">4</a> &bull; <a href="{{nps.url_5}}">5</a> &bull; <a href="{{nps.url_6}}">6</a> &bull; <a href="{{nps.url_7}}">7</a> &bull; <a href="{{nps.url_8}}">8</a> &bull; <a href="{{nps.url_9}}">9</a> &bull; <a href="{{nps.url_10}}">10</a>' } },
        { type: 'paragraph', data: { text: '0 = Not at all likely &nbsp;&nbsp;&nbsp; 10 = Extremely likely' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },

  // ── Seasonal & Holiday (cat 10) ─────────────────────────────
  {
    name: 'New Year Greetings',
    description: 'New Year greeting with a look ahead.',
    subjectLine: 'Happy New Year from Acme — Here is to {{new_year}}',
    categoryIndex: 10,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/560x300?text=Happy+New+Year' }, caption: '' } },
        { type: 'header', data: { text: 'Happy New Year, {{customer.first_name}}!', level: 1 } },
        { type: 'paragraph', data: { text: 'From everyone at Acme, we wish you a prosperous and successful {{new_year}}. Thank you for being part of our journey — your trust and partnership have been instrumental in our growth.' } },
        { type: 'header', data: { text: 'Looking Ahead to {{new_year}}', level: 2 } },
        { type: 'paragraph', data: { text: 'We have exciting plans for the year ahead and cannot wait to share them with you. Here is a preview of what is coming:' } },
        { type: 'list', data: { style: 'unordered', items: ['{{preview_1}}', '{{preview_2}}', '{{preview_3}}'] } },
        { type: 'paragraph', data: { text: 'Here is to new beginnings, ambitious goals, and another year of building great things together.' } },
        { type: 'paragraph', data: { text: 'Warm regards,<br>The Acme Team' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; {{new_year}} Acme Corporation' } },
      ],
    },
  },
  {
    name: 'Diwali Greetings',
    description: 'Festive Diwali greetings with special offer.',
    subjectLine: 'Wishing you a bright and prosperous Diwali',
    categoryIndex: 10,
    status: 'published',
    creatorIndex: 3,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/560x300?text=Happy+Diwali' }, caption: '' } },
        { type: 'header', data: { text: 'Happy Diwali from Acme', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear {{customer.first_name}}, on behalf of the entire Acme team, we wish you and your family a joyous and prosperous Diwali. May this festival of lights bring warmth, happiness, and success to your life and business.' } },
        { type: 'header', data: { text: 'Festive Offer', level: 2 } },
        { type: 'paragraph', data: { text: 'To celebrate the occasion, we are offering <strong>{{diwali.discount}}</strong> on all annual plan upgrades. Use code <strong>DIWALI{{diwali.year}}</strong> at checkout.' } },
        { type: 'button', data: { text: 'Claim Your Festive Discount', url: '{{diwali.offer_url}}' } },
        { type: 'paragraph', data: { text: 'Offer valid until {{diwali.expiry_date}}.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; 2025 Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },
  {
    name: 'End of Year Thank You',
    description: 'Year-end thank you message to loyal customers.',
    subjectLine: 'Thank you for an incredible {{year}}, {{customer.first_name}}',
    categoryIndex: 10,
    status: 'published',
    creatorIndex: 2,
    editorData: {
      blocks: [
        { type: 'image', data: { file: { url: 'https://placehold.co/180x50?text=ACME' }, caption: '' } },
        { type: 'header', data: { text: 'Thank You for {{year}}', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear {{customer.first_name}}, as {{year}} comes to a close, we wanted to take a moment to express our sincere gratitude. Your support has been the driving force behind everything we have accomplished this year.' } },
        { type: 'header', data: { text: 'Your {{year}} with Acme', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['You created <strong>{{recap.templates}}</strong> templates', 'You exported <strong>{{recap.exports}}</strong> emails', 'Your team of <strong>{{recap.members}}</strong> collaborated on {{recap.workspaces}} workspaces', 'You have been an Acme customer for <strong>{{recap.tenure}}</strong>'] } },
        { type: 'paragraph', data: { text: 'We look forward to continuing this journey with you in the new year. Wishing you rest, joy, and a wonderful holiday season.' } },
        { type: 'paragraph', data: { text: 'With gratitude,<br>The Acme Team' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: '&copy; {{year}} Acme Corporation &bull; <a href="{{unsubscribe.url}}">Unsubscribe</a>' } },
      ],
    },
  },

  // ── Internal Communications (cat 11) ────────────────────────
  {
    name: 'Weekly Team Update',
    description: 'Internal weekly standup summary for the team.',
    subjectLine: 'Team Update — Week of {{week.start_date}}',
    categoryIndex: 11,
    status: 'published',
    creatorIndex: 1,
    editorData: {
      blocks: [
        { type: 'header', data: { text: 'Weekly Team Update', level: 1 } },
        { type: 'paragraph', data: { text: 'Hi team, here is a summary of what happened this week and what is planned for next week.' } },
        { type: 'header', data: { text: 'Completed This Week', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{completed_1}}', '{{completed_2}}', '{{completed_3}}', '{{completed_4}}'] } },
        { type: 'header', data: { text: 'In Progress', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{progress_1}} — {{progress_1_owner}}', '{{progress_2}} — {{progress_2_owner}}'] } },
        { type: 'header', data: { text: 'Planned for Next Week', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{planned_1}}', '{{planned_2}}', '{{planned_3}}'] } },
        { type: 'header', data: { text: 'Blockers', level: 2 } },
        { type: 'paragraph', data: { text: '{{blockers.summary}}' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Please update your tasks in the project board before end of day Friday.' } },
      ],
    },
  },
  {
    name: 'Policy Change Notice',
    description: 'Internal notification about policy or process changes.',
    subjectLine: 'Important: Updated {{policy.name}} — Effective {{policy.effective_date}}',
    categoryIndex: 11,
    status: 'published',
    creatorIndex: 0,
    editorData: {
      blocks: [
        { type: 'header', data: { text: 'Policy Update: {{policy.name}}', level: 1 } },
        { type: 'paragraph', data: { text: 'Dear team, please be advised that the <strong>{{policy.name}}</strong> has been updated. The changes will take effect on <strong>{{policy.effective_date}}</strong>.' } },
        { type: 'header', data: { text: 'What Changed', level: 2 } },
        { type: 'paragraph', data: { text: '{{policy.summary}}' } },
        { type: 'header', data: { text: 'Key Changes', level: 2 } },
        { type: 'list', data: { style: 'unordered', items: ['{{change_1}}', '{{change_2}}', '{{change_3}}'] } },
        { type: 'header', data: { text: 'Action Required', level: 2 } },
        { type: 'paragraph', data: { text: '{{policy.action_required}}' } },
        { type: 'button', data: { text: 'Read the Full Policy', url: '{{policy.url}}' } },
        { type: 'paragraph', data: { text: 'If you have questions, please reach out to {{policy.contact}} or your team lead.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'Human Resources &bull; Acme Corporation' } },
      ],
    },
  },
  {
    name: 'Employee Recognition',
    description: 'Celebrates outstanding work from a team member.',
    subjectLine: 'Spotlight: Recognising {{employee.name}} for outstanding work',
    categoryIndex: 11,
    status: 'draft',
    creatorIndex: 2,
    editorData: {
      blocks: [
        { type: 'header', data: { text: 'Employee Spotlight', level: 1 } },
        { type: 'image', data: { file: { url: 'https://placehold.co/200x200?text=Photo' }, caption: '{{employee.name}}, {{employee.role}}' } },
        { type: 'paragraph', data: { text: 'We would like to recognise <strong>{{employee.name}}</strong> from the <strong>{{employee.team}}</strong> team for their outstanding contributions this quarter.' } },
        { type: 'header', data: { text: 'What They Achieved', level: 2 } },
        { type: 'paragraph', data: { text: '{{employee.achievement}}' } },
        { type: 'quote', data: { text: '{{employee.peer_quote}}', caption: '{{employee.peer_name}}, colleague', alignment: 'left' } },
        { type: 'paragraph', data: { text: 'Please join us in congratulating {{employee.first_name}} on this well-deserved recognition.' } },
        { type: 'delimiter', data: {} },
        { type: 'paragraph', data: { text: 'People & Culture &bull; Acme Corporation' } },
      ],
    },
  },
];

async function seedWorkspaceTemplates(
  wsId: mongoose.Types.ObjectId,
  categoryIds: mongoose.Types.ObjectId[],
  userIds: mongoose.Types.ObjectId[],
) {
  console.log('\n┌─────────────────────────────────────────────────┐');
  console.log('│  Step 7/8: Seeding Workspace Templates (40)     │');
  console.log('└─────────────────────────────────────────────────┘');

  const existingCount = await Template.countDocuments({
    workspaceId: wsId,
    isPredefined: false,
  });
  if (existingCount > 0) {
    console.log(`  ⏭  Workspace templates already seeded (${existingCount} found), skipping...`);
    return;
  }

  const creators = ['Sai Chandra', 'Sarah Mitchell', 'James Parker', 'Priya Sharma'];

  let created = 0;
  for (const tpl of WORKSPACE_TEMPLATES) {
    const slug = await uniqueSlug(tpl.name, async (s) =>
      !!(await Template.findOne({ workspaceId: wsId, slug: s })),
    );

    console.log(`  ⏳ [${created + 1}/${WORKSPACE_TEMPLATES.length}] Compiling: ${tpl.name}...`);
    const compiled = compileTemplate(tpl.editorData);

    await Template.create({
      workspaceId: wsId,
      categoryId: categoryIds[tpl.categoryIndex],
      createdBy: userIds[tpl.creatorIndex],
      name: tpl.name,
      slug,
      description: tpl.description,
      subjectLine: tpl.subjectLine,
      editorData: tpl.editorData,
      compiledEjs: compiled.compiledEjs,
      compiledMjml: compiled.compiledMjml,
      compiledHtml: compiled.compiledHtml,
      variables: compiled.variables,
      status: tpl.status,
      isPredefined: false,
      version: 1,
      exportCount: Math.floor(Math.random() * 30),
    });

    created++;
    console.log(`  ✅ [${created}/${WORKSPACE_TEMPLATES.length}] ${tpl.name} (${tpl.status}, by ${creators[tpl.creatorIndex]})`);
  }

  console.log(`  ✅ Done — ${created} workspace templates seeded.`);
}

// ═══════════════════════════════════════════════════════════════════
// 8. ACTIVITY LOGS (MongoDB)
// ═══════════════════════════════════════════════════════════════════

async function seedActivityLogs(
  wsId: mongoose.Types.ObjectId,
  userIds: mongoose.Types.ObjectId[],
) {
  console.log('\n┌─────────────────────────────────────────────────┐');
  console.log('│  Step 8/8: Seeding Activity Logs                │');
  console.log('└─────────────────────────────────────────────────┘');

  const existingCount = await ActivityLog.countDocuments({ workspaceId: wsId });
  if (existingCount > 0) {
    console.log(`  ⏭  Activity logs already seeded (${existingCount} found), skipping...`);
    return;
  }

  const actions = [
    { action: 'workspace.created', userId: userIds[0], metadata: { name: 'Acme Corporation' } },
    { action: 'member.invited', userId: userIds[0], metadata: { email: 'sarah@mailcraft.app', role: 'admin' } },
    { action: 'member.invited', userId: userIds[0], metadata: { email: 'james@mailcraft.app', role: 'manager' } },
    { action: 'member.invited', userId: userIds[1], metadata: { email: 'priya@mailcraft.app', role: 'manager' } },
    { action: 'template.created', userId: userIds[0], metadata: { name: 'New Customer Welcome' } },
    { action: 'template.created', userId: userIds[1], metadata: { name: 'Weekly Product Digest' } },
    { action: 'template.created', userId: userIds[2], metadata: { name: 'Onboarding Day 3' } },
    { action: 'template.exported', userId: userIds[1], metadata: { name: 'Invoice & Payment Receipt', format: 'html' } },
    { action: 'template.exported', userId: userIds[3], metadata: { name: 'Webinar Registration', format: 'mjml' } },
    { action: 'workspace.updated', userId: userIds[0], metadata: { field: 'brandColor', value: '#2563EB' } },
    { action: 'category.created', userId: userIds[0], metadata: { name: 'Welcome & Onboarding' } },
    { action: 'category.created', userId: userIds[1], metadata: { name: 'Newsletters' } },
    { action: 'template.duplicated', userId: userIds[2], metadata: { name: 'New Customer Welcome', newName: 'New Customer Welcome (Copy)' } },
    { action: 'subscription.upgraded', userId: userIds[0], metadata: { from: 'free', to: 'pro' } },
    { action: 'template.created', userId: userIds[3], metadata: { name: 'End of Quarter Sale' } },
  ];

  console.log(`  ⏳ Inserting ${actions.length} activity log entries...`);

  const now = Date.now();
  const logs = actions.map((a, i) => ({
    workspaceId: wsId,
    userId: a.userId,
    action: a.action,
    metadata: a.metadata,
    createdAt: new Date(now - (actions.length - i) * 2 * 60 * 60 * 1000),
  }));

  await ActivityLog.insertMany(logs);
  console.log(`  ✅ Done — ${logs.length} activity logs seeded.`);
}

// ═══════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════

async function main() {
  const startTime = Date.now();

  console.log('\n╔═════════════════════════════════════════════════╗');
  console.log('║        MAILCRAFT SEED SCRIPT                    ║');
  console.log('╚═════════════════════════════════════════════════╝');

  console.log('\n⏳ Connecting to PostgreSQL (Neon)...');
  await connectPostgres();
  console.log('✅ PostgreSQL connected.');

  console.log('\n⏳ Connecting to MongoDB...');
  await connectMongo();
  console.log('✅ MongoDB connected.');

  // Existing seeds
  await seedSuperAdmin();
  await seedGlobalBlocks();
  await seedPredefinedTemplates();

  // New seeds
  const userIds = await seedDemoUsers();
  const wsId = await seedDemoWorkspace(userIds);
  const categoryIds = await seedCategories(wsId);
  await seedWorkspaceTemplates(wsId, categoryIds, userIds);
  await seedActivityLogs(wsId, userIds);

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log('\n╔═════════════════════════════════════════════════╗');
  console.log('║        SEED COMPLETE                            ║');
  console.log('╠═════════════════════════════════════════════════╣');
  console.log(`║  Total time: ${elapsed}s`);
  console.log('║  1 Super Admin (PostgreSQL)');
  console.log('║  16 Global Blocks');
  console.log('║  5 Predefined Templates');
  console.log('║  4 Demo Users');
  console.log('║  1 Workspace + Subscription + 4 Members');
  console.log('║  12 Categories');
  console.log('║  40 Workspace Templates');
  console.log('║  15 Activity Logs');
  console.log('╚═════════════════════════════════════════════════╝\n');

  process.exit(0);
}

main().catch((err) => {
  console.error('\n❌ SEED SCRIPT FAILED:');
  console.error(err);
  process.exit(1);
});
