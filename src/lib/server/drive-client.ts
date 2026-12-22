import { createSign } from 'node:crypto';

const driveEndpoint = 'https://www.googleapis.com/drive/v3/files';
const tokenEndpoint = 'https://oauth2.googleapis.com/token';
const readOnlyScope = 'https://www.googleapis.com/auth/drive.readonly';
export const folderMime = 'application/vnd.google-apps.folder';
export const pdfMime = 'application/pdf';
export const presentationMime = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
export const validDriveId = (id: string) => /^[A-Za-z0-9_-]{8,180}$/.test(id);
const fields = 'id,name,mimeType,description,size,md5Checksum,sha256Checksum,createdTime,modifiedTime,thumbnailLink,parents,trashed,properties,capabilities(canDownload)';

export interface DriveFile {
 id: string;
 name: string;
 mimeType: string;
 description?: string;
 size?: string;
 md5Checksum?: string;
 sha256Checksum?: string;
 createdTime?: string;
 modifiedTime?: string;
 thumbnailLink?: string;
 parents?: string[];
 trashed?: boolean;
 properties?: Record<string, string>;
 capabilities?: { canDownload?: boolean };
}

export class DriveError extends Error {
 constructor(public status: number, public transient: boolean) {
  super('Google Drive request failed.');
 }
}

export interface DriveCredentials {
 email: string;
 privateKey: string;
}

export function createDriveClient(credentials: DriveCredentials, request: typeof fetch = fetch) {
 let token: { value: string; expires: number } | undefined;
 let tokenRequest: Promise<string> | undefined;

 async function issueToken() {
  const timestamp = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const assertion = [
   encode({ alg: 'RS256', typ: 'JWT' }),
   encode({ iss: credentials.email, scope: readOnlyScope, aud: tokenEndpoint, iat: timestamp, exp: timestamp + 3600 })
  ].join('.');
  const signature = createSign('RSA-SHA256').update(assertion).sign(credentials.privateKey, 'base64url');
  const response = await request(tokenEndpoint, {
   method: 'POST',
   body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: assertion + '.' + signature }),
   redirect: 'error',
   signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new DriveError(response.status, response.status === 429 || response.status >= 500);
  const value = await response.json() as { access_token?: string; expires_in?: number };
  if (!value.access_token || !Number.isFinite(value.expires_in)) throw new DriveError(502, true);
  token = { value: value.access_token, expires: Date.now() + Math.max(0, value.expires_in! - 60) * 1000 };
  return token.value;
 }

 async function accessToken() {
  if (token && token.expires > Date.now()) return token.value;
  tokenRequest ??= issueToken().finally(() => { tokenRequest = undefined; });
  return tokenRequest;
 }

 async function transient(response: Response) {
  if (response.status === 429 || response.status >= 500) return true;
  if (response.status !== 403) return false;
  const body = await response.json().catch(() => null) as { error?: { errors?: { reason?: string }[] } } | null;
  return body?.error?.errors?.some(item => item.reason === 'rateLimitExceeded' || item.reason === 'userRateLimitExceeded') ?? false;
 }

 async function get(url: URL, requestHeaders?: HeadersInit, signal?: AbortSignal) {
  for (let attempt = 0; ; attempt++) {
   try {
    const headers = new Headers(requestHeaders);
    headers.set('Authorization', 'Bearer ' + await accessToken());
    headers.set('Accept-Encoding', 'identity');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    let response: Response;
    try {
     response = await request(url, { headers, redirect: 'error', signal: signal ? AbortSignal.any([signal, controller.signal]) : controller.signal });
    } finally {
     // The deadline applies to response headers so a large approved download can finish streaming.
     clearTimeout(timer);
    }
    if (response.ok) return response;
    if (response.status === 401 && attempt === 0) {
     token = undefined;
     await response.body?.cancel().catch(() => {});
     continue;
    }
    const canRetry = await transient(response);
    const retryAt = response.headers.get('retry-after');
    await response.body?.cancel().catch(() => {});
    if (retryAt && (!/^\d+$/.test(retryAt) || Number(retryAt) > 2)) throw new DriveError(response.status, canRetry);
    if (!canRetry || attempt >= 1) throw new DriveError(response.status, canRetry);
    await new Promise(resolve => setTimeout(resolve, Math.max(400, (Number(retryAt) || 0) * 1000)));
   } catch (cause) {
    if (cause instanceof DriveError || signal?.aborted) throw cause;
    if (attempt >= 1) throw new DriveError(502, true);
    await new Promise(resolve => setTimeout(resolve, 400));
   }
  }
 }

 function fileUrl(id: string, params: Record<string, string>) {
  if (!validDriveId(id)) throw new DriveError(404, false);
  const url = new URL(driveEndpoint + '/' + encodeURIComponent(id));
  url.search = new URLSearchParams({ supportsAllDrives: 'true', ...params }).toString();
  return url;
 }

 return {
  async metadata(id: string, signal?: AbortSignal): Promise<DriveFile> {
   return (await get(fileUrl(id, { fields }), undefined, signal)).json();
  },
  async children(id: string, pageToken: string | undefined, signal?: AbortSignal): Promise<{ files: DriveFile[]; nextPageToken?: string; incompleteSearch?: boolean }> {
   if (!validDriveId(id)) throw new DriveError(404, false);
   const url = new URL(driveEndpoint);
   url.search = new URLSearchParams({
    q: `'${id}' in parents and trashed = false and (mimeType = '${folderMime}' or mimeType = '${pdfMime}' or mimeType = '${presentationMime}')`,
    fields: `nextPageToken,incompleteSearch,files(${fields})`,
    pageSize: '100',
    includeItemsFromAllDrives: 'true',
    supportsAllDrives: 'true',
    ...(pageToken ? { pageToken } : {})
   }).toString();
   return (await get(url, undefined, signal)).json();
  },
  media(id: string, range?: string, signal?: AbortSignal) {
   return get(fileUrl(id, { alt: 'media' }), range ? { Range: range } : undefined, signal);
  },
  thumbnail(link: string, signal?: AbortSignal) {
   const url = new URL(link);
   if (url.protocol !== 'https:' || url.port || url.username || url.password || !/^lh[1-9]\.googleusercontent\.com$/.test(url.hostname)) {
    throw new DriveError(404, false);
   }
   return get(url, undefined, signal);
  }
 };
}
