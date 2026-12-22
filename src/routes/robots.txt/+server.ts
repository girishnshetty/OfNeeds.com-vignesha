import { env } from '$env/dynamic/private';
import { site } from '$lib/data/site';

const searchCrawlers = ['*', 'Googlebot', 'Googlebot-Image', 'Bingbot', 'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot'];
const trainingCrawlers = ['GPTBot', 'Google-Extended', 'ClaudeBot', 'CCBot', 'Applebot-Extended', 'Meta-ExternalAgent', 'Bytespider'];
const privateRoutes = ['/admin', '/api/', '/workspace', '/.data/', '/.tmp/'];

export function GET() {
 const allowTraining = env.SEO_AI_TRAINING === 'allow';
 const publicRules = ['Allow: /', ...privateRoutes.map(path => 'Disallow: ' + path)];
 const content = [
  [...searchCrawlers.map(bot => 'User-agent: ' + bot), ...publicRules].join('\n'),
  [...trainingCrawlers.map(bot => 'User-agent: ' + bot), ...(allowTraining ? publicRules : ['Disallow: /'])].join('\n'),
  'Sitemap: ' + site.origin + '/sitemap.xml'
 ].join('\n\n') + '\n';
 return new Response(content, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
