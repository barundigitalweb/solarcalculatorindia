async function audit() {
  const urls = [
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
    'https://solarcalculatorindia.com/terms-of-service/',
    'https://solarcalculatorindia.com/sitemap.xml',
    'https://solarcalculatorindia.com/robots.txt',
    'https://solarcalculatorindia.com/llms.txt',
    'https://solarcalculatorindia.com/og-image.png',
    'https://solarcalculatorindia.com/favicon.svg'
  ];

  console.log('====================================================');
  console.log('   DEEP PRODUCTION AUDIT: SOLARCALCULATORINDIA.COM   ');
  console.log('====================================================');

  let issueCount = 0;

  for (const url of urls) {
    await new Promise(r => setTimeout(r, 120));
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } });
      const status = res.status;

      if (status !== 200) {
        console.error(`❌ HTTP ${status}: ${url}`);
        issueCount++;
        continue;
      }

      const text = await res.text();

      if (url.endsWith('.xml') || url.endsWith('.txt') || url.endsWith('.png') || url.endsWith('.svg')) {
        const ct = res.headers.get('content-type');
        console.log(`✅ [${status}] ASSET: ${url.replace('https://solarcalculatorindia.com', '')} (${ct}, ${text.length} bytes)`);
        continue;
      }

      const titleMatch = text.match(/<title>([^<]*)<\/title>/i);
      const title = titleMatch ? titleMatch[1].trim() : '';
      const titleLen = title.length;

      const descMatch = text.match(/<meta\s+name=["']description["']\s+content="([^"]*)"/i) || text.match(/<meta\s+name=["']description["']\s+content='([^']*)'/i);
      const desc = descMatch ? descMatch[1].trim() : '';
      const descLen = desc.length;

      const canMatch = text.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
      const canonical = canMatch ? canMatch[1].trim() : '';

      const hasGTMStart = text.includes('gtm.start') && text.includes('GTM-MCCTJNKT');
      const hasGTMBody = text.includes('ns.html?id=GTM-MCCTJNKT');
      const ogImageMatch = text.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']*)["']/i);
      const jsonLdMatches = [...text.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];

      const issues = [];
      if (!title || titleLen < 30 || titleLen > 66) issues.push(`Title length ${titleLen}c`);
      if (!desc || descLen < 120 || descLen > 165) issues.push(`Desc length ${descLen}c`);
      if (canonical !== url) issues.push(`Canonical mismatch: got "${canonical}"`);
      if (!hasGTMStart || !hasGTMBody) issues.push(`Missing GTM gtm.start or noscript`);
      if (!ogImageMatch || !ogImageMatch[1].includes('og-image.png')) issues.push(`Missing og-image.png`);
      if (text.includes('$CO_2$')) issues.push(`Raw $CO_2$ LaTeX string visible in HTML`);

      // Check visible FAQ matching FAQPage JSON-LD
      const hasFaqSchema = text.includes('"@type":"FAQPage"');
      const bodyHtml = text.split('</head>')[1] || '';
      if (hasFaqSchema && !bodyHtml.includes('FAQs')) {
        issues.push('FAQPage schema present without visible FAQ section');
      }

      const pathStr = url.replace('https://solarcalculatorindia.com', '') || '/';
      if (issues.length > 0) {
        console.warn(`⚠️ [${status}] ${pathStr} -> ${issues.join('; ')}`);
        issueCount += issues.length;
      } else {
        console.log(`✅ [${status}] ${pathStr.padEnd(36)} | Title (${titleLen}c) | Desc (${descLen}c) | Schemas: ${jsonLdMatches.length} | GTM: OK`);
      }
    } catch (err) {
      console.error(`❌ ERROR fetching ${url}: ${err.message}`);
      issueCount++;
    }
  }

  // Test www redirect
  console.log('\n--- TESTING WWW & TRAILING SLASH 301 REDIRECTS ---');
  for (const rUrl of [
    'https://www.solarcalculatorindia.com/',
    'https://www.solarcalculatorindia.com/solar-calculator-maharashtra',
    'https://solarcalculatorindia.com/solar-calculator-delhi'
  ]) {
    const r = await fetch(rUrl, { redirect: 'manual' });
    const loc = r.headers.get('location');
    if (r.status === 301 && loc && loc.startsWith('https://solarcalculatorindia.com/') && loc.endsWith('/')) {
      console.log(`✅ [301] ${rUrl} -> ${loc}`);
    } else {
      console.warn(`⚠️ [${r.status}] ${rUrl} -> ${loc}`);
      issueCount++;
    }
  }

  console.log(`\n====================================================`);
  console.log(`   AUDIT FINISHED with ${issueCount} warnings/issues`);
  console.log(`====================================================\n`);
}

audit();
