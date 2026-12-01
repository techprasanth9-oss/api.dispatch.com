import { z } from 'zod';

// ── Mailix email document (v1) ──────────────────────────────────────
// The builder's canonical format: settings + sections → columns → blocks.
// Stored in Template.editorData with `format: 'mailix'`. Legacy Editor.js
// data ({ blocks: [...] }) is converted on the fly by fromEditorJs().

const color = z
  .string()
  .regex(/^(#[0-9a-fA-F]{3,8}|transparent)$/, 'Invalid color');

const fontFamily = z
  .string()
  .max(200)
  .regex(/^[\w\s,'"-]+$/, 'Invalid font family');

const spacing = z.object({
  top: z.number().min(0).max(200),
  right: z.number().min(0).max(200),
  bottom: z.number().min(0).max(200),
  left: z.number().min(0).max(200),
});

const align = z.enum(['left', 'center', 'right']);
const hideOn = z.enum(['mobile', 'desktop']).nullable().optional();

const blockBase = {
  id: z.string().min(1).max(64),
  padding: spacing.optional(),
  hideOn,
};

const textBlock = z.object({
  ...blockBase,
  type: z.literal('text'),
  html: z.string().max(50_000),
  align: align.optional(),
  fontSize: z.number().min(8).max(72).optional(),
  lineHeight: z.number().min(1).max(3).optional(),
  color: color.optional(),
  fontFamily: fontFamily.optional(),
});

const headingBlock = z.object({
  ...blockBase,
  type: z.literal('heading'),
  html: z.string().max(5_000),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  align: align.optional(),
  fontSize: z.number().min(8).max(96).optional(),
  color: color.optional(),
  fontFamily: fontFamily.optional(),
  fontWeight: z.enum(['400', '500', '600', '700', '800']).optional(),
});

const listBlock = z.object({
  ...blockBase,
  type: z.literal('list'),
  items: z.array(z.string().max(5_000)).max(100),
  ordered: z.boolean(),
  fontSize: z.number().min(8).max(72).optional(),
  color: color.optional(),
});

const buttonBlock = z.object({
  ...blockBase,
  type: z.literal('button'),
  text: z.string().max(200),
  href: z.string().max(2_000),
  align: align.optional(),
  backgroundColor: color.optional(),
  textColor: color.optional(),
  borderRadius: z.number().min(0).max(100).optional(),
  fontSize: z.number().min(8).max(48).optional(),
  fontWeight: z.enum(['400', '500', '600', '700', '800']).optional(),
  innerPadding: spacing.optional(),
  fullWidth: z.boolean().optional(),
});

const imageBlock = z.object({
  ...blockBase,
  type: z.literal('image'),
  src: z.string().max(2_000_000),
  alt: z.string().max(500),
  href: z.string().max(2_000).optional(),
  width: z.number().min(16).max(1200).nullable().optional(), // null = full column width
  align: align.optional(),
  borderRadius: z.number().min(0).max(1000).optional(),
});

const dividerBlock = z.object({
  ...blockBase,
  type: z.literal('divider'),
  color: color.optional(),
  thickness: z.number().min(1).max(20).optional(),
  style: z.enum(['solid', 'dashed', 'dotted']).optional(),
  width: z.number().min(5).max(100).optional(), // percent
});

const spacerBlock = z.object({
  ...blockBase,
  type: z.literal('spacer'),
  height: z.number().min(1).max(400),
});

export const SOCIAL_NETWORKS = [
  'facebook',
  'twitter',
  'x',
  'instagram',
  'linkedin',
  'youtube',
  'pinterest',
  'github',
  'dribbble',
  'medium',
  'tiktok',
  'web',
] as const;

const socialBlock = z.object({
  ...blockBase,
  type: z.literal('social'),
  align: align.optional(),
  iconSize: z.number().min(16).max(64).optional(),
  links: z
    .array(z.object({ network: z.enum(SOCIAL_NETWORKS), href: z.string().max(2_000) }))
    .max(20),
});

const menuBlock = z.object({
  ...blockBase,
  type: z.literal('menu'),
  align: align.optional(),
  color: color.optional(),
  fontSize: z.number().min(8).max(48).optional(),
  items: z.array(z.object({ label: z.string().max(100), href: z.string().max(2_000) })).max(20),
});

const videoBlock = z.object({
  ...blockBase,
  type: z.literal('video'),
  href: z.string().max(2_000),
  thumbnailUrl: z.string().max(2_000_000),
  alt: z.string().max(500),
});

const htmlBlock = z.object({
  ...blockBase,
  type: z.literal('html'),
  html: z.string().max(200_000),
});

const tableBlock = z.object({
  ...blockBase,
  type: z.literal('table'),
  rows: z.array(z.array(z.string().max(5_000)).min(1).max(8)).min(1).max(60),
  headerRow: z.boolean().optional(),
  striped: z.boolean().optional(),
  bordered: z.boolean().optional(),
  columnAlign: z.array(align).max(8).optional(),
  fontSize: z.number().min(8).max(32).optional(),
  cellPadding: z.number().min(0).max(40).optional(),
  borderColor: color.optional(),
  headerBackgroundColor: color.optional(),
  headerTextColor: color.optional(),
  stripeColor: color.optional(),
  textColor: color.optional(),
});

const couponBlock = z.object({
  ...blockBase,
  type: z.literal('coupon'),
  code: z.string().max(60),
  label: z.string().max(200).optional(),
  align: align.optional(),
  backgroundColor: color.optional(),
  borderColor: color.optional(),
  textColor: color.optional(),
  fontSize: z.number().min(10).max(48).optional(),
});

const quoteBlock = z.object({
  ...blockBase,
  type: z.literal('quote'),
  html: z.string().max(5_000),
  citation: z.string().max(300).optional(),
  accentColor: color.optional(),
  color: color.optional(),
  fontSize: z.number().min(10).max(40).optional(),
});

const signatureBlock = z.object({
  ...blockBase,
  type: z.literal('signature'),
  imageUrl: z.string().max(2_000_000).optional(),
  name: z.string().max(120),
  title: z.string().max(200).optional(),
  align: z.enum(['left', 'center']).optional(),
});

const progressBlock = z.object({
  ...blockBase,
  type: z.literal('progress'),
  value: z.number().min(0).max(100),
  label: z.string().max(200).optional(),
  color: color.optional(),
  trackColor: color.optional(),
  height: z.number().min(2).max(40).optional(),
});

const isoDate = z.string().max(40).refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date');

const ratingBlock = z.object({
  ...blockBase,
  type: z.literal('rating'),
  mode: z.enum(['stars', 'numbers', 'nps']),
  question: z.string().max(300).optional(),
  url: z.string().max(2_000),
  lowLabel: z.string().max(60).optional(),
  highLabel: z.string().max(60).optional(),
  color: color.optional(),
  align: align.optional(),
});

const buttonGroupBlock = z.object({
  ...blockBase,
  type: z.literal('buttons'),
  buttons: z
    .array(
      z.object({
        text: z.string().max(100),
        href: z.string().max(2_000),
        variant: z.enum(['filled', 'outline']),
        backgroundColor: color.optional(),
        textColor: color.optional(),
      }),
    )
    .min(1)
    .max(3),
  align: align.optional(),
  borderRadius: z.number().min(0).max(100).optional(),
  fontSize: z.number().min(8).max(32).optional(),
});

const iconListBlock = z.object({
  ...blockBase,
  type: z.literal('iconList'),
  icon: z.enum(['check', 'cross', 'star', 'arrow', 'dot', 'number']),
  items: z.array(z.string().max(5_000)).min(1).max(30),
  iconColor: color.optional(),
  iconBackground: color.optional(),
  fontSize: z.number().min(8).max(32).optional(),
  color: color.optional(),
});

const badgeBlock = z.object({
  ...blockBase,
  type: z.literal('badge'),
  text: z.string().max(40),
  align: align.optional(),
  backgroundColor: color.optional(),
  textColor: color.optional(),
  borderRadius: z.number().min(0).max(40).optional(),
  fontSize: z.number().min(8).max(24).optional(),
});

const footerBlock = z.object({
  ...blockBase,
  type: z.literal('footer'),
  companyName: z.string().max(200).optional(),
  address: z.string().max(500).optional(),
  note: z.string().max(500).optional(),
  showViewInBrowser: z.boolean(),
  showUnsubscribe: z.boolean(),
  showPreferences: z.boolean(),
  align: align.optional(),
  fontSize: z.number().min(8).max(20).optional(),
  color: color.optional(),
  linkColor: color.optional(),
});

export const CALENDAR_PROVIDERS = ['google', 'outlook', 'office365', 'yahoo', 'apple'] as const;

const calendarBlock = z.object({
  ...blockBase,
  type: z.literal('calendar'),
  title: z.string().max(200),
  start: isoDate,
  durationMinutes: z.number().int().min(5).max(60 * 24 * 14),
  location: z.string().max(300).optional(),
  details: z.string().max(2_000).optional(),
  providers: z.array(z.enum(CALENDAR_PROVIDERS)).min(1).max(5),
  label: z.string().max(100).optional(),
  align: align.optional(),
  backgroundColor: color.optional(),
  textColor: color.optional(),
  borderRadius: z.number().min(0).max(100).optional(),
});

const countdownBlock = z.object({
  ...blockBase,
  type: z.literal('countdown'),
  endsAt: isoDate,
  backgroundColor: color.optional(),
  textColor: color.optional(),
  align: align.optional(),
  width: z.number().min(160).max(600).optional(),
});

const qrBlock = z.object({
  ...blockBase,
  type: z.literal('qrcode'),
  data: z.string().max(1_000),
  size: z.number().min(64).max(400).optional(),
  color: color.optional(),
  backgroundColor: color.optional(),
  align: align.optional(),
  alt: z.string().max(300),
  caption: z.string().max(300).optional(),
});

export const blockSchema = z.discriminatedUnion('type', [
  textBlock,
  headingBlock,
  listBlock,
  buttonBlock,
  imageBlock,
  dividerBlock,
  spacerBlock,
  socialBlock,
  menuBlock,
  videoBlock,
  htmlBlock,
  tableBlock,
  couponBlock,
  quoteBlock,
  signatureBlock,
  progressBlock,
  ratingBlock,
  buttonGroupBlock,
  iconListBlock,
  badgeBlock,
  footerBlock,
  calendarBlock,
  countdownBlock,
  qrBlock,
]);

export const columnSchema = z.object({
  id: z.string().min(1).max(64),
  width: z.number().min(5).max(100).optional(), // percent; omitted = equal split
  backgroundColor: color.optional(),
  padding: spacing.optional(),
  verticalAlign: z.enum(['top', 'middle', 'bottom']).optional(),
  blocks: z.array(blockSchema).max(100),
});

export const sectionSchema = z.object({
  id: z.string().min(1).max(64),
  columns: z.array(columnSchema).min(1).max(4),
  backgroundColor: color.optional(),
  backgroundImage: z.string().max(2_000).optional(),
  padding: spacing.optional(),
  borderRadius: z.number().min(0).max(100).optional(),
  fullWidth: z.boolean().optional(),
  stackOnMobile: z.boolean().optional(),
  hideOn,
});

export const documentSettingsSchema = z.object({
  width: z.number().min(320).max(900),
  backgroundColor: color,
  contentBackgroundColor: color,
  fontFamily,
  fontSize: z.number().min(10).max(24),
  lineHeight: z.number().min(1).max(3),
  textColor: color,
  linkColor: color,
  headingFontFamily: fontFamily.optional(),
  headingColor: color.optional(),
  preheader: z.string().max(300).optional(),
  direction: z.enum(['ltr', 'rtl']).optional(),
});

export const emailDocumentSchema = z.object({
  format: z.literal('mailix'),
  version: z.literal(1),
  settings: documentSettingsSchema,
  sections: z.array(sectionSchema).max(200),
});

// Workspace brand kit: applied to new emails and ready-made sections
export const brandKitSchema = z.object({
  logoUrl: z.string().max(2_000).optional(),
  primaryColor: color,
  textColor: color,
  headingColor: color.optional(),
  backgroundColor: color,
  contentBackgroundColor: color,
  fontFamily,
  headingFontFamily: fontFamily.optional(),
  buttonRadius: z.number().min(0).max(50),
  companyName: z.string().max(200).optional(),
  address: z.string().max(500).optional(),
  social: z
    .array(z.object({ network: z.enum(SOCIAL_NETWORKS), href: z.string().max(2_000) }))
    .max(12)
    .optional(),
});
export type BrandKit = z.infer<typeof brandKitSchema>;

export type Spacing = z.infer<typeof spacing>;
export type Block = z.infer<typeof blockSchema>;
export type Column = z.infer<typeof columnSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type DocumentSettings = z.infer<typeof documentSettingsSchema>;
export type EmailDocument = z.infer<typeof emailDocumentSchema>;

export const DEFAULT_SETTINGS: DocumentSettings = {
  width: 600,
  backgroundColor: '#f4f4f5',
  contentBackgroundColor: '#ffffff',
  fontFamily: 'Helvetica, Arial, sans-serif',
  fontSize: 16,
  lineHeight: 1.6,
  textColor: '#27272a',
  linkColor: '#4f46e5',
};

export function isMailixDocument(data: unknown): data is EmailDocument {
  return (
    typeof data === 'object' &&
    data !== null &&
    (data as Record<string, unknown>).format === 'mailix'
  );
}
