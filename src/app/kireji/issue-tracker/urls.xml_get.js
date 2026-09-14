return `
 <url>
  <loc>https://${KirejiIssueTracker.canonicalURL}/</loc>
  <lastmod>${new Date(KirejiIssueModal.subparts[KirejiIssueModal.length - 1].subdomain * 1000).toISOString()}</lastmod>
  <changefreq>weekly</changefreq>
  <priority>1.0</priority>
 </url>`