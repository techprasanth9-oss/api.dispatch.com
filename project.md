# Mailix — Product & Architecture Knowledge Base

## For Claude Code · Pre-Build Context Document

---

# PART 1: WHAT IS THIS PRODUCT

## The One-Liner

Mailix is an email infrastructure platform where businesses design email templates visually, manage variables, and either copy the code or send emails directly through APIs — with the ability to plug in any email service provider.

## Why It Sells

**Phase 1 sells the editor.** Businesses design templates, manage them across teams, and copy production-ready EJS or HTML. Think Stripo/Beefree but self-hostable, developer-friendly, and built for teams that want code output — not another drag-and-drop-only SaaS.

**Phase 2 sells the infrastructure.** The same templates now power actual email sending via API. Businesses generate API keys, hit our endpoints with recipient data, and we render + deliver the email through their chosen ESP (Resend, Brevo, SendGrid, SES, SMTP, or our built-in). This is where the money is — recurring revenue from email volume.

**The combination is the moat.** Design templates → use them instantly via API → switch ESPs without changing a single template → see analytics on everything. No competitor does all four cleanly.

---

# PART 2: USER & ACCESS MODEL

## Three Levels of Users

Think of this as three completely different experiences:

### 1. SUPER_ADMIN (Platform Level — That's Us)

This is the Mailix team. We don't interact with workspaces. We see:

- Every workspace, who owns it, what plan they're on
- Revenue: who paid, how much, when, active vs churned
- Usage: total templates, total exports, total emails sent (Phase 2)
- Which workspaces are hitting limits (upgrade opportunity)
- Which workspaces are inactive (churn risk)
- Ability to suspend/unsuspend workspaces
- Manage predefined templates that appear for all workspaces
- System health: queue depths, error rates, ESP status

**SUPER_ADMIN has a completely separate login** — not through the regular app. Think of it as a lightweight admin panel (like a `/admin` route) with its own auth (can even be email+password, not OTP).

**SUPER_ADMIN cannot see template content.** They see metadata (counts, usage, plans) but not the actual template designs. Privacy matters.

### 2. ADMIN (Workspace Level — The Customer)

This is the person who created the workspace (the OWNER) and anyone they promote to ADMIN. They experience the full product:

- **Own workspace settings**: name, logo, branding, billing
- **Manage members**: invite people, assign roles, remove people
- **Full template access**: create, edit, delete, export, duplicate
- **Category management**: organize templates
- **View analytics**: usage dashboards, export counts, member activity
- **Billing**: upgrade, downgrade, manage payment method
- **Phase 2**: manage API keys, configure ESP, view email logs

The **OWNER** is a special ADMIN — the one who created the workspace. The OWNER:

- Cannot be removed by other ADMINs
- Can only be removed by SUPER_ADMIN (edge case: account closure)
- Can transfer ownership to another ADMIN
- Is the default billing contact

**Other ADMINs** can do everything the OWNER can except:

- Cannot delete the workspace
- Cannot remove the OWNER
- Cannot transfer ownership

### 3. MANAGER (Workspace Level — The Team Member)

Managers are the operators. They work with the data daily but don't manage people:

- **Full template access**: create, edit, delete, export, duplicate
- **Category management**: create, edit, organize
- **View their own activity logs**
- **Use all template features**: preview, export, copy code
- **Phase 2**: use API keys (but not create/revoke them), trigger sends

**What MANAGER cannot do:**

- Invite or remove members
- Change anyone's role
- Access billing
- Delete the workspace
- View full workspace analytics (only their own activity)

### Summary Matrix

```
Action                          SUPER_ADMIN    OWNER    ADMIN    MANAGER
─────────────────────────────────────────────────────────────────────────
Platform analytics                  ✅          ❌        ❌        ❌
Manage predefined templates         ✅          ❌        ❌        ❌
Suspend workspaces                  ✅          ❌        ❌        ❌

Workspace settings                  ❌          ✅        ✅        ❌
Delete workspace                    ✅          ✅        ❌        ❌
Transfer ownership                  ❌          ✅        ❌        ❌

Invite members                      ❌          ✅        ✅        ❌
Remove members                      ❌          ✅        ✅*       ❌
Change roles                        ❌          ✅        ✅*       ❌
Remove OWNER                        ✅          ❌        ❌        ❌

Templates (CRUD + export)           ❌          ✅        ✅        ✅
Categories (CRUD)                   ❌          ✅        ✅        ✅
View workspace analytics            ❌          ✅        ✅        ❌
View own activity                   ❌          ✅        ✅        ✅

Billing                             ❌          ✅        ❌        ❌

Phase 2: Manage API keys            ❌          ✅        ✅        ❌
Phase 2: Use API keys               ❌          ✅        ✅        ✅
Phase 2: Configure ESP              ❌          ✅        ✅        ❌
Phase 2: View email logs            ❌          ✅        ✅        ✅

* ADMIN can manage members but cannot touch the OWNER
```

---

## Workspace Membership — How It Works

**A user is just an email.** When they first sign up, they create their identity (name, email). That identity can then exist in many workspaces with different roles.

### Scenario: Sai's Journey

1. **Sai signs up** → creates account with email `sai@example.com`
2. **Creates "Acme Corp" workspace** → Sai is automatically OWNER
3. **Invites raj@example.com as ADMIN** → Raj gets an invite email
4. **Invites priya@example.com as MANAGER** → Priya gets invite
5. **Raj accepts** → Raj can now manage Acme Corp (except billing, removing Sai)
6. **Priya accepts** → Priya can create/edit templates but can't manage users

Now separately: 7. **Raj also creates "Beta Labs" workspace** → Raj is OWNER of Beta Labs 8. **Raj invites sai@example.com as MANAGER in Beta Labs** → Sai is now MANAGER there

**Result**: Sai is OWNER of Acme Corp and MANAGER of Beta Labs. Same person, different roles, completely separate data.

### Workspace Switching

When Sai logs in, they see a workspace selector showing:

- Acme Corp (Owner)
- Beta Labs (Manager)

Everything is scoped to the selected workspace. Templates, categories, members, analytics, billing — all workspace-specific. No data crosses workspace boundaries.

### Invite Flow

```
ADMIN/OWNER clicks "Invite Member"
  → Enters email + selects role (ADMIN or MANAGER)
  → System creates a pending membership with invite token
  → System sends invite email with link

Invitee clicks link:
  → If they have a Mailix account → link to workspace, status = active
  → If they DON'T have an account → redirect to registration, then auto-link

Invite expires after 7 days. Can be resent.
```

---

# PART 3: MODULE-BY-MODULE CONCEPTUAL BREAKDOWN

## Module: Authentication

### What Happens

No passwords anywhere. Everything is OTP-based.

**Login/Register flow:**

```
User enters email
  → We check: does this email exist in our system?
  → Either way, send a 6-digit OTP to the email
  → User enters OTP
  → We verify it
  → If existing user: log them in (issue tokens)
  → If new user: show registration form (name, workspace name)
     → On submit: create user + workspace + membership + free subscription
     → Log them in
```

**Why OTP over passwords:**

- Zero password storage liability
- No "forgot password" flow needed
- Faster onboarding (one field to start)
- Selling point: "No passwords to remember"

**Tokens:**

- Access token: JWT, 15 minutes, contains userId
- Refresh token: opaque UUID, 7 days, stored in Redis
- On refresh: rotate both tokens (old refresh becomes invalid)

