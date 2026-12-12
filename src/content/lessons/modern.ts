import { defineLesson } from '../schema'

export const modern = [
  defineLesson({
    slug: 'api-authorization-failures',
    title: 'API Authorization Failures',
    cat: 'modern',
    level: 'Advanced',
    aka: ['BOLA', 'broken object level authorization', 'BFLA', 'broken function level authorization', 'mass assignment'],
    prereq: 'Understand broken access control and IDOR first.',
    needs: ['broken-access-control', 'idor'],
    def: `APIs expose data objects and functions directly to apps, partners, and other services. API authorization failures happen when the API does not check, on every request, whether this caller may touch this object, call this function, or set this property.

The OWASP API Security Top 10 (2023 edition) ranks Broken Object Level Authorization first. Related categories cover function-level checks and property-level checks such as mass assignment. Mobile apps and single-page apps make this common, because their API calls are easy to observe and repeat.`,
    scenario:
      'Pinecroft Fitness has a mobile app whose API returns a member’s workout plan by ID. The API also accepts a "role" field when members update their profile.',
    conditions: [
      'The API trusts identifiers or properties sent by the client.',
      'Authorization is enforced in the app’s user interface rather than in the API.',
      'Object IDs are predictable, or functions are discoverable.',
      'Each endpoint implements checks separately, so some are missed.',
    ],
    relations: [
      ['idor', 'IDOR is the web form of object-level authorization failure.'],
      ['broken-access-control', 'The parent category.'],
      ['service-trust-abuse', 'Internal APIs often skip checks because they trust the network.'],
    ],
    observe: [
      'One account requesting many different object IDs in sequence.',
      'Requests to admin functions from non-admin tokens.',
      'Profile updates containing fields the app never sends.',
    ],
    prevent: [
      'Check object ownership or permission on every request, in a shared authorization layer.',
      'Use allow-lists of properties that clients may set.',
      'Deny by default for functions, and test each role against each endpoint.',
      'Prefer unpredictable identifiers, but never rely on them alone.',
    ],
    myth: [
      'Our API is only used by our own app, so it does not need its own checks.',
      'Anyone can call the API directly with their own token. The API must enforce every rule itself.',
    ],
    quiz: [
      [
        'What is broken object level authorization?',
        ['A slow API', 'The API returns an object without checking the caller may access it', 'An expired certificate'],
        1,
        'BOLA is a missing per-object permission check.',
      ],
      [
        'What prevents mass assignment?',
        ['Allow-listing which properties a client may set', 'Encrypting the request body', 'Using longer IDs'],
        0,
        'Only expected fields should be bound to objects.',
      ],
    ],
    src: ['owasp-api', 'cs-authz', 'cs-massassign', 'cwe-639'],
    viz: {
      zones: '~Member’s own client: a | Fitness API: g | Data: d',
      nodes: 'a=Member using API directly:attacker; g=Fitness API:api; d=Member profiles and plans:db; z=Central authorization policy:control?',
      assume: 'Endpoints are described, not reproduced. IDs are fictional.',
      attack: [
        ['setup', 'The app fetches the member’s own plan by ID from the API.', { m: ['a>g:get plan 1001'], hot: 'g' }],
        ['precondition', 'The API checks the token is valid but not who owns plan IDs.', { bad: 'g' }],
        ['action', 'The member changes the ID to another number.', { m: ['a>g:!get plan 1002'], hot: 'a' }],
        ['flow', 'The API looks up plan 1002 and returns it.', { m: ['g>d:read plan 1002', 'd>g:plan + health notes'] }],
        ['failure', 'Another member’s health notes are returned.', { m: ['g>a:!another member’s data'], cia: 'C', bad: 'g' }],
        ['impact', 'A profile update with an extra role field also grants admin rights.', { m: ['a>g:!update profile role=admin', 'g>d:!save role'], cia: 'CI', bad: 'd' }],
        ['detect', 'API logs show one token reading hundreds of plan IDs.', { log: 'API token m-1001 read 312 distinct plan ids in 5m' }],
      ],
      defense: [
        ['control', 'A shared authorization layer checks ownership and allowed fields on every request.', { good: 'z' }],
        ['flow', 'Plan 1002 is refused, and the role field is ignored.', { m: ['a>g:!get plan 1002 #x', 'a>g:!update profile role=admin #x'], good: 'g' }],
        ['outcome', 'Members see only their own data, and roles change only through admin tools.', { m: ['a>g:get plan 1001 #ok'], good: 'd', cia: 'CI', log: 'AUTHZ deny plan 1002 for member 1001' }],
      ],
    },
  }),

  defineLesson({
    slug: 'container-kubernetes-risks',
    title: 'Container and Kubernetes Risks',
    cat: 'modern',
    level: 'Advanced',
    aka: ['container escape', 'privileged pods', 'Kubernetes RBAC', 'cluster security'],
    prereq: 'Know what processes and privileges are, and understand cloud permissions.',
    needs: ['devices-os-processes', 'excessive-cloud-permissions'],
    def: `Containers package an application with its dependencies and run it isolated from other processes on a shared host kernel. Kubernetes schedules many containers across a cluster and has its own API, identities, and permissions.

Risks come from weakening that isolation or the cluster’s permissions: privileged containers, mounting the host filesystem, broad service account rights, exposed dashboards, and missing network policies. A compromise in one container can then spread to the host or the whole cluster.`,
    scenario:
      'Moorside Media runs a public comment service in its Kubernetes cluster. To fix a logging issue, the pod was set to run privileged with the host filesystem mounted, and its service account can list secrets.',
    conditions: [
      'An attacker gains code execution inside one container, for example through an application flaw.',
      'The container runs privileged, as root, or with host mounts.',
      'The pod’s service account has broad permissions in the Kubernetes API.',
      'Default network policy allows pods to reach each other freely.',
    ],
    relations: [
      ['remote-code-execution', 'Usually the first step: code running inside the container.'],
      ['privilege-escalation', 'Container escape is a form of escalation to the host.'],
      ['excessive-cloud-permissions', 'Service accounts behave like over-privileged cloud roles.'],
      ['lateral-movement', 'Flat pod networking enables movement within the cluster.'],
    ],
    observe: [
      'Pods admitted with privileged settings or host mounts.',
      'Service accounts calling the API for secrets they never used before.',
      'Processes in containers starting shells or accessing host paths.',
    ],
    prevent: [
      'Enforce the Restricted Pod Security Standard where possible.',
      'Run as non-root with read-only filesystems and no host mounts.',
      'Give each workload a minimal service account, or none.',
      'Apply network policies and keep the cluster and images patched.',
    ],
    myth: [
      'Containers are a strong security boundary like a virtual machine.',
      'Containers share the host kernel. Isolation depends on configuration, and privileged containers have little isolation at all.',
    ],
    quiz: [
      [
        'Why is a privileged container dangerous?',
        ['It uses more memory', 'It removes most isolation from the host', 'It cannot be logged'],
        1,
        'Privileged containers can act almost like the host.',
      ],
      [
        'What limits what a compromised pod can do in the cluster API?',
        ['A minimal service account with RBAC', 'A bigger node', 'More replicas'],
        0,
        'RBAC scopes the pod’s API permissions.',
      ],
    ],
    src: ['k8s-pss', 'k8s-rbac', 'cs-k8s', 'nist-800-190', 'att-t1611'],
    viz: {
      zones: '~Internet: a | Comment pod: p | Cluster: h k s',
      nodes: 'a=Attacker:attacker; p=Comment service pod:service; h=Node host:device; k=Kubernetes API:api; s=Cluster secrets:key; r=Restricted pods and minimal RBAC:control?',
      assume: 'The initial application flaw and escape mechanics are not shown.',
      attack: [
        ['setup', 'The comment service runs as a pod on a shared node.', { hot: 'p h' }],
        ['precondition', 'The pod is privileged, mounts the host, and its account can read secrets.', { bad: 'p' }],
        ['action', 'An attacker exploits the comment service and runs code in the pod.', { m: ['a>p:!exploit app flaw'], hot: 'a' }],
        ['flow', 'Through the host mount, the attacker reaches the node itself.', { m: ['p>h:!access host filesystem'], bad: 'h' }],
        ['failure', 'The pod’s service account lists every secret in the namespace.', { m: ['p>k:!list secrets', 'k>p:!secret values'], cia: 'C', bad: 'k' }],
        ['impact', 'Database passwords and API keys for other services are exposed.', { cia: 'CI', bad: 's' }],
        ['detect', 'Runtime monitoring sees a shell in the pod and host file access.', { log: 'RUNTIME shell spawned in comments-7f9; host path /etc read' }],
      ],
      defense: [
        ['control', 'Admission control enforces restricted pods, and the service account has no secret access.', { good: 'r' }],
        ['flow', 'The app flaw still gives code execution, but host and API access are denied.', { m: ['p>h:!access host filesystem #x', 'p>k:!list secrets #x'], good: 'h k' }],
        ['outcome', 'The incident is contained to one pod, which is replaced.', { good: 's', cia: 'CI', log: 'RBAC forbidden: list secrets for sa comments' }],
      ],
    },
  }),

  defineLesson({
    slug: 'ot-ics-risks',
    title: 'Operational Technology and ICS Risks',
    cat: 'modern',
    level: 'Advanced',
    aka: ['OT security', 'industrial control systems', 'SCADA', 'PLC'],
    prereq: 'Understand segmentation, availability, and remote access.',
    needs: ['cia-triad', 'lateral-movement'],
    def: `Operational technology (OT) controls physical processes: water treatment, power, manufacturing, and building systems. Industrial control systems (ICS) include programmable logic controllers (PLCs) and supervisory systems (SCADA) that read sensors and drive equipment.

In OT, safety and availability usually come first. Many devices are long-lived, hard to patch, and use protocols designed without authentication. NIST SP 800-82 and CISA provide guidance, and MITRE maintains a separate ATT&CK matrix for ICS.`,
    scenario:
      'Fernhollow Water’s treatment plant lets a contractor connect to the control network through remote access software with a shared password. The office and control networks are only loosely separated.',
    conditions: [
      'A path exists from IT networks or the internet into the control network.',
      'Remote access uses weak or shared credentials without MFA.',
      'Control protocols accept commands from any device that can reach them.',
      'Independent safety systems and manual controls limit physical consequences.',
    ],
    relations: [
      ['lateral-movement', 'Attackers often move from IT into OT.'],
      ['network-dos', 'Availability matters most, and simple disruption can have physical effects.'],
      ['password-guessing', 'Weak remote access credentials are a common entry point.'],
    ],
    observe: [
      'Remote access sessions outside scheduled maintenance.',
      'Setpoint or logic changes on controllers without a work order.',
      'Traffic crossing from the office network into the control network.',
    ],
    prevent: [
      'Segment OT from IT with tightly controlled, monitored connections.',
      'Require MFA and unique accounts for remote access, enabled only when needed.',
      'Keep independent safety systems and manual overrides.',
      'Inventory OT assets and monitor control traffic for unexpected commands.',
    ],
    myth: [
      'Industrial systems are safe because they are air-gapped.',
      'Many have remote access, vendor connections, or shared networks. Verify the real paths in.',
    ],
    quiz: [
      [
        'What usually comes first in OT security?',
        ['Confidentiality', 'Safety and availability', 'Marketing'],
        1,
        'A disrupted physical process can endanger people.',
      ],
      [
        'Which control limits the damage of a compromised remote access session?',
        ['Independent safety systems and segmentation', 'A new logo', 'A faster internet link'],
        0,
        'Layered physical and network protections limit consequences.',
      ],
    ],
    src: ['nist-800-82', 'cisa-ics', 'att-ics', 'cs-segment'],
    viz: {
      zones: '~Internet: a | Office network: o | Control network: h p',
      nodes: 'a=Remote intruder:attacker; o=Remote access server:service; h=Supervisory system (SCADA):server; p=Dosing controller (PLC):plant; s=Segmentation, MFA, and safety interlock:control?',
      assume: 'No control protocol commands are shown. Physical effects are summarised.',
      attack: [
        ['setup', 'Operators monitor dosing through the supervisory system.', { m: ['h>p:read sensors'], hot: 'h p' }],
        ['precondition', 'Contractor remote access uses a shared password and reaches the control network.', { bad: 'o' }],
        ['action', 'An intruder signs in to remote access with the reused password.', { m: ['a>o:!shared password sign-in'], hot: 'a' }],
        ['flow', 'From there, the intruder reaches the supervisory system.', { m: ['o>h:!remote session'], bad: 'h' }],
        ['failure', 'The intruder changes the dosing setpoint, and the controller accepts it.', { m: ['h>p:!new setpoint'], bad: 'p', cia: 'I' }],
        ['impact', 'Without other safeguards, treatment could become unsafe.', { cia: 'IA', bad: 'p' }],
        ['detect', 'The historian logs a setpoint change with no work order.', { log: 'HISTORIAN dosing setpoint changed via remote session, no WO' }],
      ],
      defense: [
        ['control', 'Remote access needs MFA and approval. An independent interlock caps dosing.', { good: 's' }],
        ['flow', 'The shared password no longer works, and the interlock would reject unsafe values.', { m: ['a>o:!shared password sign-in #x'], good: 'o p' }],
        ['outcome', 'Treatment continues safely, and the attempt is investigated.', { good: 'h', cia: 'IA', log: 'RA gateway MFA required, sign-in denied' }],
      ],
    },
  }),
]
