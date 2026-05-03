/**
 * Creates a Vercel deployment from a single static `index.html` payload.
 */
export async function deployStaticSite(input: {
  deploymentName: string;
  html: string;
}): Promise<{ id: string; url: string | null }> {
  const token = process.env.VERCEL_TOKEN;
  if (!token) {
    throw new Error("VERCEL_TOKEN is not set");
  }

  const teamId = process.env.VERCEL_TEAM_ID;
  const projectId = process.env.VERCEL_PROJECT_ID;

  const url = new URL("https://api.vercel.com/v13/deployments");
  if (teamId) {
    url.searchParams.set("teamId", teamId);
  }

  const body: Record<string, unknown> = {
    name: input.deploymentName,
    target: "production",
    files: [{ file: "index.html", data: input.html }],
  };

  if (projectId) {
    body.project = projectId;
  }

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const json = (await res.json()) as {
    error?: { message?: string };
    id?: string;
    url?: string;
  };

  if (!res.ok) {
    throw new Error(json.error?.message ?? `Vercel deploy failed (${res.status})`);
  }

  return {
    id: json.id ?? "",
    url: json.url ?? null,
  };
}