**OTP Rules:**

- 6 digits, valid for 5 minutes
- Max 3 wrong attempts per OTP
- Max 5 OTP sends per email per hour (rate limit)
- OTP is bcrypt-hashed before storage (never stored in plaintext)
- After verification, OTP record is deleted

**SUPER_ADMIN auth** is separate — can be basic email+password with its own User model or even hardcoded credentials for v1. Keep it simple, isolated, and don't mix it with the customer auth flow.

---

## Module: Workspaces

### What a Workspace Represents

A workspace IS the company/team. It's the billing unit, the data boundary, and the collaboration space.

### What's Stored

Just what matters:

- Name ("Acme Corp")
- Slug (auto-generated, URL-safe: "acme-corp")
- Logo (optional, uploaded to S3)
- Brand color + font (used as defaults when rendering templates)
- Plan info (which plan, what limits, current usage)
- Status (active/suspended)
- Who owns it

### Workspace Lifecycle

```
CREATE → User signs up, workspace created alongside
       → Or existing user creates additional workspace (plan permitting)

USE    → Members create templates, categories, export code

UPGRADE → Owner goes to billing, upgrades plan
        → Limits increase immediately

SUSPEND → SUPER_ADMIN suspends (non-payment, abuse)
        → All API access stops, but data is preserved
        → Members see "workspace suspended" message

DELETE  → Only OWNER or SUPER_ADMIN
       → Soft delete: data retained 30 days, then purged
       → All members lose access immediately
```

### What Users See in the Dashboard

When a user enters a workspace, they should immediately see:

