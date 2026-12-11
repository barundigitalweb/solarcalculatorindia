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
    'https://solarcalculatorindia.com/solar-calculator-odisha/',
    'https://solarcalculatorindia.com/solar-calculator-haryana/',
    'https://solarcalculatorindia.com/about-us/',
    'https://solarcalculatorindia.com/contact-us/',
    'https://solarcalculatorindia.com/privacy-policy/',
    'https://solarcalculatorindia.com/terms-of-service/'
  ];

  console.log('--- STARTING HEADING, LINK & STRUCTURAL SEO AUDIT ---');

  let warningsTotal = 0;

  for (const page of pages) {
    await new Promise(r => setTimeout(r, 100));
    const res = await fetch(page);
    const html = await res.text();
    const path = page.replace('https://solarcalculatorindia.com', '') || '/';

    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
    const headingLevels = [...html.matchAll(/<h([1-6])\b[^>]*>/gi)].map(m => Number(m[1]));

    const warnings = [];
    if (h1s.length === 0) warnings.push('NO H1 tag');
    if (h1s.length > 1) warnings.push(`Multiple H1s (${h1s.length})`);

    // Sequential heading order check
    for (let i = 1; i < headingLevels.length; i++) {
      if (headingLevels[i] - headingLevels[i - 1] > 1) {
        warnings.push(`Skipped heading h${headingLevels[i - 1]}->h${headingLevels[i]}`);
        break;
      }
    }

    const internalLinks = [...html.matchAll(/href=["'](\/[^"'#?]*)/gi)].map(m => m[1]);
    const unslashed = internalLinks.filter(
      l => l !== '/' && !l.endsWith('/') && !l.includes('.') && !l.startsWith('/cdn-cgi/')
    );
    if (unslashed.length > 0) {
      warnings.push(`${unslashed.length} unslashed internal links (${unslashed.slice(0, 3).join(', ')})`);
    }

    if (warnings.length > 0) {
      warningsTotal += warnings.length;
      console.warn(`⚠️ ${path.padEnd(36)} -> ${warnings.join(' | ')}`);
    } else {
      console.log(`✅ ${path.padEnd(36)} -> H1 OK | Headings Sequential | Clean`);
    }
  }

  console.log(`Total structural warnings: ${warningsTotal}`);
}

fullAudit();
