// Next.js calls onRequestError when a Server Component, Route Handler or
// Server Action throws. This is the single place server-side errors are reported.
export async function onRequestError(
  err: unknown,
  request: { path: string; method: string; headers: { [key: string]: string | string[] | undefined } },
  context: { routerKind: string; routePath: string; routeType: string }
) {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  try {
    const { posthogServer: posthog } = await import("./lib/posthog-server");
    if (!posthog) return;

    // Link the error to the browser's PostHog user when its cookie is present
    let distinctId: string | undefined;
    const cookieHeader = request.headers.cookie;
    const cookie = Array.isArray(cookieHeader) ? cookieHeader.join("; ") : cookieHeader;
    const match = cookie?.match(/ph_phc_[^=]+_posthog=([^;]+)/);
    if (match) {
      try {
        distinctId = JSON.parse(decodeURIComponent(match[1])).distinct_id;
      } catch {
        // ignore malformed cookie
      }
    }

    posthog.captureException(err, {
      distinctId,
      properties: {
        path: request.path,
        method: request.method,
        router_kind: context.routerKind,
        route_path: context.routePath,
        route_type: context.routeType,
      },
    });
    await posthog.flush().catch(() => {});
  } catch {
    // Error reporting must never break the app
  }
}