- Total templates (and how many of their limit they've used)
- Templates by category (quick visual breakdown)
- Recent activity (last 10 actions by any member)
- Export count this month (and limit)
- Quick actions: "New Template", "Browse Blocks"

---

## Module: Categories

### Purpose

Just organization. Categories let teams group templates by use case.

### Default Categories (Seeded on Workspace Creation)

- Transactional
- Marketing
- Onboarding
- Notification

Users can rename, reorder, add new ones, or delete them. Deleting a category doesn't delete its templates — they become "uncategorized."

### Keep It Simple

A category is just: name, slug, sort order, workspace it belongs to. Nothing else. No colors, no icons, no descriptions for now. If users ask for those, it's a 5-minute addition later. Ship lean.

---

## Module: Templates (THE CORE)

### What a Template Is

A template has two identities:

1. **The design** — Editor.js JSON. This is what the user interacts with in the editor. It's a structured list of blocks: headings, paragraphs, images, buttons, dividers, etc.

2. **The output** — Compiled EJS or HTML. This is what the user copies and uses in their mail system.

### How Editor.js Data Works

Editor.js produces JSON like:

```json
{
  "blocks": [
    {
      "type": "header",
      "data": { "text": "Welcome {{user.name}}", "level": 2 }
    },
    {
      "type": "paragraph",
      "data": { "text": "Your order <b>{{order.id}}</b> is confirmed." }
    },
    { "type": "image", "data": { "url": "https://cdn.example.com/hero.png" } },
    {
      "type": "button",
      "data": { "text": "View Order", "url": "{{order.url}}" }
    }
  ]
}
```

### Variable System

Variables are the selling point. They look like `{{variable.name}}` in the editor.

**How they work:**

1. User types `{{user.firstName}}` anywhere in template text
2. Frontend shows it as a colored chip (visual indicator)
3. Backend parses all `{{...}}` patterns and extracts them
4. Backend stores the extracted variables as metadata:
   ```json
   [
     {
       "slug": "user.firstName",
       "name": "First Name",
       "type": "string",
       "defaultValue": ""
     },
     {
       "slug": "order.id",
       "name": "Order ID",
       "type": "string",
       "defaultValue": ""
     }
   ]
   ```
5. This variable list powers:
   - The variable panel in the editor (shows all variables used)
   - The preview feature (user enters test values, sees rendered output)
   - Phase 2: API validation (incoming payloads must include required variables)

### Storage Strategy

**Editor.js JSON → store directly in MongoDB as a BSON object inside the template document.**

Why:

- Typical template JSON is 5-50KB (well under MongoDB's 16MB doc limit)
- Single read loads everything — no joins, no extra queries
- Atomic saves — no partial save bugs
- MongoDB can index inside the JSON if needed later

**Should we also store the compiled output?** Yes, cache it:

- `compiledEjs` — the EJS template string (what users copy for Node.js usage)
- `compiledHtml` — the MJML-compiled responsive HTML (what users copy for direct use)

**When does compilation happen?**

- Option A: Compile on every save (synchronous) — fine for small templates
- Option B: Compile via RabbitMQ job (async) — better for large templates
- Recommendation: **Compile synchronously on save for Phase 1.** It's simpler, the template sizes won't be an issue, and the user gets instant feedback. Move to async in Phase 2 when bulk operations exist.

**What about just compiling on the frontend?**

The user asked about this. It's valid for the EJS conversion — the frontend can generate EJS from Editor.js blocks since it already has the JSON. But:

- MJML compilation requires a Node.js library (`mjml`). Can't run in browser.
- Having the backend compile ensures consistency — everyone gets the same output.
- Phase 2's API sending needs the backend to compile anyway.

**Decision: Frontend can do a quick EJS preview for instant feedback. Backend is the source of truth for compiled outputs (both EJS and MJML/HTML).**

### Export Flow

User clicks "Export" → chooses format:

- **EJS**: Gets the template with `<%= user.firstName %>` syntax. Ready to use with any Node.js `ejs.render()` call.
- **HTML (via MJML)**: Gets responsive, email-client-compatible HTML with `{{user.firstName}}` placeholders. Ready to find-and-replace or use with any templating engine.
- **MJML Source**: Gets the raw MJML. For users who want to modify the MJML directly.

Each export increments the workspace's monthly export counter (used for billing limits).

### Preview Flow

User clicks "Preview" → enters test data for variables:

```json
{ "user.firstName": "Sai", "order.id": "ORD-12345", "order.url": "https://..." }
```

Backend runs `ejs.render(compiledEjs, data)` → returns fully rendered HTML. Frontend displays it in an iframe.

### Duplicate Flow

User clicks "Duplicate" on any template → creates a new template with:

- Name: "{original} (Copy)"
- Same editor data, same compiled outputs
- New slug, version reset to 1, export count reset to 0
- Created by the current user

### Template States

Just two: **draft** and **published**. Keep it simple.

- Draft: work in progress, only visible in the workspace
- Published: ready for use, shows up in Phase 2's API template selection

---

## Module: Predefined Templates

### What They Are

Templates created by SUPER_ADMIN that appear in EVERY workspace as starting points. Think of them as a "template gallery" or "starter kit."

### How They Work

- SUPER_ADMIN creates templates through the admin panel
- These are tagged by category (same categories: Transactional, Marketing, etc.)
- When a workspace user browses templates, they see a "Templates" tab (theirs) and a "Gallery" tab (predefined)
- User clicks "Use This Template" → it gets **duplicated** into their workspace as a regular template they can edit freely
- The predefined template is never modified — it's read-only for workspace users

### Why This Sells

- New users see value immediately (they're not staring at a blank editor)
- Reduces time-to-first-template from 30 minutes to 2 minutes
- Categories like "Welcome Email", "Password Reset", "Order Confirmation", "Newsletter" cover 80% of use cases
- Users can customize the copy and variables to match their brand

### Storage

Predefined templates live in the same `templates` collection (or a separate one if cleaner) with a flag like `isPredefined: true` and no `workspaceId`. They're global.

---

## Module: Predefined Blocks

### Separate from Predefined Templates

Blocks are reusable **pieces** of templates — a header, a footer, a CTA button section, a social links bar.

### How They Work

- SUPER_ADMIN creates blocks through admin panel
- Categorized: header, footer, hero, cta, content, social, divider
- Workspace users see these in the editor's block inserter
- Clicking "Insert Block" copies the block's Editor.js JSON into the current template
- Once inserted, it's just regular template content — user can edit freely
- Workspaces can also create their OWN reusable blocks (workspace-scoped)

### Why Both Blocks AND Templates?

- Predefined **templates** = complete emails (subject line, full layout, all blocks)
- Predefined **blocks** = building pieces (just the header, just the footer)
- Users combine blocks to create custom templates quickly
- Example: Pick "Minimal Header" block + write custom content + pick "Social Footer" block = done

---

## Module: Activity Logs

### What to Log (Important)

```
CRITICAL (always log):
  - template.exported     → Which template, by whom, which format (EJS/HTML/MJML)
  - template.created      → Who created what
  - template.deleted      → Who deleted what (for audit trail)
  - member.invited        → Who invited whom with what role
  - member.removed        → Who removed whom
  - billing.upgraded      → Plan change
  - billing.cancelled     → Cancellation
  - workspace.created     → New workspace
  - Phase 2: email.sent   → Which template, to whom, via which ESP

USEFUL (log if easy):
  - template.updated      → Content changes (but don't store the diff, just the fact)
  - template.duplicated   → Clone events
  - category.created      → New categories
  - member.role_changed   → Role updates

SKIP (not worth the storage):
  - template.viewed       → Too noisy, every page load
  - template.previewed    → Nice to have but not essential
  - category.reordered    → Nobody cares
  - user.logged_in        → Track via lastLoginAt on user, not in logs
```

### Log Structure

Every log entry is: **who** did **what** to **which thing** in **which workspace** at **when**. Plus a flexible metadata bag for format-specific details.

### Retention

90 days for workspace-level logs. Use MongoDB TTL index — logs auto-delete after 90 days. No cleanup job needed.

For SUPER_ADMIN platform logs (billing events, workspace suspensions) → keep indefinitely.

---

## Module: Analytics

### For ADMIN (Workspace Analytics)

This is the workspace dashboard. What the workspace owner sees:

**Template Usage**

- Total templates (with plan limit context: "23 of 100")
- Templates by category (pie chart or bar)
- Most exported templates (top 5 by export count)
- Most recently edited templates
- Templates with zero exports (unused — maybe delete them?)

**Export Activity**

- Exports this month (with limit: "142 of 500")
- Exports over time (line chart: last 30 days, daily)
- Export by format: how many EJS vs MJML vs HTML

**Team Activity**

- Active members this week
- Actions per member (who's doing the most work)
- Recent activity feed (last 20 actions)

**Phase 2 additions:**

- Emails sent this month
- Delivery rate, open rate, bounce rate
- Top templates by send volume
- ESP usage breakdown

### For SUPER_ADMIN (Platform Analytics)

This is the business dashboard. What we (the Mailix team) see:

**Revenue**

- MRR (Monthly Recurring Revenue)
- Total active subscriptions by plan (free: 340, pro: 45, business: 12)
- Revenue trend (line chart: last 12 months)
- Recent payments (last 20)
- Failed payments (needs attention)
- Churn: cancelled subscriptions this month

**Usage**

- Total workspaces (active / suspended / deleted)
- Total users
- Total templates across all workspaces
- Total exports this month (platform-wide)
- Workspaces approaching limits (upgrade opportunities!)
- Workspaces with zero activity in 30 days (churn risk!)

**Phase 2 additions:**

- Total emails sent (platform-wide)
- ESP distribution: how many workspaces use Resend vs SES vs SendGrid etc.
- API key count and API call volume
- Queue health: pending jobs, failed jobs, processing time

### How Analytics Data Is Generated

**Don't build a separate analytics database for Phase 1.** Derive everything from existing data:

- Template counts → `db.templates.countDocuments({ workspaceId, status: 'published' })`
- Export counts → already tracked on template (`exportCount`) and workspace (`exportsUsed`)
- Activity feed → query `activity_logs` collection
- Member activity → aggregate `activity_logs` by `userId`
- Revenue → aggregate `payment_events`
- Usage by workspace → aggregate `templates` grouped by `workspaceId`

For the dashboard, build **aggregation endpoints** that compute these on the fly. Cache the results in Redis for 5 minutes (dashboard data doesn't need to be real-time).

**Phase 2 will need more serious analytics** (email delivery tracking, open rates). At that point, consider a dedicated analytics pipeline (event stream → Redis → periodic aggregation). But don't over-engineer Phase 1.

---

## Module: Billing & Payments

### Plans

```
FREE        ₹0/mo       10 templates   2 members   50 exports/mo
PRO         ₹999/mo     100 templates  5 members   500 exports/mo
BUSINESS    ₹2,999/mo   Unlimited      15 members  Unlimited exports

Phase 2 addition:
PAY-AS-YOU-GO   Base fee + per-email pricing
                ₹499/mo base + ₹0.10 per email (first 10,000)
                                ₹0.05 per email (10,001 - 100,000)
                                ₹0.02 per email (100,001+)
```

### How Billing Works

1. Every workspace starts on FREE
2. OWNER clicks "Upgrade" → selects plan → Razorpay checkout opens
3. Payment succeeds → webhook confirms → subscription activates
4. Workspace limits update immediately
5. Subscription auto-renews monthly/yearly
6. If payment fails → status goes to `past_due` → 3-day grace period → then suspended

### Plan Enforcement

Don't enforce at the database level. Enforce at the **service level**:

```
Before creating a template:
  → Count templates in workspace
  → If count >= workspace.maxTemplates AND maxTemplates !== -1
  → Return error: PLAN_LIMIT with message "Upgrade to create more templates"

Before inviting a member:
  → Count active members
  → If count >= workspace.maxMembers
  → Return error: PLAN_LIMIT

Before exporting:
  → Check workspace.exportsUsed < workspace.maxExportsMo
  → If over → Return error: EXPORT_LIMIT
```

Limits are denormalized onto the workspace document (copied from the plan config when subscription changes). This avoids a plan lookup on every request.

### Plan Config — Hardcoded Constant

Three plans don't need a database table. Store as a TypeScript constant:

```typescript
export const PLANS = {
  free: {
    name: "Free",
    monthly: 0,
    yearly: 0,
    maxTemplates: 10,
    maxMembers: 2,
    maxExports: 50,
  },
  pro: {
    name: "Pro",
    monthly: 99900,
    yearly: 999900,
    maxTemplates: 100,
    maxMembers: 5,
    maxExports: 500,
  },
  business: {
    name: "Business",
    monthly: 299900,
    yearly: 2999900,
    maxTemplates: -1,
    maxMembers: 15,
    maxExports: -1,
  },
};
```

Change it in code, deploy, done. No admin panel needed for plan management in Phase 1.

---

# PART 4: PHASE 2 CONCEPTUAL DESIGN

Build Phase 1 with these in mind. Don't implement them yet, but don't make decisions that block them.

## API Keys

**Concept**: Workspace generates API keys to programmatically render and send emails.

```
Workspace ADMIN creates an API key
  → System generates: mk_live_xxxxxxxxxxxxxxxxxxxx (or mk_test_ for sandbox)
  → Key is shown ONCE (like Stripe), stored as hash in DB
  → Key is scoped to workspace
  → Key has optional restrictions: rate limit, allowed IPs, allowed templates

API call:
  POST https://api.mailix.io/v1/send
  Headers: Authorization: Bearer mk_live_xxxxx
  Body: {
    "template": "welcome-email",          // template slug
    "to": "customer@example.com",
    "variables": {
      "user.firstName": "Sai",
      "order.id": "ORD-12345"
    }
  }

What happens:
  → Validate API key → resolve workspace
  → Find template by slug in workspace
  → Render template with variables (EJS render)
  → Send via workspace's configured ESP
  → Log the send event
  → Return { messageId, status: "queued" }
```

### Why Postgres for API Keys & ESP Credentials (Phase 2)

The user specifically requested Postgres for sensitive credentials. This makes sense:

- API keys and ESP credentials (SendGrid API key, SES access keys, SMTP passwords) are **high-security data**
- Postgres offers **row-level encryption** and **pgcrypto** extension
- Easier to enforce **strict access patterns** compared to MongoDB
- Audit trail with Postgres triggers
- Can use **Vault** or **AWS KMS** for key management, with Postgres storing encrypted references

**Architecture**: MongoDB remains the primary database for everything (users, workspaces, templates). Postgres is ONLY for:

- API keys (hashed)
- ESP credentials (encrypted with AES-256, key from env/KMS)
- ESP configurations (which provider, what settings)

This separation means a compromise of MongoDB doesn't expose ESP credentials, and vice versa.

## ESP Switching (Email Service Provider)

**Concept**: Each workspace configures their own ESP. They can also use Mailix's built-in ESP.

```
Supported ESPs:
  1. Mailix Built-in (Resend under the hood — our default)
  2. Resend (user's own account)
  3. Brevo (SendinBlue)
  4. SendGrid
  5. Amazon SES
  6. SMTP (generic — works with anything)
```

**ESP Adapter Pattern** (design this from day 1):

```typescript
// The interface every ESP adapter implements
interface EmailProvider {
  send(options: {
    to: string | string[];
    from: string;
    subject: string;
    html: string;
    replyTo?: string;
    tags?: Record<string, string>;
  }): Promise<{ messageId: string; status: string }>;

  validateCredentials(): Promise<boolean>;
}

// Implementations:
class ResendProvider implements EmailProvider { ... }
class BrevoProvider implements EmailProvider { ... }
class SendGridProvider implements EmailProvider { ... }
class SESProvider implements EmailProvider { ... }
class SMTPProvider implements EmailProvider { ... }
```

In Phase 1, we only need ONE adapter (Resend — for OTP emails). But building against this interface means Phase 2 is just adding more adapters, not refactoring.

**Credentials Storage**:

```
Workspace configures ESP:
  → ADMIN goes to Settings → Email Provider
  → Selects "SendGrid"
  → Enters API key
  → System validates the key (makes a test API call)
  → If valid: encrypt with AES-256, store in Postgres
  → If invalid: show error, don't save

When sending email:
  → Load workspace's ESP config from Postgres
  → Decrypt credentials
  → Instantiate the right adapter
  → Send
  → Log result
```

## Bulk Sending

```
POST /v1/send/bulk
Body: {
  "template": "welcome-email",
  "recipients": [
    { "to": "user1@example.com", "variables": { "user.firstName": "Sai" } },
    { "to": "user2@example.com", "variables": { "user.firstName": "Raj" } },
    ... // up to 10,000 per request
  ]
}

What happens:
  → Validate API key
  → Validate template exists
  → Validate all recipients have required variables
  → Create a "batch" record
  → Push individual send jobs to RabbitMQ
  → Return { batchId, totalRecipients, status: "processing" }

User can check status:
  GET /v1/batches/:batchId
  → { total: 5000, sent: 3200, failed: 12, pending: 1788 }
```

## Extended Logs (Phase 2)

Phase 1 logs are action logs (who did what). Phase 2 adds **email delivery logs**:

```
Email Log Entry:
  → workspaceId
  → templateId, templateName
  → recipient email
  → subject
  → ESP used (resend, sendgrid, etc.)
  → status: queued → sent → delivered → opened → clicked → bounced → complained
  → timestamps for each status change
  → messageId (from ESP)
  → ESP response metadata

Status flow:
  QUEUED → SENT → DELIVERED → OPENED → CLICKED
                → BOUNCED (hard/soft)
                → COMPLAINED (spam report)
                → FAILED (ESP error)
```

Webhook handlers from each ESP update the status. This is the foundation for Phase 2 analytics.

## Extended Analytics (Phase 2)

On top of Phase 1 analytics, add:

**Email Performance (Workspace Level)**

- Sent / Delivered / Opened / Clicked / Bounced rates
- Performance by template (which templates have best open rates)
- Performance over time (daily/weekly trends)
- ESP performance comparison (if workspace uses multiple ESPs)

**Email Performance (SUPER_ADMIN Level)**

- Platform-wide email volume
- Delivery rates by ESP
- Top sending workspaces
- Revenue per email (total revenue / total emails)

## Scheduled Emails (Phase 2)

```
POST /v1/send
Body: {
  "template": "reminder-email",
  "to": "user@example.com",
  "variables": { ... },
  "scheduledAt": "2025-03-15T09:00:00Z"    // ← the magic field
}

What happens:
  → Validate everything
  → Instead of immediate queue, store in a "scheduled_emails" collection
  → A cron job (or RabbitMQ delayed message) checks every minute
  → When scheduledAt <= now, move to send queue
  → Rest of the flow is identical
```

---

# PART 5: TECHNICAL STACK DECISIONS

## Stack

```
Runtime           Node.js 20+
Framework         Hono.js (TypeScript)
Primary DB        MongoDB + Mongoose ODM
Secure DB         PostgreSQL (Phase 2: API keys, ESP credentials)
Cache             Redis
Queue             RabbitMQ
Auth              Custom OTP → JWT
Validation        Zod 4 (with compatibility wrapper if needed)
Payments          Razorpay (primary) / Stripe (secondary)
File Storage      S3-compatible (AWS S3 / MinIO for local dev)
Email (OTP)       Resend (Phase 1) — swappable via adapter pattern
Logging           Pino (structured JSON)
```

## Why Each Choice

**MongoDB for primary data**: Templates are JSON documents. Editor.js output is JSON. MongoDB stores this natively without serialization overhead. The many-to-many user-workspace relationship works cleanly with a junction collection. Schema flexibility means we can add fields without migrations.

**PostgreSQL for credentials (Phase 2)**: Strict schema enforcement for security-critical data. pgcrypto for field-level encryption. Row-level security policies. Proper foreign key constraints on API key → workspace relationships. This isn't about preference — it's about not storing SendGrid API keys in the same database as template thumbnails.

**Redis**: Three uses — OTP storage (TTL), refresh token storage (TTL), rate limiting counters (sliding window). All ephemeral data that Redis excels at. Phase 2 adds: API key cache, analytics aggregation cache.

**RabbitMQ**: Phase 1: email sending (OTP), template compilation (if async). Phase 2: this becomes the backbone — bulk email processing, ESP delivery, webhook event processing. RabbitMQ's acknowledgment model, dead letter exchanges, and retry mechanisms are essential for reliable email delivery.

**Zod 4**: The user specifically requested Zod 4 with compatibility considerations. If `@hono/zod-validator` doesn't support Zod 4 yet, create a thin wrapper:

```typescript
// utils/validator.ts
// Wrapper that bridges @hono/zod-validator with Zod 4
// If @hono/zod-validator supports Zod 4 natively, use it directly
// Otherwise, use Hono's built-in validator with manual Zod parsing
```

## Key Architectural Patterns

**1. Module Pattern** — Each feature is a self-contained module with its own routes, controller, service, schema, and model. Modules communicate through service imports, never direct model access across modules.

**2. Workspace Scoping** — Every query that touches workspace data includes `workspaceId` in the filter. This is enforced by the workspace middleware injecting context, and services always using it. A developer cannot accidentally query cross-workspace.

**3. ESP Adapter Pattern** — Email sending goes through an interface. Phase 1 has one adapter (Resend). Phase 2 adds more. The calling code never knows which ESP is being used.

**4. Service → Controller Separation** — Controllers handle HTTP (parse request, call service, format response). Services handle business logic (validation, data access, computation). Services are reusable — Phase 2's API endpoints can call the same template.service that the web app uses.

**5. Event Logging** — Services emit log events after mutations (create, update, delete, export). This is a function call, not an event bus (keep it simple). The log service writes to MongoDB. Phase 2 can optionally pipe these to an event stream.

---

# PART 6: PHASE BOUNDARY — WHAT TO BUILD WHEN

## Phase 1: Build & Ship

```
✅ Auth (OTP login, registration, JWT tokens)
✅ User profile (name, email, avatar)
✅ Workspaces (CRUD, branding, settings)
✅ Workspace members (invite, remove, role assignment)
✅ RBAC (OWNER, ADMIN, MANAGER)
✅ SUPER_ADMIN panel (workspace list, usage, predefined template management)
✅ Categories (CRUD, workspace-scoped)
✅ Templates (CRUD, Editor.js storage, compile, export EJS/MJML/HTML, preview, duplicate)
✅ Predefined templates (SUPER_ADMIN creates, users can copy into workspace)
✅ Predefined blocks (SUPER_ADMIN creates, users insert into templates)
✅ Workspace blocks (users create their own reusable blocks)
✅ Variable extraction & management
✅ Activity logs (important actions, 90-day retention)
✅ Workspace analytics (template usage, export counts, member activity)
✅ SUPER_ADMIN analytics (revenue, workspace usage, plan distribution)
✅ Billing (Razorpay, plan upgrade/downgrade/cancel, webhooks)
✅ Asset uploads (images for templates, S3)
✅ Email sending for OTP (via Resend, using adapter pattern)
✅ RabbitMQ for OTP emails
✅ Rate limiting
✅ Seed data (predefined templates, predefined blocks, plans)
```

## Phase 2: Scale & Monetize

```
🔮 API key generation & management
🔮 Send email API (single + bulk)
🔮 ESP switching (Resend, Brevo, SendGrid, SES, SMTP)
🔮 PostgreSQL setup for credentials
🔮 ESP credential encryption & storage
🔮 Bulk sending via RabbitMQ
🔮 Email delivery tracking (sent, delivered, opened, bounced)
🔮 Webhook handlers for each ESP (delivery status)
🔮 Extended email logs
🔮 Extended analytics (email performance)
🔮 Scheduled emails
🔮 Pay-as-you-go billing model
🔮 API rate limiting (per key)
🔮 Sandbox/test mode for API keys
```

## Phase 1 Code That's Phase 2-Ready

These are decisions made in Phase 1 that make Phase 2 painless:

1. **ESP adapter interface exists** — Phase 1 has `ResendProvider` implementing `EmailProvider`. Phase 2 adds more providers.

2. **Template service has a `render(templateId, variables)` method** — Phase 1 uses it for preview. Phase 2 uses it for API sends.

3. **RabbitMQ infrastructure exists** — Phase 1 queues OTP emails. Phase 2 queues bulk sends through the same infrastructure.

4. **Activity log service exists** — Phase 2 just logs more action types.

5. **Workspace has `plan` and limit fields** — Phase 2 adds email quotas alongside template quotas.

6. **RBAC middleware accepts any role string** — Phase 2 can add new roles without middleware changes.

7. **Template has `slug` field** — Phase 2's API references templates by slug (human-readable), not ObjectId.

8. **Template has `variables` array** — Phase 2's API validates incoming variable payloads against this.

---

# PART 7: INSTRUCTIONS FOR CLAUDE CODE

When building this application:

1. **Read this entire document first.** Understand the product, the user model, the module interactions, and Phase 2 implications before writing any code.

2. **Build Phase 1 only.** But follow the architectural patterns described here so Phase 2 doesn't require refactoring.

3. **Think in modules.** Each module (auth, workspace, category, template, block, log, billing, analytics, asset, admin) should be self-contained. A module has: routes, controller, service, schema (Zod), model (Mongoose).

4. **Workspace scoping is non-negotiable.** Every workspace-scoped query must filter by `workspaceId`. Use the workspace middleware to inject this into context. Never trust client-sent workspaceId in the body — always use the URL parameter resolved by middleware.

5. **The template renderer is the core product.** Invest time in making `toEjs()` and `toMjml()` handle all Editor.js block types correctly. Test with real Editor.js output.

6. **Keep the SUPER_ADMIN separate.** Different routes, different middleware, potentially different auth. Don't mix platform admin logic with workspace logic.

7. **Use the ESP adapter pattern from day 1.** Even though Phase 1 only sends OTP emails, route them through the adapter interface. This is the single most important Phase 2 preparation.

8. **Analytics endpoints are aggregation queries.** Don't build a separate analytics data model. Aggregate from existing collections (templates, activity_logs, payment_events, workspace_members). Cache results in Redis.

9. **Plans are a hardcoded constant.** Don't create a plans collection. Three plans → TypeScript object. Deploy to change.

10. **Soft deletes everywhere.** Templates, workspaces use `deletedAt`. Queries filter `deletedAt: null`. MongoDB TTL index handles cleanup.

11. **Standardize responses.** Every endpoint returns `{ success: true/false, data/error, meta }`. No exceptions.

12. **Validate everything with Zod.** Every request body, every query parameter, every URL parameter. Use `@hono/zod-validator` or a custom wrapper for Zod 4 compatibility.

---

_This document is the complete context for building Mailix. It covers what the product does, who uses it, how every module works conceptually, what Phase 2 looks like, and how to build Phase 1 so Phase 2 is a natural extension._

---

# PART 8: DATABASE SCHEMAS

Every collection below maps directly to a feature described above. If a field isn't here, it's not needed. If a feature isn't covered, the field is missing — flag it.

**Conventions across all collections:**

- `timestamps: true` on every Mongoose schema (auto `createdAt` + `updatedAt`)
- `_id` is auto-generated ObjectId (never shown to users — use slug where possible)
- All workspace-scoped queries MUST include `workspaceId` in filter
- Soft deletes use `deletedAt: Date | null` — list queries always filter `deletedAt: null`

---

## users

The person. One per email. Can exist in many workspaces.

```javascript
{
  name:          String,       // required, trimmed
  email:         String,       // required, unique, lowercase
  phone:         String,       // optional
  avatar:        String,       // S3 URL, optional
  isVerified:    Boolean,      // true after first OTP verify — default false
  status:        String,       // enum: 'active' | 'suspended' — default 'active'
  lastLoginAt:   Date,         // updated on every successful OTP verify
}
```

**Indexes:** `{ email: 1 }` unique

**Notes:**

- No password field. Ever. OTP only.
- `isVerified` flips to `true` on first successful login/registration. Stays true forever.
- `status: 'suspended'` → SUPER_ADMIN action. User can't log in, all workspace access blocked.

---

## otps

Temporary. Auto-deleted by TTL.

```javascript
{
  email:      String,       // required, lowercase
  code:       String,       // required — bcrypt hash of the 6-digit code
  purpose:    String,       // enum: 'login' | 'register'
  attempts:   Number,       // default 0, max 3 then reject
  expiresAt:  Date,         // required — TTL index, auto-deletes
}
```

**Indexes:** `{ email: 1 }`, `{ expiresAt: 1 }` (TTL — MongoDB auto-deletes when expired)

**Notes:**

- Never store plaintext OTP. Always bcrypt.
- On verify: if `attempts >= 3` → reject. On wrong code → increment attempts. On success → delete the doc.
- Only one active OTP per email. When sending new OTP, delete any existing one for that email first.

---

## super_admins

Completely separate from regular users. Platform operators.

```javascript
{
  name:       String,       // required
  email:      String,       // required, unique
  password:   String,       // bcrypt hash — only collection with passwords
  status:     String,       // enum: 'active' | 'disabled' — default 'active'
}
```

**Indexes:** `{ email: 1 }` unique

**Notes:**

- Seed the first SUPER_ADMIN via a script. No self-registration.
- Separate auth endpoints: `POST /admin/auth/login` (email + password), `POST /admin/auth/refresh`.
- Separate JWT secret or at minimum a `role: 'super_admin'` claim in the token so middleware can distinguish.

---

## workspaces

The tenant. All data is scoped to this.

```javascript
{
  name:           String,       // required — "Acme Corp"
  slug:           String,       // required, unique — "acme-corp"
  logo:           String,       // S3 URL, optional
  ownerId:        ObjectId,     // ref → users — the creator, non-removable

  // Brand (used as defaults when rendering templates)
  brandColor:     String,       // hex, optional — e.g. "#4F46E5"
  brandFont:      String,       // optional — e.g. "Inter"

  // Plan & limits (denormalized from PLANS constant on subscription change)
  plan:           String,       // enum: 'free' | 'pro' | 'business' — default 'free'
  maxTemplates:   Number,       // default 10
  maxMembers:     Number,       // default 2
  maxExportsMo:   Number,       // default 50 (per month)
  exportsUsed:    Number,       // default 0 — reset monthly
  exportsResetAt: Date,         // when to reset exportsUsed

  status:         String,       // enum: 'active' | 'suspended' — default 'active'
  deletedAt:      Date,         // soft delete
}
```

**Indexes:** `{ slug: 1 }` unique, `{ ownerId: 1 }`, `{ status: 1 }`

**Notes:**

- `slug` auto-generated from `name` using slugify. If collision, append random 4 chars.
- `ownerId` is set at creation, only changed via "Transfer Ownership" (OWNER action).
- `exportsUsed` resets to 0 when `exportsResetAt` passes. Check on every export: if `now > exportsResetAt`, reset counter and set `exportsResetAt = now + 30 days`.
- `status: 'suspended'` → SUPER_ADMIN action or failed payment. Members see "workspace suspended."
- `deletedAt` set by OWNER or SUPER_ADMIN. TTL index: auto-purge after 30 days. All related data (templates, categories, members, logs) should cascade-check this.

---

## workspace_members

Junction table. One user + one workspace = one row.

```javascript
{
  workspaceId:   ObjectId,     // ref → workspaces, required
  userId:        ObjectId,     // ref → users, required
  role:          String,       // enum: 'owner' | 'admin' | 'manager' — required
  status:        String,       // enum: 'active' | 'invited' — default 'invited'
  inviteToken:   String,       // nanoid, unique, sparse — for pending invites
  joinedAt:      Date,         // set when status flips to 'active'
}
```

**Indexes:** `{ workspaceId: 1, userId: 1 }` unique compound, `{ userId: 1, status: 1 }` (find user's workspaces), `{ inviteToken: 1 }` unique sparse

**Notes:**

- `role: 'owner'` is created automatically when workspace is created. There is exactly ONE owner per workspace.
- `owner` cannot be removed by `admin`. Only SUPER_ADMIN or ownership transfer.
- `admin` can manage members and data. `manager` can manage data only. See RBAC matrix in Part 2.
- `inviteToken` is set on creation with `status: 'invited'`. Cleared when invite is accepted.
- A user can have rows in multiple workspaces. Different roles in each.
- When listing "my workspaces" → query `{ userId, status: 'active' }`, populate workspace.

---

## categories

Simple organizer. Workspace-scoped.

```javascript
{
  workspaceId:   ObjectId,     // ref → workspaces, required
  name:          String,       // required — "Transactional"
  slug:          String,       // required — unique within workspace
  sortOrder:     Number,       // default 0 — for custom ordering
}
```

**Indexes:** `{ workspaceId: 1, slug: 1 }` unique compound, `{ workspaceId: 1, sortOrder: 1 }`

**Notes:**

- Default categories seeded on workspace creation: Transactional, Marketing, Onboarding, Notification.
- Deleting a category doesn't delete templates. Templates referencing it get `categoryId: null`.
- That's the entire schema. No colors, no icons, no description. Ship lean.

---

## templates

The core of the product.

```javascript
{
  workspaceId:   ObjectId,     // ref → workspaces, required
  categoryId:    ObjectId,     // ref → categories, optional (null = uncategorized)
  createdBy:     ObjectId,     // ref → users, required

  name:          String,       // required — "Welcome Email"
  slug:          String,       // required — unique within workspace
  description:   String,       // optional — short summary
  subjectLine:   String,       // optional — default email subject

  // ─── The Core ───
  editorData:    Mixed,        // required — Editor.js JSON (Schema.Types.Mixed)

  // ─── Compiled outputs (cached, regenerated on editorData change) ───
  compiledEjs:   String,       // EJS template string with <%= var %> tags
  compiledMjml:  String,       // MJML source string
  compiledHtml:  String,       // MJML → responsive HTML

  // ─── Variables (auto-extracted from editorData) ───
  variables:     Mixed,        // [{ slug, name, type, defaultValue }]
                               // slug: "user.firstName"
                               // name: "First Name"
                               // type: "string" (always string for Phase 1)
                               // defaultValue: "" or null

  // ─── State ───
  status:        String,       // enum: 'draft' | 'published' — default 'draft'
  version:       Number,       // default 1, bumped on every save that changes editorData
  exportCount:   Number,       // default 0, total lifetime exports

  // ─── Predefined flag ───
  isPredefined:  Boolean,      // default false. true = SUPER_ADMIN-created global template
                               // if true, workspaceId is null

  deletedAt:     Date,         // soft delete
}
```

**Indexes:**

- `{ workspaceId: 1, slug: 1 }` unique compound (null workspaceId for predefined)
- `{ workspaceId: 1, status: 1, deletedAt: 1 }`
- `{ workspaceId: 1, categoryId: 1 }`
- `{ isPredefined: 1, status: 1 }` (query global templates)
- `{ deletedAt: 1 }` TTL 30 days

**Notes:**

- `editorData` is the source of truth. `compiledEjs`, `compiledMjml`, `compiledHtml` are derived caches.
- On every save where `editorData` changes → recompile all three outputs + re-extract variables + bump version.
- `isPredefined: true` templates have `workspaceId: null`. They're created by SUPER_ADMIN and visible to all workspaces in the "Gallery."
- When a user clicks "Use This Template" on a predefined template → duplicate it into their workspace with `isPredefined: false` and their `workspaceId`.
- `variables` array is auto-generated. Frontend can also send it, but backend always re-extracts on save to ensure accuracy.

---

## blocks

Reusable pieces. Global (SUPER_ADMIN) or workspace-scoped.

```javascript
{
  scope:         String,       // enum: 'global' | 'workspace' — required
  workspaceId:   ObjectId,     // ref → workspaces — null if scope is 'global'
  createdBy:     ObjectId,     // ref → users — null if system-seeded

  name:          String,       // required — "Minimal Header"
  slug:          String,       // required
  category:      String,       // enum: 'header' | 'footer' | 'hero' | 'cta' |
                               //       'content' | 'social' | 'divider'

  editorData:    Mixed,        // required — Editor.js JSON (the block content)
  compiledHtml:  String,       // pre-rendered HTML preview
  variables:     Mixed,        // [{ slug, name, type, defaultValue }] — same structure as templates
  sortOrder:     Number,       // default 0
  status:        String,       // enum: 'active' | 'archived' — default 'active'
}
```

**Indexes:** `{ scope: 1, category: 1, status: 1 }`, `{ workspaceId: 1, status: 1 }`

**Notes:**

- `scope: 'global'` → created by SUPER_ADMIN, visible everywhere, read-only for workspace users.
- `scope: 'workspace'` → created by workspace members, visible only in that workspace.
- Blocks are inserted into templates as a **copy** (frontend copies `editorData.blocks` from block into template). No live reference. Edit the template freely after insertion.
- No `deletedAt` on blocks. Archiving (`status: 'archived'`) is sufficient — archived blocks just don't show in the inserter.

---

## activity_logs

Append-only. Auto-deleted by TTL.

```javascript
{
  workspaceId:   ObjectId,     // ref → workspaces — null for SUPER_ADMIN platform actions
  userId:        ObjectId,     // ref → users or super_admins
  action:        String,       // required — e.g. "template.exported"
  targetId:      ObjectId,     // optional — what was acted on (templateId, memberId, etc.)
  metadata:      Mixed,        // optional — flexible context
                               //   { format: "ejs" } for exports
                               //   { role: "manager" } for invites
                               //   { plan: "pro" } for billing events
}
```

**Indexes:** `{ workspaceId: 1, createdAt: -1 }`, `{ createdAt: 1 }` TTL 90 days

**Notes:**

- `createdAt` comes from `timestamps: true`.
- This is the ONLY collection with a TTL that short. 90 days covers any reasonable audit.
- SUPER_ADMIN platform-level logs (workspace suspensions, predefined template changes) have `workspaceId: null`. These can have a longer TTL or none (keep forever) — handle via a separate index or collection if needed later.
- **Don't over-log.** Refer to the logging priority list in Part 3. Only the CRITICAL actions matter for Phase 1.

---

## subscriptions

One per workspace. Tracks the payment relationship.

```javascript
{
  workspaceId:              ObjectId,  // ref → workspaces, required, unique
  plan:                     String,    // enum: 'free' | 'pro' | 'business'
  status:                   String,    // enum: 'active' | 'cancelled' | 'past_due'

  // Payment provider details
  provider:                 String,    // 'razorpay' | 'stripe' | null (free plan)
  providerSubscriptionId:   String,    // Razorpay/Stripe subscription ID
  providerCustomerId:       String,    // Razorpay/Stripe customer ID

  interval:                 String,    // 'monthly' | 'yearly' | null
  currentPeriodEnd:         Date,      // when the current billing period ends
  cancelledAt:              Date,      // when cancellation was requested
}
```

**Indexes:** `{ workspaceId: 1 }` unique

**Notes:**

- Every workspace gets a subscription on creation — `plan: 'free', status: 'active', provider: null`.
- On upgrade: Razorpay checkout → webhook confirms → update subscription + sync limits to workspace.
- On cancel: `cancelledAt = now`, `status` stays `active` until `currentPeriodEnd`, then flips to `cancelled`.
- `past_due`: payment failed, 3-day grace, then workspace gets `suspended`.
- When subscription changes plan → update `workspace.plan`, `workspace.maxTemplates`, `workspace.maxMembers`, `workspace.maxExportsMo` from the PLANS constant.

---

## payment_events

Append-only ledger. Never update, never delete.

```javascript
{
  workspaceId:      ObjectId,  // ref → workspaces, required
  providerEventId:  String,    // required, unique — idempotency key from Razorpay/Stripe
  eventType:        String,    // required — 'payment.success' | 'payment.failed' |
                               //            'subscription.activated' | 'subscription.cancelled'
  amount:           Number,    // in smallest unit (paise/cents)
  currency:         String,    // default 'INR'
  metadata:         Mixed,     // raw webhook payload — store everything the provider sends
}
```

**Indexes:** `{ providerEventId: 1 }` unique (idempotency), `{ workspaceId: 1, createdAt: -1 }`

**Notes:**

- On webhook: check if `providerEventId` already exists. If yes, skip (idempotent). If no, process and save.
- This is the source of truth for SUPER_ADMIN revenue analytics. Aggregate `amount` where `eventType: 'payment.success'`.
- Never delete these. No TTL. Financial records are permanent.

---

## assets

Images uploaded for use in templates.

```javascript
{
  workspaceId:   ObjectId,     // ref → workspaces, required
  uploadedBy:    ObjectId,     // ref → users, required
  originalName:  String,       // required — "hero-banner.png"
  mimeType:      String,       // required — "image/png"
  sizeBytes:     Number,       // required
  url:           String,       // required — full S3 URL (public or presigned)
  s3Key:         String,       // required — for deletion: "workspaces/{wsId}/assets/{id}.png"
}
```

**Indexes:** `{ workspaceId: 1, createdAt: -1 }`

**Notes:**

- Upload validation: images only (jpeg, png, gif, webp, svg), max 5MB.
- S3 key pattern: `workspaces/{workspaceId}/assets/{nanoid}.{ext}`
- On delete: remove from S3 first, then delete the doc. If S3 delete fails, still delete the doc (orphaned S3 objects can be cleaned up later).
- No subdirectories, no folders. Flat list per workspace. Users search/filter on the frontend.

---

## Schema Relationship Map

```
users ─────────────┐
  │                 │
  │ (1:N)           │ (1:N)
  ▼                 ▼
otps          workspace_members ◄──── workspaces
                    │                     │
                    │ (N:1)               │ (1:N for all below)
                    ▼                     ├──► categories
                  users                   ├──► templates
                                          ├──► blocks (workspace scope)
                                          ├──► activity_logs
                                          ├──► subscriptions (1:1)
                                          ├──► payment_events
                                          └──► assets

blocks (global scope) ──► no workspace reference
templates (predefined) ──► no workspace reference

super_admins ──► completely separate, no FK to anything
```

---

## dbdiagram.io Export

Copy-paste this into https://dbdiagram.io for visualization:

```dbml
Table users {
  _id           ObjectId  [pk]
  name          String    [not null]
  email         String    [not null, unique]
  phone         String
  avatar        String
  isVerified    Boolean   [default: false]
  status        Enum      [default: 'active', note: 'active | suspended']
  lastLoginAt   DateTime
  createdAt     DateTime
  updatedAt     DateTime
}

Table otps {
  _id        ObjectId  [pk]
  email      String    [not null]
  code       String    [not null, note: 'bcrypt hashed']
  purpose    Enum      [not null, note: 'login | register']
  attempts   Int       [default: 0]
  expiresAt  DateTime  [not null, note: 'TTL 5min']
  createdAt  DateTime
}

Table super_admins {
  _id       ObjectId  [pk]
  name      String    [not null]
  email     String    [not null, unique]
  password  String    [not null, note: 'bcrypt']
  status    Enum      [default: 'active', note: 'active | disabled']
  createdAt DateTime
  updatedAt DateTime
}

Table workspaces {
  _id            ObjectId  [pk]
  name           String    [not null]
  slug           String    [not null, unique]
  logo           String
  ownerId        ObjectId  [not null, ref: > users._id]
  brandColor     String
  brandFont      String
  plan           Enum      [default: 'free', note: 'free | pro | business']
  maxTemplates   Int       [default: 10]
  maxMembers     Int       [default: 2]
  maxExportsMo   Int       [default: 50]
  exportsUsed    Int       [default: 0]
  exportsResetAt DateTime
  status         Enum      [default: 'active', note: 'active | suspended']
  deletedAt      DateTime
  createdAt      DateTime
  updatedAt      DateTime
}

Table workspace_members {
  _id          ObjectId  [pk]
  workspaceId  ObjectId  [not null, ref: > workspaces._id]
  userId       ObjectId  [not null, ref: > users._id]
  role         Enum      [not null, note: 'owner | admin | manager']
  status       Enum      [default: 'invited', note: 'active | invited']
  inviteToken  String    [unique, note: 'nanoid, sparse']
  joinedAt     DateTime
  createdAt    DateTime

  indexes {
    (workspaceId, userId) [unique]
  }
}

Table categories {
  _id          ObjectId  [pk]
  workspaceId  ObjectId  [not null, ref: > workspaces._id]
  name         String    [not null]
  slug         String    [not null]
  sortOrder    Int       [default: 0]
  createdAt    DateTime
  updatedAt    DateTime

  indexes {
    (workspaceId, slug) [unique]
  }
}

Table templates {
  _id          ObjectId  [pk]
  workspaceId  ObjectId  [ref: > workspaces._id, note: 'null if predefined']
  categoryId   ObjectId  [ref: > categories._id]
  createdBy    ObjectId  [not null, ref: > users._id]
  name         String    [not null]
  slug         String    [not null]
  description  String
  subjectLine  String
  editorData   JSON      [not null, note: 'Editor.js JSON']
  compiledEjs  String
  compiledMjml String
  compiledHtml String
  variables    JSON      [note: '[{ slug, name, type, defaultValue }]']
  status       Enum      [default: 'draft', note: 'draft | published']
  version      Int       [default: 1]
  exportCount  Int       [default: 0]
  isPredefined Boolean   [default: false]
  deletedAt    DateTime
  createdAt    DateTime
  updatedAt    DateTime

  indexes {
    (workspaceId, slug) [unique]
    (isPredefined, status)
  }
}

Table blocks {
  _id          ObjectId  [pk]
  scope        Enum      [not null, note: 'global | workspace']
  workspaceId  ObjectId  [ref: > workspaces._id, note: 'null if global']
  createdBy    ObjectId  [ref: > users._id]
  name         String    [not null]
  slug         String    [not null]
  category     Enum      [not null, note: 'header | footer | hero | cta | content | social | divider']
  editorData   JSON      [not null]
  compiledHtml String
  variables    JSON
  sortOrder    Int       [default: 0]
  status       Enum      [default: 'active', note: 'active | archived']
  createdAt    DateTime
  updatedAt    DateTime
}

Table activity_logs {
  _id          ObjectId  [pk]
  workspaceId  ObjectId  [ref: > workspaces._id, note: 'null for platform actions']
  userId       ObjectId  [not null]
  action       String    [not null]
  targetId     ObjectId
  metadata     JSON
  createdAt    DateTime  [note: 'TTL 90 days']
}

Table subscriptions {
  _id                      ObjectId  [pk]
  workspaceId              ObjectId  [not null, unique, ref: > workspaces._id]
  plan                     Enum      [not null, note: 'free | pro | business']
  status                   Enum      [not null, note: 'active | cancelled | past_due']
  provider                 String    [note: 'razorpay | stripe']
  providerSubscriptionId   String
  providerCustomerId       String
  interval                 Enum      [note: 'monthly | yearly']
  currentPeriodEnd         DateTime
  cancelledAt              DateTime
  createdAt                DateTime
  updatedAt                DateTime
}

Table payment_events {
  _id              ObjectId  [pk]
  workspaceId      ObjectId  [not null, ref: > workspaces._id]
  providerEventId  String    [not null, unique]
  eventType        String    [not null]
  amount           Int
  currency         String    [default: 'INR']
  metadata         JSON
  createdAt        DateTime
}

Table assets {
  _id          ObjectId  [pk]
  workspaceId  ObjectId  [not null, ref: > workspaces._id]
  uploadedBy   ObjectId  [not null, ref: > users._id]
  originalName String    [not null]
  mimeType     String    [not null]
  sizeBytes    Int       [not null]
  url          String    [not null]
  s3Key        String    [not null]
  createdAt    DateTime
}
```

---

## Collection Count: 11

| Collection        | Docs Growth          | TTL                    | Soft Delete                             |
| ----------------- | -------------------- | ---------------------- | --------------------------------------- |
| users             | Slow (signups)       | No                     | No (suspend instead)                    |
| otps              | Spike then delete    | 5 min                  | No (TTL handles it)                     |
| super_admins      | ~5 ever              | No                     | No                                      |
| workspaces        | Slow                 | No                     | Yes (30 days)                           |
| workspace_members | Slow                 | No                     | No (remove = delete row)                |
| categories        | Tiny                 | No                     | No (hard delete, nullify template refs) |
| templates         | Medium               | 30 days (on deletedAt) | Yes                                     |
| blocks            | Small                | No                     | No (archive instead)                    |
| activity_logs     | Fast (append-only)   | 90 days                | No                                      |
| subscriptions     | 1 per workspace      | No                     | No                                      |
| payment_events    | Medium (append-only) | Never                  | No                                      |
| assets            | Medium               | No                     | No (hard delete + S3 cleanup)           |

---

_End of schemas. Every field above maps to a feature in Parts 1–7. If you're building a module and need a field that's not here, check if the feature is actually in Phase 1 scope before adding it._
