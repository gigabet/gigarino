// Liveness probe for Coolify / Docker HEALTHCHECK. Deliberately does not call the casino or
// GraphQL backends: an upstream outage shouldn't mark this container unhealthy and block rollouts.
export function GET() {
  return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } })
}
