import { NextRequest } from 'next/server';

export async function proxy(
  url: string,
  req: NextRequest,
  extraHeaders?: Record<string, string>,
): Promise<Response> {
  const upstream = await fetch(url, {
    method: req.method,
    headers: { 'Content-Type': 'application/json' },
    body: await req.text(),
  });
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json',
      ...extraHeaders,
    },
  });
}
