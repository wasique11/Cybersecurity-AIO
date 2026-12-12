import { defineLesson } from '../schema'

export const cloud = [
  defineLesson({
    slug: 'excessive-cloud-permissions',
    title: 'Excessive Cloud Permissions',
    cat: 'cloud',
    level: 'Core',
    aka: ['over-privileged IAM', 'wildcard permissions', 'least privilege failures'],
    prereq: 'Understand authorization and least privilege.',
    needs: ['identity-crypto-basics', 'broken-access-control'],
    def: `In cloud platforms, identity and access management (IAM) policies decide what each user, application, and workload can do. Excessive permissions means granting far more than a role needs, such as full administrator rights or wildcard access to every resource.

The extra power is invisible until something goes wrong. Then a single compromised identity can read, change, or delete everything it was allowed to touch.`,
    scenario:
      'Brightwater Analytics gives its nightly report job an administrator role "to save time". A flaw in the report code lets an attacker run commands as that job.',
    conditions: [
      'A role or user holds broad permissions it does not use.',
      'Some path exists to act as that identity: leaked keys, a compromised workload, or a phished user.',
      'No one reviews unused permissions.',
      'Some permissions allow an identity to grant itself more, which turns small access into full control.',
    ],
    relations: [
      ['privilege-escalation', 'Roles that can modify policies allow escalation in the cloud.'],
      ['leaked-secrets', 'Leaked keys are only as dangerous as the permissions behind them.'],
      ['service-trust-abuse', 'Over-trusted workload roles can be borrowed by other services.'],
    ],
    observe: [
      'Access analysis showing permissions that have never been used.',
      'A workload identity calling services unrelated to its job.',
      'Policy changes or new keys created by an application role.',
    ],
    prevent: [
      'Grant least privilege per role, scoped to specific resources and actions.',
      'Use access analyzers to find and remove unused permissions.',
      'Restrict who and what can change IAM policies.',
      'Use guardrails at the organisation level to forbid dangerous actions.',
    ],
    myth: [
      'Broad permissions are fine because only our code uses that role.',
      'If the code is compromised, the attacker inherits everything the role can do.',
    ],
    quiz: [
      [
        'What decides how bad a compromised workload is in the cloud?',
        ['Its programming language', 'The permissions of its identity', 'Its region'],
        1,
        'The blast radius equals the identity’s permissions.',
      ],
      [
        'What helps find excessive permissions?',
        ['Access analysis of unused permissions', 'Bigger instance sizes', 'Disabling logs'],
        0,
        'Unused permissions can usually be removed safely.',
      ],
    ],
    src: ['aws-iam-bp', 'att-t1078-004', 'cwe-269', 'nist-800-207'],
    viz: {
      zones: '~Internet: a | Report job: j | Cloud account: d b k',
      nodes: 'a=Attacker:attacker; j=Nightly report job:service; d=Customer database:db; b=Backups bucket:storage; k=IAM policies:key; l=Least-privilege role:control?',
      assume: 'The flaw in the report code is not specified. The role is fictional.',
      attack: [
        ['setup', 'A nightly job reads one table and writes a report.', { m: ['j>d:read sales table'], hot: 'j' }],
        ['precondition', 'The job runs with an administrator role for convenience.', { bad: 'j' }],
        ['action', 'An attacker exploits a flaw in the job and acts as its identity.', { m: ['a>j:!run as job'], hot: 'a' }],
        ['flow', 'The role allows the attacker to read every table and bucket.', { m: ['j>d:!read all customers', 'j>b:!list backups'], bad: 'j' }],
        ['failure', 'The role can also create new keys for itself.', { m: ['j>k:!create admin key'], cia: 'CI', bad: 'k' }],
        ['impact', 'The attacker gains lasting control of the whole cloud account.', { cia: 'CIA', bad: 'd b' }],
        ['detect', 'Audit logs show the report role creating IAM keys.', { log: 'CLOUDTRAIL CreateAccessKey by role report-job, first time ever' }],
      ],
      defense: [
        ['control', 'The job gets a role that can read one table and write one bucket only.', { good: 'l' }],
        ['flow', 'Attempts to read other data or change IAM are denied.', { m: ['j>d:!read all customers #x', 'j>k:!create admin key #x'], good: 'l' }],
        ['outcome', 'The flaw still needs fixing, but the damage is limited to the sales table.', { good: 'b k', cia: 'CI', log: 'CLOUDTRAIL AccessDenied for role report-job' }],
      ],
    },
  }),

  defineLesson({
    slug: 'exposed-storage',
    title: 'Exposed Cloud Storage',
    cat: 'cloud',
    level: 'Core',
    aka: ['public bucket', 'open storage container', 'misconfigured object storage'],
    prereq: 'Know what cloud object storage and access policies are.',
    needs: ['excessive-cloud-permissions'],
    def: `Cloud object storage (often called buckets or containers) holds files that can be shared through access policies. Exposed storage happens when a policy or setting makes private files readable, or even writable, by anyone on the internet.

Major providers now block public access by default for new storage. Exposure usually comes from a deliberate change, an old setting, or a link that grants broad access.`,
    scenario:
      'Hazelton Recruitment shares a bucket of candidate CVs with a contractor. To make it "just work", someone allows public read access. The contractor finishes, but the setting stays.',
    conditions: [
      'A policy, access list, or shared link grants anonymous or overly broad access.',
      'Account-level public access blocks are disabled.',
      'The location is discoverable, for example by guessing names or following leaked links.',
      'Writable public storage also lets others replace files, which affects integrity.',
    ],
    relations: [
      ['cloud-misconfiguration', 'Exposed storage is one specific cloud misconfiguration.'],
      ['sensitive-data-exposure', 'The same outcome: data reaches people who should not see it.'],
      ['data-exfiltration', 'No intrusion is needed when the data is already public.'],
    ],
    observe: [
      'Configuration scanners flagging public buckets.',
      'Access logs with anonymous reads from unknown addresses.',
      'Provider alerts about public access on sensitive storage.',
    ],
    prevent: [
      'Enable account-wide public access blocks and allow exceptions only by review.',
      'Share with named identities or short-lived signed links instead of public access.',
      'Tag and scan storage that holds sensitive data.',
      'Log access and alert on anonymous reads.',
    ],
    myth: [
      'Nobody will find a bucket if they do not know its name.',
      'Names are often guessable or leak in code and links. Access control, not secrecy of names, protects data.',
    ],
    quiz: [
      [
        'What is the safest way to share files with a contractor?',
        ['Make the bucket public', 'Grant access to the contractor’s identity or use a short-lived signed link', 'Email the bucket name'],
        1,
        'Scoped, time-limited access avoids public exposure.',
      ],
      [
        'What stops individual buckets from being made public by mistake?',
        ['Account-wide public access block', 'Longer bucket names', 'Storing fewer files'],
        0,
        'Guardrails override individual mistakes.',
      ],
    ],
    src: ['aws-s3-bpa', 'att-t1530', 'top10-a02', 'cwe-200'],
    viz: {
      zones: '~Internet: a | Recruitment team: u | Cloud storage: b',
      nodes: 'u=Recruiter:user; a=Anyone online:attacker; b=CV bucket:storage; g=Public access block:control?',
      assume: 'How the bucket name was found is not shown.',
      attack: [
        ['setup', 'Recruiters store candidate CVs in a private bucket.', { m: ['u>b:upload CVs'], hot: 'b' }],
        ['precondition', 'Public read was enabled for a contractor and never removed.', { bad: 'b' }],
        ['action', 'Someone requests the bucket listing without signing in.', { m: ['a>b:!anonymous list'], hot: 'a' }],
        ['flow', 'Storage returns the file list because the policy allows anyone.', { m: ['b>a:!file list'] }],
        ['failure', 'Every CV can be downloaded anonymously.', { m: ['b>a:!CV files'], cia: 'C', bad: 'b' }],
        ['impact', 'Personal data of thousands of candidates is exposed.', { cia: 'C', bad: 'u' }],
        ['detect', 'Access logs show anonymous downloads from unknown addresses.', { log: 'S3 ACCESS anonymous GET x 4,210 from 203.0.113.44' }],
      ],
      defense: [
        ['control', 'Account-wide public access block is on. Contractors get scoped, expiring access.', { good: 'g' }],
        ['flow', 'The anonymous request is refused regardless of the bucket policy.', { m: ['a>b:!anonymous list #x'], good: 'b' }],
        ['outcome', 'Only named identities can read CVs, and every access is logged.', { m: ['u>b:signed access #ok'], good: 'b u', cia: 'C', log: 'S3 public access blocked by account setting' }],
      ],
    },
  }),

  defineLesson({
    slug: 'leaked-secrets',
    title: 'Leaked Secrets',
    cat: 'cloud',
    level: 'Core',
    aka: ['hard-coded credentials', 'API key leak', 'secrets in code'],
    prereq: 'Know what an API key or access key is.',
    needs: ['identity-crypto-basics'],
    def: `Secrets are passwords, API keys, tokens, and private keys that grant access. They leak when they are written into source code, configuration files, logs, container images, or chat messages that others can read.

Public code repositories are scanned constantly for keys, so a pushed secret should be treated as compromised immediately. Deleting the commit is not enough, because history and copies remain.`,
    scenario:
      'A developer at Fenwick Maps hard-codes a cloud access key in a script to test it, then pushes the repository to a public code host.',
    conditions: [
      'A long-lived secret is stored in a place others can read.',
      'The secret still works and has meaningful permissions.',
      'No secret scanning or push protection is in place.',
      'Short-lived, scoped credentials reduce the impact of any leak.',
    ],
    relations: [
      ['excessive-cloud-permissions', 'A leaked key is as powerful as its permissions.'],
      ['cicd-compromise', 'Pipelines are a common place secrets leak from.'],
      ['security-misconfiguration', 'Secrets in debug pages are another leak path.'],
    ],
    observe: [
      'Secret scanning alerts on commits or images.',
      'Use of a key from an unfamiliar location or for new actions.',
      'Provider notifications that a key appeared publicly.',
    ],
    prevent: [
      'Store secrets in a secrets manager and inject them at runtime.',
      'Enable secret scanning and push protection.',
      'Prefer short-lived credentials, such as workload identity federation, over static keys.',
      'Rotate any exposed secret immediately and review its use.',
    ],
    respond: [
      'Revoke or rotate the secret first, then clean history.',
      'Review logs for every action taken with the secret since it leaked.',
    ],
    myth: [
      'Deleting the commit removes the leak.',
      'The secret remains in history, forks, and caches. Rotation is the fix.',
    ],
    quiz: [
      [
        'What is the first step after a secret is pushed publicly?',
        ['Delete the commit and move on', 'Revoke or rotate the secret', 'Rename the repository'],
        1,
        'Assume it is already copied.',
      ],
      [
        'Which approach removes static keys from code entirely?',
        ['Workload identity federation with short-lived tokens', 'Base64-encoding the key', 'Putting the key in a comment'],
        0,
        'Short-lived tokens are issued at runtime and expire.',
      ],
    ],
    src: ['cs-secrets', 'github-secret-scanning', 'att-t1552-001', 'cwe-798'],
    viz: {
      zones: '~Public code host: r a | Developer: u | Cloud account: c',
      nodes: 'u=Developer laptop:device; r=Public repository:file; a=Key scanner:attacker; c=Cloud resources:cloud; v=Secrets manager and push protection:control?',
      assume: 'The key is fictional and shown only as a token.',
      attack: [
        ['setup', 'The developer writes a script that talks to the cloud account.', { m: ['u>c:test with key'], hot: 'u' }],
        ['precondition', 'The access key is typed directly into the script.', { bad: 'u' }],
        ['action', 'The script is pushed to a public repository.', { m: ['u>r:push script with key'], bad: 'r' }],
        ['flow', 'Automated scanners find the key within minutes.', { m: ['r>a:!key found'], hot: 'a' }],
        ['failure', 'The key is valid and long-lived.', { m: ['a>c:!use key'], cia: 'C', bad: 'c' }],
        ['impact', 'The attacker reads data and starts costly compute resources.', { cia: 'CIA', bad: 'c' }],
        ['detect', 'The provider warns that the key appeared publicly, and usage spikes.', { log: 'PROVIDER key AKIA..EX exposed publicly; new regions in use' }],
      ],
      defense: [
        ['control', 'Secrets live in a manager, and push protection scans every commit.', { good: 'v' }],
        ['flow', 'The push is blocked because it contains a credential pattern.', { m: ['u>r:push script with key #x'], good: 'v' }],
        ['outcome', 'The script reads a short-lived token at runtime instead.', { m: ['v>u:short-lived token #ok'], good: 'c', cia: 'C', log: 'PUSH PROTECTION blocked commit containing secret' }],
      ],
    },
  }),

  defineLesson({
    slug: 'cloud-misconfiguration',
    title: 'Cloud Misconfiguration',
    cat: 'cloud',
    level: 'Core',
    aka: ['cloud security posture', 'open security group', 'infrastructure as code drift'],
    prereq: 'Understand security misconfiguration in web applications.',
    needs: ['security-misconfiguration'],
    def: `Cloud misconfiguration covers unsafe settings in cloud services: management ports open to the internet, logging turned off, encryption disabled, or databases reachable from anywhere. In the cloud, configuration is the perimeter, so one setting can expose a whole system.

Exposed storage and excessive permissions are specific cases with their own lessons. This lesson covers the general pattern and how infrastructure as code and posture checks help.`,
    scenario:
      'To debug a problem, an engineer at Saltmarsh Games opens the database firewall rule to all internet addresses and forgets to close it.',
    conditions: [
      'Settings can be changed by hand, outside review.',
      'Insecure options are allowed by organisation policy.',
      'No continuous check compares the live environment to a secure baseline.',
      'Exposure becomes exploitable if the service also has weak authentication or a known flaw.',
    ],
    relations: [
      ['security-misconfiguration', 'The same failure in application and server settings.'],
      ['exposed-storage', 'A specific storage case.'],
      ['excessive-cloud-permissions', 'A specific identity case.'],
    ],
    observe: [
      'Posture management tools flagging internet-exposed databases or ports.',
      'Configuration changes made outside the deployment pipeline.',
      'Connection attempts from many internet addresses to a database port.',
    ],
    prevent: [
      'Define infrastructure as code and review changes like application code.',
      'Use organisation-level policies that forbid dangerous settings.',
      'Run continuous posture checks and fix drift automatically where safe.',
      'Use private networking for databases and management interfaces.',
    ],
    myth: [
      'The cloud provider secures everything for us.',
      'Under the shared responsibility model, the provider secures the platform, and you secure how you configure it.',
    ],
    quiz: [
      [
        'Who is responsible for a database firewall rule you set in the cloud?',
        ['The provider', 'You, the customer', 'Nobody'],
        1,
        'Configuration is the customer’s side of shared responsibility.',
      ],
      [
        'What catches a rule changed by hand outside review?',
        ['Continuous posture checks against a baseline', 'More storage', 'A bigger instance'],
        0,
        'Drift detection compares live settings to the approved state.',
      ],
    ],
    src: ['cs-iac', 'top10-a02', 'nist-800-53', 'cwe-16'],
    viz: {
      zones: '~Internet: a | Engineer: u | Cloud network: f d',
      nodes: 'u=Engineer:user; a=Internet scanners:attacker; f=Database firewall rule:network; d=Game accounts database:db; p=Policy as code and drift checks:control?',
      assume: 'The database is assumed to have weak authentication in this scenario.',
      attack: [
        ['setup', 'The accounts database is meant to accept connections only from the game servers.', { hot: 'f d' }],
        ['precondition', 'Engineers can change firewall rules by hand without review.', { bad: 'f' }],
        ['action', 'For debugging, the rule is opened to every internet address.', { m: ['u>f:allow from anywhere'], bad: 'f' }],
        ['flow', 'Internet scanners find the open database port within hours.', { m: ['a>f:!port scan'], hot: 'a' }],
        ['failure', 'A weak database password is guessed.', { m: ['a>d:!sign in'], cia: 'C', bad: 'd' }],
        ['impact', 'Player account data is copied and some records are altered.', { m: ['d>a:!player records'], cia: 'CI', bad: 'd' }],
        ['detect', 'Posture tooling flags a database reachable from the internet.', { log: 'POSTURE db-accounts port 5432 open to 0.0.0.0/0' }],
      ],
      defense: [
        ['control', 'Policy as code forbids database rules open to the internet.', { good: 'p' }],
        ['flow', 'The manual change is rejected and drift is reverted.', { m: ['u>f:allow from anywhere #x'], good: 'f' }],
        ['outcome', 'Debugging happens through a private, logged access path.', { good: 'd', cia: 'CI', log: 'POLICY denied ingress rule 0.0.0.0/0 on database' }],
      ],
    },
  }),

  defineLesson({
    slug: 'service-trust-abuse',
    title: 'Abuse of Service-to-Service Trust',
    cat: 'cloud',
    level: 'Advanced',
    aka: ['trusted relationship abuse', 'role chaining', 'metadata credential theft', 'workload identity abuse'],
    prereq: 'Understand SSRF and excessive cloud permissions.',
    needs: ['ssrf', 'excessive-cloud-permissions'],
    def: `Cloud services trust each other through workload identities, roles, and network position. A web server may automatically receive credentials from the platform. A third-party vendor may hold a role in your account.

Abuse of service-to-service trust happens when an attacker controls one trusted service and uses that trust to reach others. Common patterns include reading a workload’s credentials through SSRF, chaining roles across accounts, and using a compromised vendor’s access. ATT&CK describes the vendor case as Trusted Relationship (T1199).`,
    scenario:
      'At Corran Health, a public image-resizing service runs with a role that can read the patient-records bucket. An SSRF flaw lets an attacker make the service fetch its own temporary credentials.',
    conditions: [
      'One service is reachable or controllable by an attacker.',
      'That service holds credentials or trust that reach more sensitive services.',
      'The metadata or credential endpoint can be reached through the service, for example via SSRF without IMDSv2-style protections.',
      'Trust policies are broad, such as allowing any principal in a partner account.',
    ],
    relations: [
      ['ssrf', 'A common way to make a trusted service fetch its own credentials.'],
      ['lateral-movement', 'The cloud form of moving from one system to another.'],
      ['excessive-cloud-permissions', 'Overly broad roles make the trusted hop more valuable.'],
      ['api-authorization-failures', 'Internal APIs that trust the caller’s network position.'],
    ],
    observe: [
      'Workload credentials used from outside their own service or network.',
      'Unexpected role assumptions or cross-account access.',
      'Requests from a public service to internal metadata endpoints.',
    ],
    prevent: [
      'Require session-based metadata access (such as IMDSv2) and block metadata access where not needed.',
      'Give each service its own narrowly scoped identity.',
      'Restrict trust policies to specific roles and conditions.',
      'Do not trust callers because of network position. Authenticate service-to-service calls.',
    ],
    myth: [
      'Internal services are safe because only our own services can call them.',
      'If any trusted service is compromised, its trust is the attacker’s trust. Each call needs its own authorization.',
    ],
    quiz: [
      [
        'Why are SSRF flaws especially dangerous in the cloud?',
        ['They slow down servers', 'They can make a service fetch its own cloud credentials', 'They change DNS records'],
        1,
        'Workload credentials are often available on a local endpoint.',
      ],
      [
        'Which principle limits trust abuse?',
        ['Trust by network location', 'Narrow, per-service identities with authenticated calls', 'One shared role for all services'],
        1,
        'Zero trust architecture authenticates and authorizes each request.',
      ],
    ],
    src: ['att-t1199', 'aws-imds', 'nist-800-207', 'nist-800-204', 'cwe-441'],
    viz: {
      zones: '~Internet: a | Image service: i m | Records account: b',
      nodes: 'a=Attacker:attacker; i=Image resizer:service; m=Metadata credential endpoint:key; b=Patient records bucket:storage; z=Scoped roles and session-only metadata:control?',
      assume: 'The SSRF flaw and endpoint are generic. No request format is shown.',
      attack: [
        ['setup', 'The resizer fetches images from URLs and runs with a cloud role.', { hot: 'i' }],
        ['precondition', 'The role can read patient records, and metadata answers simple requests.', { bad: 'i m' }],
        ['action', 'The attacker submits an image URL that points to the metadata endpoint.', { m: ['a>i:!image URL = metadata'], hot: 'a' }],
        ['flow', 'The resizer fetches its own temporary credentials and returns them.', { m: ['i>m:fetch', 'm>i:temporary credentials', 'i>a:!credentials in response'] }],
        ['failure', 'The attacker uses the resizer’s identity from outside.', { m: ['a>b:!read as image service'], bad: 'b', cia: 'C' }],
        ['impact', 'Patient records are read through a chain of trusted hops.', { cia: 'C', bad: 'b' }],
        ['detect', 'Credentials issued to the resizer are used from an external address.', { log: 'CLOUD role image-svc used from 198.51.100.5, outside VPC' }],
      ],
      defense: [
        ['control', 'Metadata needs a session token, the resizer’s role has no records access, and URLs are allow-listed.', { good: 'z' }],
        ['flow', 'The metadata request fails, and even valid credentials could not read records.', { m: ['i>m:fetch #x', 'a>b:!read as image service #x'], good: 'm b' }],
        ['outcome', 'Each service holds only the trust it needs.', { good: 'i', cia: 'C', log: 'IMDS token required, request rejected' }],
      ],
    },
  }),
]
