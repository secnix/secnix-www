export interface EngineeringNote {
  date: string;
  cat: 'ai' | 'systems' | 'web';
  tag: string;
  title: string;
  summary: string;
}

export const ENGINEERING_NOTES: EngineeringNote[] = [
  {
    date: '2026-12',
    cat: 'ai',
    tag: 'Governed AI',
    title: 'Engineering Discipline in the Age of AI: The End of "Vibe Coding"',
    summary:
      'How separating architectural theory from step-by-step runbooks and enforcing parallel multi-role preflight councils prevents context rot and silent regressions.',
  },
  {
    date: '2026-12',
    cat: 'web',
    tag: 'Web & Edge',
    title: 'Why Safari 27.3 Breaks Manual Light Mode (and the color-scheme: only light Fix)',
    summary:
      'Inside WebKit Adaptive Dark Mode paint-time transforms, why plain color-scheme: light fails, and how only light plus pre-paint meta sync fixes manual theme toggles.',
  },
  {
    date: '2019-02',
    cat: 'web',
    tag: 'Web & Edge',
    title: 'Serverless Contact Forms for Static Sites on AWS Lambda, API Gateway & SES',
    summary:
      'Our 2019 Engineering Titbits guide to retiring stateful web servers in favour of event-driven static + function endpoints.',
  },
  {
    date: '2018-10',
    cat: 'systems',
    tag: 'Distributed Systems',
    title: 'Distributed Containerised Infrastructure with OpenShift, Apigee & Cassandra',
    summary:
      'Designing resilient multi-component enterprise platforms on RHEL with programmatic API management and replicated NoSQL storage.',
  },
  {
    date: '2018-04',
    cat: 'systems',
    tag: 'Distributed Systems',
    title: 'Container-Native Monitoring: Peeling the Observability Onion',
    summary:
      'Practical telemetry layers for orchestrated container platforms, moving from host-level checks to pod and service-level visibility.',
  },
  {
    date: '2018-03',
    cat: 'systems',
    tag: 'Distributed Systems',
    title: 'A 12-Factor App in OpenShift -- Deep Dive',
    summary:
      'Mapping twelve-factor portability and configuration hygiene onto enterprise Kubernetes and Red Hat OpenShift deployments.',
  },
];
