const BASE = process.env.PLANKA_BASE_URL ?? 'http://localhost:3333';
const EMAIL = process.env.PLANKA_ADMIN_EMAIL ?? '';
const PASSWORD = process.env.PLANKA_ADMIN_PASSWORD ?? '';

async function getToken(): Promise<string> {
  const res = await fetch(`${BASE}/api/access-tokens`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOrUsername: EMAIL, password: PASSWORD }),
  });
  if (!res.ok) throw new Error('Planka auth mislukt');
  const { item } = await res.json();
  return item as string;
}

export async function GET() {
  try {
    const auth = { Authorization: `Bearer ${await getToken()}` };

    const projectsRes = await fetch(`${BASE}/api/projects`, { headers: auth });
    if (!projectsRes.ok) throw new Error('Projecten ophalen mislukt');
    const { items: projects } = await projectsRes.json();
    if (!projects?.length) throw new Error('Geen projecten gevonden');

    const projectRes = await fetch(`${BASE}/api/projects/${projects[0].id}`, { headers: auth });
    if (!projectRes.ok) throw new Error('Project detail ophalen mislukt');
    const { included: projectIncluded } = await projectRes.json();
    const boards: Array<{ id: string }> = projectIncluded?.boards ?? [];
    if (!boards.length) throw new Error('Geen boards gevonden');

    const boardId = boards[0].id;
    const boardRes = await fetch(`${BASE}/api/boards/${boardId}`, { headers: auth });
    if (!boardRes.ok) throw new Error('Board detail ophalen mislukt');
    const { included } = await boardRes.json();
    const lists: Array<{ id: string; name: string; boardId: string }> = (included?.lists ?? [])
      .filter((l: { boardId: string }) => l.boardId === boardId);

    return Response.json({ boardId, lists });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Onbekende fout';
    return Response.json({ error: msg }, { status: 500 });
  }
}
