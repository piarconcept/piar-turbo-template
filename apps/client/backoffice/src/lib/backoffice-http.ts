import { HttpClient } from '@piar/infra-client-common-http';

export function backofficeBaseUrl(override?: string) {
  const configured = override ?? process.env.NEXT_PUBLIC_BACKOFFICE_BFF_URL;
  const fallback = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5050';
  return (configured || fallback).replace(/\/$/, '');
}

export function backofficeHttp(accessToken: string, baseUrl?: string) {
  const http = new HttpClient(backofficeBaseUrl(baseUrl));
  http.setBearerToken(accessToken);
  return http;
}
