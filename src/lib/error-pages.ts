export interface SecnixErrorSpec {
  code: number;
  label: string;
  headline: string;
  body: string;
  quip: string;
}

export const SECNIX_ERROR_CATALOG: Record<number, SecnixErrorSpec> = {
  400: {
    code: 400,
    label: 'Bad Request',
    headline: 'That request came in sideways',
    body: 'We parsed it three ways and still could not figure out what you meant. Check the URL or query parameters and give it another shot.',
    quip: 'Diagnostic: malformed syntax at the edge.',
  },
  401: {
    code: 401,
    label: 'Unauthorized',
    headline: 'Papers, please',
    body: 'You need valid credentials before we open this vault. Even our own engineers have to badge in.',
    quip: 'Diagnostic: missing or expired authentication.',
  },
  403: {
    code: 403,
    label: 'Forbidden',
    headline: 'Nice try, wrong clearance',
    body: 'This area is locked behind role-based access control. If you genuinely need access, ask your workspace admin (or bring very good coffee).',
    quip: 'Diagnostic: RBAC policy denied access.',
  },
  404: {
    code: 404,
    label: 'Not Found',
    headline: "Oops -- we didn't think you'd look there",
    body: 'Either this page moved, never existed, or one of our engineers tidied up a route without telling marketing.',
    quip: 'Diagnostic: 0 bytes found at this coordinate.',
  },
  405: {
    code: 405,
    label: 'Method Not Allowed',
    headline: 'Right address, wrong verb',
    body: 'This endpoint speaks a different HTTP dialect. Try a standard GET request instead of whatever creative verb just hit the edge.',
    quip: 'Diagnostic: HTTP method rejected by route handler.',
  },
  418: {
    code: 418,
    label: "I'm a Teapot",
    headline: 'Short, stout, and strictly RFC 2324 compliant',
    body: 'Secnix builds distributed systems, not espresso machines. If you are looking for coffee, you are on the wrong protocol.',
    quip: 'Diagnostic: HTCPCP refusal.',
  },
  429: {
    code: 429,
    label: 'Too Many Requests',
    headline: 'Easy on the F5 key',
    body: 'Our edge rate limiter just stepped in to keep the lights on. Take a breather for a few seconds and try again.',
    quip: 'Diagnostic: per-client edge quota temporarily exceeded.',
  },
  500: {
    code: 500,
    label: 'Internal Server Error',
    headline: "Well, that wasn't in the runbook",
    body: 'Something tripped inside our Worker. No need to panic -- our telemetry already saw it, and we are probably staring at the stack trace right now.',
    quip: 'Diagnostic: unhandled runtime exception.',
  },
  502: {
    code: 502,
    label: 'Bad Gateway',
    headline: 'The upstream node ghosted us',
    body: 'Our edge Worker asked an upstream service for help and got radio silence in return. This usually clears up on a quick retry.',
    quip: 'Diagnostic: invalid upstream response.',
  },
  503: {
    code: 503,
    label: 'Service Unavailable',
    headline: 'Briefly under the hood',
    body: 'We are either rolling out a fresh deploy or catching our breath under heavy load. Give it a moment and reload.',
    quip: 'Diagnostic: service temporarily unavailable.',
  },
  504: {
    code: 504,
    label: 'Gateway Timeout',
    headline: 'Still waiting on the far end',
    body: 'The upstream service took too long to answer, so our edge cut the line rather than leave you staring at a spinner forever.',
    quip: 'Diagnostic: upstream deadline exceeded.',
  },
};

export function getErrorSpec(code: number): SecnixErrorSpec {
  return SECNIX_ERROR_CATALOG[code] ?? SECNIX_ERROR_CATALOG[500];
}
