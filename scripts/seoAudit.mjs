import fs from 'node:fs';

async function fullAudit() {
  const pages = [
    'https://solarcalculatorindia.com/',
    'https://solarcalculatorindia.com/1kw-solar-panel-cost-calculator/',
    'https://solarcalculatorindia.com/2kw-solar-panel-cost-calculator/',
    'https://solarcalculatorindia.com/3kw-solar-panel-cost-calculator/',
    'https://solarcalculatorindia.com/pm-surya-ghar-subsidy-calculator/',
    'https://solarcalculatorindia.com/sbi-solar-loan-emi-calculator/',
    'https://solarcalculatorindia.com/solar-calculator-maharashtra/',
    'https://solarcalculatorindia.com/solar-calculator-uttar-pradesh/',
    'https://solarcalculatorindia.com/solar-calculator-gujarat/',
    'https://solarcalculatorindia.com/solar-calculator-rajasthan/',
    'https://solarcalculatorindia.com/solar-calculator-karnataka/',
    'https://solarcalculatorindia.com/solar-calculator-west-bengal/',
    'https://solarcalculatorindia.com/solar-calculator-delhi/',
    'https://solarcalculatorindia.com/about-us/',
    'https://solarcalculatorindia.com/contact-us/',
    'https://solarcalculatorindia.com/privacy-policy/',
    'https://solarcalculatorindia.com/terms-of-service/'
  ];

  console.log('--- STARTING HEADING & STRUCTURAL SEO AUDIT ---');

  for (const page of pages) {
    const res = await fetch(page);
    const html = await res.text();
    const path = page.replace('https://solarcalculatorindia.com', '') || '/';

    // 1. Check H1 count
    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
    
    // 2. Check images without alt
    const imgWithoutAlt = [...html.matchAll(/<img(?![^>]*\balt=)[^>]*>/gi)];
    const imgEmptyAlt = [...html.matchAll(/<img[^>]*\balt=["']\s*["'][^>]*>/gi)];

    // 3. Check for empty buttons or links
    const emptyLinks = [...html.matchAll(/<a\b(?![^>]*\baria-label=)[^>]*>\s*<\/a>/gi)];
    const emptyButtons = [...html.matchAll(/<button\b(?![^>]*\baria-label=)[^>]*>\s*<\/button>/gi)];

    // 4. Check for broken internal links on this page
    const internalLinks = [...html.matchAll(/href=["'](\/[^"'#?]*)/gi)].map(m => m[1]);

    const warnings = [];
    if (h1s.length === 0) warnings.push('NO H1 tag found');
    if (h1s.length > 1) warnings.push(`Multiple H1 tags (${h1s.length}): "${h1s.join('", "')}"`);
    if (imgWithoutAlt.length > 0) warnings.push(`${imgWithoutAlt.length} images missing alt`);
    if (emptyLinks.length > 0) warnings.push(`${emptyLinks.length} empty links`);
    if (emptyButtons.length > 0) warnings.push(`${emptyButtons.length} empty buttons`);

    // Check if any internal link is missing trailing slash (and not a file like .svg, .png, etc.)
    const unslashed = internalLinks.filter(l => l !== '/' && !l.endsWith('/') && !l.includes('.'));
    if (unslashed.length > 0) {
      warnings.push(`${unslashed.length} unslashed internal links (e.g. ${unslashed.slice(0, 3).join(', ')})`);
    }

    if (warnings.length > 0) {
      console.warn(`⚠️ ${path.padEnd(35)} -> ${warnings.join(' | ')}`);
    } else {
      console.log(`✅ ${path.padEnd(35)} -> H1: "${h1s[0]}" | Clean`);
    }
  }
}

fullAudit();
