import { env } from '$env/dynamic/private';

function verifiedGoogleLink(value: string | undefined) {
 if (!value) return null;
 try {
  const url = new URL(value);
  const maps = ['maps.google.com', 'maps.app.goo.gl', 'g.page', 'share.google'].includes(url.hostname) ||
   (['www.google.com', 'google.com', 'www.google.co.in'].includes(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname));
  return url.protocol === 'https:' && !url.username && !url.password && !url.port && maps ? url.href : null;
 } catch { return null; }
}

export function localBusinessDetails() {
 const street = env.SEO_BUSINESS_STREET?.trim().slice(0, 180) || null;
 const postCode = /^\d{6}$/.test(env.SEO_BUSINESS_POSTCODE || '') ? env.SEO_BUSINESS_POSTCODE! : null;
 const hours = env.SEO_BUSINESS_HOURS?.split(';').map(value => value.trim()).filter(Boolean) || [];
 const time = '(?:[01]\\d|2[0-3]):[0-5]\\d';
 const hourPattern = new RegExp(`^(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))? ${time}-${time}$`);
 return {
  street: street && postCode ? street : null,
  postCode: street && postCode ? postCode : null,
  hours: hours.length <= 7 && hours.every(value => hourPattern.test(value)) ? hours : [],
  profileUrl: verifiedGoogleLink(env.SEO_GOOGLE_BUSINESS_PROFILE_URL),
  directionsUrl: verifiedGoogleLink(env.SEO_GOOGLE_MAPS_URL)
 };
}
