import { describe, expect, it } from 'vitest';
import { compileTemplate, substituteVariables } from './index.js';
import { emailDocumentSchema, type EmailDocument } from './document.js';
import { escapeRegex } from '@/utils/regex.js';

const settings = {
  width: 600,
  backgroundColor: '#f4f4f5',
  contentBackgroundColor: '#ffffff',
  fontFamily: 'Helvetica, Arial, sans-serif',
  fontSize: 16,
  lineHeight: 1.6,
  textColor: '#222222',
  linkColor: '#4f46e5',
};

function doc(blocks: EmailDocument['sections'][number]['columns'][number]['blocks'], extra: Partial<typeof settings & { preheader: string }> = {}): EmailDocument {
  return emailDocumentSchema.parse({
    format: 'mailix',
    version: 1,
    settings: { ...settings, ...extra },
    sections: [{ id: 's', columns: [{ id: 'c', blocks }] }],
  });
}

const EJS_PAYLOAD = "<%- process.mainModule.require('child_process').execSync('id') %>";

describe('compileTemplate', () => {
  it('never turns editor text into executable EJS', () => {
    const { compiledEjs } = compileTemplate(doc([{ id: 'a', type: 'text', html: EJS_PAYLOAD }]) as any);
    // The text may survive as escaped, inert characters, but no EJS tag may
    expect(compiledEjs).not.toMatch(/<%/);
    expect(compiledEjs).toContain('&lt;%-');
  });

  it('neutralises EJS in legacy Editor.js data too', () => {
    const { compiledEjs } = compileTemplate({ blocks: [{ type: 'raw', data: { html: EJS_PAYLOAD } }] });
    expect(compiledEjs).not.toMatch(/<%-/);
  });

  it('strips scripts, event handlers and javascript: URLs', () => {
    const { compiledHtml } = compileTemplate(
      doc([
        { id: 'a', type: 'text', html: '<a href="javascript:alert(1)">x</a><script>alert(1)</script>' },
        { id: 'b', type: 'button', text: 'Go', href: 'javascript:alert(1)' },
        { id: 'c', type: 'html', html: '<div onclick="x()"><img src="x" onerror="alert(1)"></div>' },
      ]) as any,
    );
    expect(compiledHtml).not.toMatch(/<script/i);
    expect(compiledHtml).not.toMatch(/javascript:/i);
    expect(compiledHtml).not.toMatch(/\son(click|error)=/i);
  });

  it('escapes attribute values', () => {
    const { compiledHtml } = compileTemplate(doc([{ id: 'a', type: 'image', src: 'https://x.test/a.png', alt: '"><script>' }]) as any);
    expect(compiledHtml).toContain('alt="&quot;&gt;&lt;script&gt;"');
  });

  it('keeps merge tags in links and reports variables with fallbacks', () => {
    const result = compileTemplate(doc([{ id: 'a', type: 'text', html: 'Hi {{first_name|there}} <a href="{{unsubscribe_url}}">Unsubscribe</a>' }]) as any);
    expect(result.compiledHtml).toContain('href="{{unsubscribe_url}}"');
    expect(result.variables).toEqual([
      expect.objectContaining({ slug: 'first_name', defaultValue: 'there' }),
      expect.objectContaining({ slug: 'unsubscribe_url', defaultValue: null }),
    ]);
  });

  it('produces Outlook fallbacks, a preheader and a plain-text part', () => {
    const result = compileTemplate(doc([{ id: 'a', type: 'heading', level: 1, html: 'Hello' }], { preheader: 'Preview text' }) as any);
    expect(result.compiledHtml).toContain('<!--[if mso');
    expect(result.compiledHtml).toContain('Preview text');
    expect(result.compiledText).toContain('Hello');
    expect(result.stats.gmailClipped).toBe(false);
  });
});

describe('new blocks', () => {
  it('renders a data table with header cells and sanitised content', () => {
    const { compiledHtml } = compileTemplate(
      doc([
        {
          id: 't',
          type: 'table',
          headerRow: true,
          striped: true,
          columnAlign: ['left', 'right'],
          rows: [
            ['Item', 'Price'],
            ['<b>Shoes</b><script>x()</script>', '$49'],
            ['Socks', '{{socks_price}}'],
          ],
        },
      ]) as any,
    );
    expect(compiledHtml).toContain('<th scope="col"');
    expect(compiledHtml).toContain('<b>Shoes</b>');
    expect(compiledHtml).toContain('{{socks_price}}');
    expect(compiledHtml).not.toMatch(/<script/i);
  });

  it('escapes coupon codes, quotes, signatures and progress labels', () => {
    const { compiledHtml } = compileTemplate(
      doc([
        { id: 'c', type: 'coupon', code: '<SAVE20>', label: 'Use code' },
        { id: 'q', type: 'quote', html: 'Great<script>x()</script>', citation: '<i>Ann</i>' },
        { id: 's', type: 'signature', name: '<Sam>', title: 'CEO', imageUrl: 'javascript:alert(1)' },
        { id: 'p', type: 'progress', value: 40, label: '<2 of 5>' },
      ]) as any,
    );
    expect(compiledHtml).toContain('&lt;SAVE20&gt;');
    expect(compiledHtml).toContain('— &lt;i&gt;Ann&lt;/i&gt;');
    expect(compiledHtml).toContain('&lt;Sam&gt;');
    expect(compiledHtml).toContain('width="40%"');
    expect(compiledHtml).not.toMatch(/<script|javascript:/i);
  });
});

describe('substituteVariables', () => {
  it('HTML-escapes values and applies fallbacks', () => {
    expect(substituteVariables('Hi {{name|friend}}', { name: '<b>x</b>' })).toBe('Hi &lt;b&gt;x&lt;/b&gt;');
    expect(substituteVariables('Hi {{name|friend}}', {})).toBe('Hi friend');
    expect(substituteVariables('Hi {{name}}', {}, [{ slug: 'name', name: 'Name', type: 'string', defaultValue: 'you' }])).toBe('Hi you');
  });
});

describe('escapeRegex', () => {
  it('makes user input literal', () => {
    expect(new RegExp(escapeRegex('(a+)+$')).test('(a+)+$')).toBe(true);
  });
});
