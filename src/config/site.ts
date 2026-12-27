export interface ServiceOffering {
  id: string;
  name: string;
  timeline: string;
  idealFor: string;
  summary: string;
  deliverables: string[];
  engagementType: string;
}

export interface OutcomeMetric {
  value: string;
  label: string;
  context: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SITE_CONFIG = {
  name: 'Daniel Hale',
  title: 'Daniel Hale — Independent Cloud & DevOps Engineer',
  role: 'Principal Cloud & Infrastructure Consultant',
  location: 'Remote · US & EU timezones (UTC-5 to UTC+1)',
  availability: 'Available for Q1 2027 engagements (1 slot open)',
  email: 'hello@danielhale.dev',
  schedulingUrl: 'https://cal.com/danielhale/30min',
  githubUrl: 'https://github.com/danielhale-infra',
  linkedinUrl: 'https://linkedin.com/in/danielhale-infra',
  siteUrl: import.meta.env.SITE || 'https://danielhale.dev',
  description:
    'Independent Cloud & DevOps engineer helping B2B SaaS and fintech teams cut AWS/GCP spend, stabilize Kubernetes clusters, and speed up CI/CD pipelines.',
  ogImage: '/og-default.svg',
  contactEndpoint:
    import.meta.env.PUBLIC_CONTACT_FORM_ENDPOINT ||
    'https://formspree.io/f/your-form-id',
  web3formsKey: import.meta.env.PUBLIC_WEB3FORMS_ACCESS_KEY || '',
} as const;

export const HERO_OUTCOMES: OutcomeMetric[] = [
  {
    value: '38%',
    label: 'Avg. AWS & GCP spend reduced',
    context: 'Compute, NAT egress & RDS right-sizing',
  },
  {
    value: '6 min',
    label: 'Monorepo CI/CD deploy time',
    context: 'Down from 42 min via remote BuildKit cache',
  },
  {
    value: '99.98%',
    label: 'Production API availability',
    context: 'Multi-AZ EKS with progressive Argo rollouts',
  },
  {
    value: '-74%',
    label: 'Off-hours on-call pages',
    context: 'Burn-rate SLO alerting replacing noisy CPU checks',
  },
];

export const CORE_STACK = [
  {
    category: 'Cloud Platforms',
    items: ['AWS (EKS, ECS, RDS, VPC, IAM)', 'GCP (GKE, Cloud SQL, Cloud Run)'],
  },
  {
    category: 'Infrastructure as Code',
    items: ['Terraform', 'OpenTofu', 'Terragrunt', 'Helm / Kustomize'],
  },
  {
    category: 'Containers & Delivery',
    items: ['Kubernetes', 'Karpenter', 'Docker / BuildKit', 'GitHub Actions', 'Argo CD'],
  },
  {
    category: 'Observability & Security',
    items: ['Prometheus', 'Grafana', 'OpenTelemetry', 'IAM least-privilege', 'SOC 2 prep'],
  },
];

export const SERVICES: ServiceOffering[] = [
  {
    id: 'infra-audit',
    name: 'Infrastructure & FinOps Audit',
    timeline: '2 weeks · Fixed scope',
    engagementType: 'Diagnostic & Roadmap',
    idealFor: 'Series A–C teams with rising cloud bills or fragile deploys',
    summary:
      'A deep read-only audit of your AWS/GCP accounts, Terraform state, Kubernetes topology, and CI/CD pipelines—ending with a prioritized 90-day remediation backlog.',
    deliverables: [
      'Line-by-line cloud cost breakdown (compute, NAT egress, RDS, idle EBS/snapshots)',
      'Reliability, IAM blast-radius, and backup/DR gap assessment',
      'Concrete Terraform/K8s PRs for the highest-ROI quick wins',
      '60-minute engineering walkthrough & Q&A with your leads',
    ],
  },
  {
    id: 'platform-sprint',
    name: 'Cloud Migration / Platform Sprint',
    timeline: '4–8 weeks · Milestone-based',
    engagementType: 'Hands-on Execution',
    idealFor: 'Teams moving off click-ops EC2/ECS onto clean IaC and Kubernetes',
    summary:
      'End-to-end architecture and hands-on implementation in your repos—building reproducible Terraform modules, hardened clusters, and fast CI/CD with zero cutover downtime.',
    deliverables: [
      'Modular Terraform codebase with remote state locking and drift checks',
      'Production-ready EKS/GKE or ECS platform with autoscaling & ingress',
      'Zero-downtime traffic cutover plan with automated rollback triggers',
      'Internal runbooks and pairing sessions so your engineers own it',
    ],
  },
  {
    id: 'fractional-devops',
    name: 'Fractional Principal DevOps',
    timeline: 'Monthly retainer · 2–3 days/week',
    engagementType: 'Embedded Partner',
    idealFor: 'Product teams not ready for a full-time Staff SRE hire',
    summary:
      'Steady senior infrastructure ownership embedded directly in your Slack and PR queue—unblocking releases, tuning observability, and mentoring backend engineers.',
    deliverables: [
      'PR reviews and pairing on Terraform, Dockerfiles, and GitHub Actions',
      'SLO/SLI dashboarding and alert hygiene to protect engineer focus',
      'SOC 2 / security readiness remediation (OIDC, secrets, network policy)',
      'Quarterly capacity & FinOps reviews with leadership',
    ],
  },
];

export const CLIENT_FAQS: FaqItem[] = [
  {
    question: 'Do you work inside our repositories and cloud accounts, or behind an agency wall?',
    answer:
      'Directly inside your GitHub organization, Slack/Linear, and AWS or GCP accounts under least-privilege IAM roles. Every line of Terraform, CI config, and documentation lands in your repos with clear commit history so nothing depends on me staying around.',
  },
  {
    question: 'How quickly can we start after an intro call?',
    answer:
      'Typically within 5–10 business days once scope and read-only IAM/repo access are settled. For Infrastructure Audits, I can usually begin the following Monday.',
  },
  {
    question: 'Do you take on 24/7 primary on-call rotations?',
    answer:
      'I build the monitoring, runbooks, and self-healing automation so your on-call rotation stays quiet, and I support major cutovers and escalation reviews—but I do not replace an internal 24/7 pager rotation.',
  },
  {
    question: 'How do you price engagements?',
    answer:
      'Audits and well-bounded Platform Sprints are fixed-scope with clear milestones. Fractional DevOps retainers are billed monthly at a predictable weekly day allocation with no surprise hourly overages.',
  },
  {
    question: 'Can you collaborate with our SOC 2 or ISO 27001 auditor?',
    answer:
      'Yes. Much of my work involves cleaning up IAM federation (GitHub OIDC, AWS Identity Center), encrypting storage/backups, enforcing branch protections, and producing clean IaC evidence.',
  },
];
