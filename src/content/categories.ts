import type { Category } from './schema'

/**
 * Curriculum categories in learning order. Every lesson's prerequisites
 * appear earlier in this sequence; the test suite enforces that.
 * Each category connects attacker
 * goals and consequences to the defender's work. The Prevent, Detect and
 * Respond columns echo the NIST CSF 2.0 Functions (Govern, Identify, Protect,
 * Detect, Respond, Recover) without claiming to be an official mapping.
 */
export const CATEGORIES: Category[] = [
  {
    id: 'foundations',
    title: 'Foundations',
    short: 'Foundations',
    intro:
      'The vocabulary and mental models every later lesson uses: what security protects, how computers and networks talk, and the building blocks of identity and cryptography.',
    goals: ['Not applicable here. These lessons describe the systems that attackers target.'],
    consequences: ['Without these models, later lessons read as magic tricks instead of predictable failures.'],
    prevent: ['Learn to name assets, trust boundaries, and the data flows between them.'],
    detect: ['Know what normal requests, logins, and processes look like, so the abnormal stands out.'],
    respond: ['Understand who owns a system and what authorization you have before you touch it.'],
  },
  {
    id: 'network',
    title: 'Network and Protocol',
    short: 'Network',
    intro:
      'Attacks on how data travels: who is allowed to answer, whether a message is fresh, and whether a service can stay reachable.',
    goals: ['Intercept or alter traffic', 'Redirect users to attacker infrastructure', 'Replay captured messages', 'Overwhelm capacity'],
    consequences: ['Credential and data exposure on the wire', 'Users sent to impostor services', 'Service outages'],
    prevent: ['Authenticated encryption such as TLS', 'DNSSEC validation and hardened resolvers', 'Nonces and timestamps', 'Upstream filtering and capacity planning'],
    detect: ['Certificate warnings and ARP table churn', 'Unexpected DNS answers', 'Traffic spikes by source and protocol'],
    respond: ['Isolate rogue hosts', 'Flush poisoned caches', 'Engage upstream DDoS mitigation'],
  },
  {
    id: 'identity',
    title: 'Identity and Social Engineering',
    short: 'Identity',
    intro:
      'Attacks that target people and their credentials. Most need no software flaw at all, which is why identity controls and reporting culture matter so much.',
    goals: ['Obtain passwords, session tokens, or MFA approvals', 'Persuade someone to pay, share, or install', 'Gain a foothold through a legitimate account'],
    consequences: ['Account takeover and data access under a trusted name', 'Fraudulent payments', 'A first step toward larger intrusions'],
    prevent: ['Phishing-resistant MFA', 'Out-of-band verification for payments and changes', 'Rate limits and breached-password checks'],
    detect: ['Impossible travel and new-device sign-ins', 'Bursts of failed logins across many accounts', 'User reports of suspicious messages'],
    respond: ['Revoke sessions and reset credentials', 'Contact banks quickly in payment fraud', 'Share indicators with other recipients'],
  },
  {
    id: 'web',
    title: 'Web Application and API Attacks',
    short: 'Web and API',
    intro:
      'Forty-two lessons that move from input handling and browser rules to server behavior, protocol edge cases, and multi-component systems. Each lesson names the exact condition that makes the flaw possible.',
    groups: [
      'Injection into data queries',
      'Cross-site scripting',
      'Injection into interpreters and parsers',
      'Code execution and access control',
      'Authentication and sessions',
      'Server-side requests and files',
      'Protocol, caching, and domains',
      'Configuration, components, and data',
      'Logic, redirects, framing, and availability',
    ],
    goals: ['Read or change data they should not reach', 'Run code on the server or in another user\'s browser', 'Act as another user', 'Exhaust resources'],
    consequences: ['Data breaches', 'Fraudulent transactions', 'Full server compromise', 'Outages'],
    prevent: ['Parameterized interfaces and contextual output encoding', 'Server-side authorization on every request', 'Secure defaults and patched components'],
    detect: ['Unusual errors and parameter values in logs', 'Access patterns across many object IDs', 'Unexpected outbound requests from servers'],
    respond: ['Contain by disabling the vulnerable path', 'Rotate exposed secrets and sessions', 'Fix the root cause, then look for prior abuse'],
  },
  {
    id: 'human',
    title: 'Human, Physical, and Organizational',
    short: 'Human and physical',
    intro:
      'Risks that come from people with legitimate access, from lost hardware, and from doors that do not close. Technical controls only work if the physical and organizational layer holds.',
    goals: ['Use legitimate access for harm', 'Walk in, plug in, or pick up a device', 'Take data out on removable media'],
    consequences: ['Data theft that looks like normal work', 'Device loss exposing unencrypted data', 'Malware introduced past network defenses'],
    prevent: ['Least privilege and separation of duties', 'Full-disk encryption and remote wipe', 'Badge controls and visitor processes'],
    detect: ['Unusual data volumes or after-hours access', 'Unknown USB devices', 'Tailgating observed at entrances'],
    respond: ['Disable access promptly at offboarding', 'Remote lock and wipe', 'Involve HR and legal for insider cases'],
  },
  {
    id: 'wireless',
    title: 'Wireless and Mobile',
    short: 'Wireless and mobile',
    intro:
      'Radio networks anyone nearby can hear, and pocket computers that store secrets and request permissions.',
    goals: ['Lure devices onto attacker-controlled Wi-Fi', 'Read data an app stored carelessly', 'Abuse permissions a user granted'],
    consequences: ['Traffic interception', 'Exposure of tokens and personal data', 'Silent collection of location, contacts, or messages'],
    prevent: ['WPA3 and certificate-validated enterprise Wi-Fi', 'Platform keystores for secrets', 'Minimal permissions and store vetting'],
    detect: ['Duplicate SSIDs from unknown radios', 'Apps requesting permissions unrelated to purpose', 'Mobile threat defense alerts'],
    respond: ['Remove rogue access points', 'Revoke app tokens', 'Uninstall and report malicious apps'],
  },
  {
    id: 'malware',
    title: 'Malware and Endpoint Compromise',
    short: 'Malware and endpoint',
    intro:
      'What malicious software is, how it spreads and hides, and the stages an intruder moves through after the first foothold.',
    goals: ['Execute code on a device', 'Gain higher privileges', 'Stay after reboots', 'Move to other systems', 'Steal or encrypt data'],
    consequences: ['Data theft and extortion', 'Operational disruption', 'Long-term hidden access'],
    prevent: ['Patching and application allow-listing', 'Least privilege and credential hygiene', 'Segmentation and egress control', 'Offline, tested backups'],
    detect: ['EDR alerts on suspicious process chains', 'New autostart entries', 'Unusual internal authentication', 'Large outbound transfers'],
    respond: ['Isolate hosts', 'Preserve evidence', 'Eradicate persistence', 'Restore from known-good backups'],
  },
  {
    id: 'cloud',
    title: 'Cloud and Infrastructure',
    short: 'Cloud',
    intro:
      'In the cloud, configuration is the perimeter. A single policy line can make data public or give a workload far more power than it needs.',
    goals: ['Find exposed storage and credentials', 'Use over-broad roles', 'Pivot through trusted service identities'],
    consequences: ['Large-scale data exposure', 'Resource hijacking and cost', 'Control-plane takeover'],
    prevent: ['Least-privilege IAM and permission boundaries', 'Block public access by default', 'Short-lived credentials', 'Policy-as-code checks'],
    detect: ['Cloud audit logs for unusual API calls', 'Public-exposure findings from posture tools', 'Secret-scanning alerts'],
    respond: ['Revoke and rotate keys', 'Restrict policies', 'Review audit trails for prior access'],
  },
  {
    id: 'supply',
    title: 'Supply Chain and Development',
    short: 'Supply chain',
    intro:
      'Modern software is assembled from other people\'s code and built by automated pipelines. Each link in that chain is a place where trust can be abused.',
    goals: ['Insert code into a package or update', 'Steal pipeline secrets', 'Trick builds into fetching the wrong package'],
    consequences: ['Many downstream victims at once', 'Signed but malicious software', 'Production credential theft'],
    prevent: ['Pinned, verified dependencies', 'Signed builds with provenance', 'Isolated, least-privilege CI', 'Inventories through SBOMs'],
    detect: ['Unexpected dependency or maintainer changes', 'Build output that differs from source', 'Unusual pipeline network calls'],
    respond: ['Identify affected versions using SBOMs', 'Revoke signing keys and tokens', 'Notify downstream users'],
  },
  {
    id: 'ai',
    title: 'AI Security',
    short: 'AI security',
    intro:
      'How AI assistants and agents are built, and how they fail. A language model cannot reliably tell instructions from data, so the defenses focus on what the model is allowed to see and do.',
    goals: ['Steer a model with hidden or untrusted instructions', 'Extract hidden context, secrets, or other users\' data', 'Make an agent take actions with real effects', 'Corrupt what a model learned or retrieves', 'Run up cost or exhaust capacity'],
    consequences: ['Data leaks through a trusted assistant', 'Unauthorized emails, payments, or code changes by agents', 'Wrong answers that people act on', 'Large bills and outages'],
    prevent: ['Least privilege for tools and data', 'Human confirmation for actions with side effects', 'Treat model output as untrusted input', 'Provenance for models, data, and documents', 'Quotas and rate limits'],
    detect: ['Tool calls that do not match the user request', 'Retrieval of documents outside the user\'s access', 'Evaluation drops after retraining', 'Token usage spikes'],
    respond: ['Revoke agent credentials and pause tools', 'Remove poisoned documents and re-index', 'Roll back to a known-good model', 'Review conversation and tool logs'],
  },
  {
    id: 'modern',
    title: 'Modern and Advanced Systems',
    short: 'Modern systems',
    intro:
      'Advanced lessons on APIs at scale, containers and orchestration, and industrial control. They build on most earlier categories.',
    goals: ['Abuse object and function authorization in APIs', 'Escape container isolation', 'Influence physical processes'],
    consequences: ['Mass data access', 'Cluster takeover', 'Safety and availability impacts'],
    prevent: ['Per-object authorization', 'Hardened pod security and RBAC', 'Segmented OT networks with safety systems'],
    detect: ['API access anomalies', 'Kubernetes audit logs', 'OT protocol monitoring'],
    respond: ['Revoke tokens and isolate workloads', 'Follow OT incident plans that put safety first'],
  },
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<Category['id'], Category>
