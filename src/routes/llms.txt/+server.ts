import { site, contactNumbers } from '$lib/data/site';

const text = [
 '# OfNeeds Corporate Gifting',
 '',
 '> Bengaluru-based B2B corporate gifting, branded apparel, employee onboarding kits and customized merchandise. Delivery arrangements are quoted for each destination in India.',
 '',
 'OfNeeds helps HR, procurement and marketing teams plan gifts around quantities, recipient needs, logo placement, packaging and delivery.',
 '',
 '## Commercial pages',
 '- [Corporate gifting solutions](' + site.origin + '/corporate-gifts)',
 '- [Bengaluru corporate gifts](' + site.origin + '/corporate-gifting-bangalore)',
 '- [Corporate apparel and teamwear](' + site.origin + '/corporate-apparel)',
 '- [Employee welcome kits](' + site.origin + '/employee-welcome-kits-bangalore)',
 '- [Corporate gift catalogues](' + site.origin + '/catalogues)',
 '',
 '## Planning and enquiries',
 '- [Corporate gifting insights](' + site.origin + '/insights)',
 '- [Request a corporate quotation](' + site.origin + '/contact)',
 '- Email: ' + site.email,
 '- Phone: ' + contactNumbers.map(phone => phone.display).join(' and '),
 '- Sitemap: ' + site.origin + '/sitemap.xml',
 ''
].join('\n');

export const GET = () => new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
