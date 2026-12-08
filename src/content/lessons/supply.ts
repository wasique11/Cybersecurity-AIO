import { defineLesson } from '../schema'

export const supply = [
  defineLesson({
    slug: 'compromised-dependencies',
    title: 'Compromised Dependencies',
    cat: 'supply',
    level: 'Intermediate',
    aka: ['malicious package', 'hijacked maintainer account', 'typosquatting'],
    prereq: 'Know what a package manager and a dependency are.',
    needs: ['vulnerable-components'],
    def: `A compromised dependency is a third-party package that has been made malicious on purpose. Attackers may take over a maintainer’s account, publish a lookalike package with a similar name (typosquatting), or slip code into a project they help maintain.

This is different from a vulnerable component, which has an accidental flaw. Here the package itself is the attack. ATT&CK lists it under Supply Chain Compromise (T1195.001).`,
    scenario:
      'The Kinloch Transit app depends on a small date-formatting package. The maintainer’s account is taken over, and a new patch version adds code that runs during installation and reads environment variables.',
    conditions: [
      'Builds automatically accept new versions within a broad range.',
      'Packages can run code during installation.',
      'Build environments contain secrets that install-time code can read.',
      'Lockfiles, version pinning, and delayed adoption of brand-new versions reduce exposure.',
    ],
    relations: [
      ['vulnerable-components', 'An accidental flaw, compared with deliberate malice here.'],
      ['dependency-confusion', 'Another way a build can pull the wrong package.'],
      ['cicd-compromise', 'Install-time code often targets pipeline secrets.'],
      ['sbom', 'Knowing which packages you use speeds up response.'],
    ],
    observe: [
      'A dependency update that adds install scripts or network calls.',
      'Build jobs making outbound connections to unknown hosts.',
      'Security advisories about a package you use.',
    ],
    prevent: [
      'Commit lockfiles and review dependency changes like code.',
      'Disable install scripts where possible and run builds without secrets they do not need.',
      'Use tools that flag new maintainers, new install scripts, or brand-new versions.',
      'Keep an SBOM so you can find affected projects quickly.',
    ],
    myth: [
      'Popular packages are always safe.',
      'Popular packages are attractive targets. Any maintainer account or release process can be compromised.',
    ],
    quiz: [
      [
        'How does a compromised dependency differ from a vulnerable one?',
        ['There is no difference', 'It was made malicious on purpose', 'It is always older'],
        1,
        'Compromise is deliberate. Vulnerability is accidental.',
      ],
      [
        'What limits the damage of install-time code in a build?',
        ['Running the build with no unnecessary secrets', 'Using a faster build server', 'Larger log files'],
        0,
        'If secrets are not present, they cannot be stolen.',
      ],
    ],
    src: ['att-t1195-001', 'cs-supply', 'cs-npm', 'slsa'],
    viz: {
      zones: '~Package registry: a r | Build system: b | Production: p',
      nodes: 'a=Account takeover:attacker; r=Date package v3.1.4:package; b=CI build:pipeline; p=Transit app:server; l=Lockfile and review:control?',
      assume: 'Package behaviour is described, not implemented. Names are fictional.',
      attack: [
        ['setup', 'The build installs dependencies from a public registry on every run.', { m: ['r>b:install'], hot: 'b' }],
        ['precondition', 'The build accepts any new patch version and has cloud secrets loaded.', { bad: 'b' }],
        ['action', 'An attacker takes over the maintainer account and publishes a malicious patch.', { m: ['a>r:!publish v3.1.5'], hot: 'a' }],
        ['flow', 'The next build installs v3.1.5, and its install script runs.', { m: ['r>b:!v3.1.5 with install script'], bad: 'r' }],
        ['failure', 'The script reads the build’s environment variables and sends them out.', { m: ['b>a:!build secrets'], cia: 'C', bad: 'b' }],
        ['impact', 'The malicious code also ships inside the transit app.', { m: ['b>p:!tainted release'], cia: 'CI', bad: 'p' }],
        ['detect', 'Build monitoring sees an outbound connection during dependency install.', { log: 'CI egress during npm install to 203.0.113.77, not allowed' }],
      ],
      defense: [
        ['control', 'A lockfile pins versions, and updates go through review with install scripts disabled.', { good: 'l' }],
        ['flow', 'The build uses the pinned v3.1.4. The new version waits for review.', { m: ['r>b:!v3.1.5 with install script #x', 'r>b:v3.1.4 from lockfile #ok'], good: 'b' }],
        ['outcome', 'An advisory arrives before review, and the update is rejected.', { good: 'p', cia: 'CI', log: 'REVIEW dependency bump rejected: new install script' }],
      ],
    },
  }),

  defineLesson({
    slug: 'dependency-confusion',
    title: 'Dependency Confusion',
    cat: 'supply',
    level: 'Intermediate',
    aka: ['namespace confusion', 'substitution attack'],
    prereq: 'Understand compromised dependencies and private package registries.',
    needs: ['compromised-dependencies'],
    def: `Many organisations publish internal packages to a private registry. Dependency confusion happens when a build tool also checks a public registry and picks a public package with the same name, usually because it has a higher version number.

This lesson stays conceptual. The fix is mostly configuration: make sure internal names can only come from the internal source.`,
    scenario:
      'Wrenfield Bank’s builds use an internal package called "wren-auth-utils" from a private registry. The build tool is also configured with the public registry as a fallback.',
    conditions: [
      'The build tool can resolve the same package name from public and private sources.',
      'The internal package name is unclaimed on the public registry.',
      'Resolution prefers the higher version or the first source that answers.',
      'Scoped namespaces and registry mapping remove the ambiguity.',
    ],
    relations: [
      ['compromised-dependencies', 'Both put malicious code into a build, by different routes.'],
      ['sbom', 'An SBOM reveals which source each package came from.'],
      ['security-misconfiguration', 'At heart this is a package manager configuration issue.'],
    ],
    observe: [
      'An internal package name resolved from a public source.',
      'Unexpected version jumps for internal packages.',
      'Build hosts contacting the public registry for internal names.',
    ],
    prevent: [
      'Use scoped package names tied to the internal registry.',
      'Configure registries so each scope resolves from exactly one source.',
      'Reserve internal names or scopes on public registries.',
      'Commit lockfiles that record the source and integrity hash.',
    ],
    myth: [
      'Private packages cannot be affected by public registries.',
      'If the build tool checks both, a public package with the same name can win.',
    ],
    quiz: [
      [
        'What makes dependency confusion possible?',
        ['A package name that can resolve from both public and private sources', 'A slow network', 'Too many unit tests'],
        0,
        'Ambiguous resolution is the root cause.',
      ],
      [
        'Which fix removes the ambiguity?',
        ['Scopes mapped to the internal registry', 'Deleting the lockfile', 'Using longer package names'],
        0,
        'Each scope then has one authoritative source.',
      ],
    ],
    src: ['npm-scopes', 'cs-npm', 'att-t1195-001', 'slsa'],
    viz: {
      zones: '~Public registry: a | Build: b | Private registry: r',
      nodes: 'a=Public lookalike package:attacker; b=Bank build tool:pipeline; r=Internal registry:package; s=Scoped names and registry mapping:control?',
      assume: 'Version numbers and names are fictional. No publishing steps are shown.',
      attack: [
        ['setup', 'The build asks for "wren-auth-utils" and normally gets it from the internal registry.', { m: ['b>r:resolve wren-auth-utils', 'r>b:v1.4.0'], hot: 'b' }],
        ['precondition', 'The build tool also checks the public registry and prefers higher versions.', { bad: 'b' }],
        ['action', 'Someone publishes a public package with the same name and version 99.0.0.', { m: ['a>b:!v99.0.0 available'], hot: 'a' }],
        ['flow', 'The resolver compares versions and chooses the public one.', { bad: 'b' }],
        ['failure', 'Code from an unknown author runs inside the bank’s build.', { m: ['a>b:!install public package'], cia: 'CI', bad: 'b' }],
        ['impact', 'Build secrets and source could be exposed.', { cia: 'C', bad: 'r' }],
        ['detect', 'The lockfile diff shows the internal package coming from the public registry.', { log: 'LOCKFILE wren-auth-utils resolved from public registry 99.0.0' }],
      ],
      defense: [
        ['control', 'Internal packages use a scope that maps only to the private registry.', { good: 's' }],
        ['flow', 'The public lookalike is never considered.', { m: ['a>b:!v99.0.0 available #x', 'r>b:@wren/auth-utils v1.4.0 #ok'], good: 'b' }],
        ['outcome', 'Builds resolve internal names from one trusted source only.', { good: 'r', cia: 'CI', log: 'RESOLVER @wren scope -> internal registry only' }],
      ],
    },
  }),

  defineLesson({
    slug: 'malicious-updates',
    title: 'Malicious Updates',
    cat: 'supply',
    level: 'Intermediate',
    aka: ['update hijacking', 'compromised update server', 'trojanised update'],
    prereq: 'Understand digital signatures and trojans.',
    needs: ['identity-crypto-basics', 'trojans'],
    def: `A malicious update is malware delivered through a software vendor’s legitimate update channel. Because customers trust and often automate updates, one compromise can reach many organisations at once.

It can happen if an attacker controls the vendor’s build system, signing keys, or update server. Signed updates help only if the signing process itself is protected. ATT&CK covers this as Compromise Software Supply Chain (T1195.002).`,
    scenario:
      'Larkfield Software sells IT monitoring tools. An attacker inside its network alters the build so that the next signed update includes a hidden backdoor. Thousands of customers install it automatically.',
    conditions: [
      'The attacker controls part of the vendor’s build, signing, or distribution process.',
      'Customers install updates automatically with high privileges.',
      'Updates are trusted solely because they are signed or come from the right server.',
      'Customers have little visibility into what changed in each update.',
    ],
    relations: [
      ['trojans', 'A malicious update is a trojan delivered through a trusted channel.'],
      ['cicd-compromise', 'Vendor build compromise is the usual root cause.'],
      ['service-trust-abuse', 'The vendor’s privileged access to customers is abused.'],
    ],
    observe: [
      'Software behaving differently after an update, such as new network destinations.',
      'Vendor advisories or reproducible-build mismatches.',
      'Monitoring tools with high privileges making unusual outbound calls.',
    ],
    prevent: [
      'Vendors: protect build systems and signing keys, and produce provenance (for example SLSA).',
      'Customers: limit the privileges and network access of vendor software.',
      'Stage updates for critical tools before broad rollout.',
      'Monitor vendor software like any other code.',
    ],
    myth: [
      'A digitally signed update is guaranteed to be safe.',
      'A signature proves who signed it. If the vendor’s build was compromised before signing, malware is signed too.',
    ],
    quiz: [
      [
        'Why are malicious updates so damaging?',
        ['They are very large', 'One compromise reaches every customer who trusts the update', 'They only affect old software'],
        1,
        'Trust in the update channel multiplies the reach.',
      ],
      [
        'What can a customer do to limit damage?',
        ['Give vendor tools minimal privileges and network access', 'Turn off all logging', 'Use a shorter password'],
        0,
        'Least privilege limits what a malicious update can do.',
      ],
    ],
    src: ['att-t1195-002', 'slsa', 'nist-800-218', 'cs-supply'],
    viz: {
      zones: '~Intruder: a | Vendor: b s | Customers: c',
      nodes: 'a=Intruder in vendor network:attacker; b=Vendor build server:pipeline; s=Signing service:key; c=Customer monitoring servers:server; v=Provenance checks and staged rollout:control?',
      assume: 'The backdoor is described only as a labelled token.',
      attack: [
        ['setup', 'The vendor builds, signs, and publishes updates that customers install automatically.', { m: ['b>s:build output', 's>c:signed update'], hot: 'b s' }],
        ['precondition', 'The build server is reachable from the vendor’s office network and not monitored.', { bad: 'b' }],
        ['action', 'An intruder modifies the build so it inserts hidden code.', { m: ['a>b:!alter build step'], hot: 'a' }],
        ['flow', 'The tampered output is signed with the genuine key.', { m: ['b>s:!tainted build'], bad: 's' }],
        ['failure', 'Customers verify the signature and install the update.', { m: ['s>c:!signed backdoored update'], cia: 'I', bad: 'c' }],
        ['impact', 'The backdoor runs with high privileges in thousands of networks.', { m: ['c>a:!check-in'], cia: 'CIA', bad: 'c' }],
        ['detect', 'A customer notices the monitoring tool contacting a new domain.', { log: 'PROXY monitor-agent new destination after update 9.4.2' }],
      ],
      defense: [
        ['control', 'Builds are isolated, produce verifiable provenance, and customers stage updates.', { good: 'v' }],
        ['flow', 'Provenance shows the build used an unapproved step, so release is blocked.', { m: ['b>s:!tainted build #x'], good: 's' }],
        ['outcome', 'Customers stay on the previous version while the vendor investigates.', { good: 'c', cia: 'I', log: 'RELEASE provenance mismatch, signing denied' }],
      ],
    },
  }),

  defineLesson({
    slug: 'sbom',
    title: 'Software Bills of Materials',
    cat: 'supply',
    level: 'Core',
    aka: ['SBOM', 'software inventory', 'CycloneDX', 'SPDX'],
    prereq: 'Know what dependencies and vulnerable components are.',
    needs: ['vulnerable-components'],
    def: `A software bill of materials (SBOM) is a machine-readable list of the components inside a piece of software, including versions and where they came from. CycloneDX and SPDX are the two widely used formats.

An SBOM is a defensive tool, not an attack. This lesson shows the attack it helps with: a newly announced vulnerability, and how fast an organisation can answer "are we affected?"`,
    scenario:
      'A critical flaw is announced in a popular logging library. Two hospitals, Ellery and Thornfield, both use dozens of vendor applications. Only Thornfield receives SBOMs from its vendors.',
    conditions: [
      'A vulnerability is published in a widely used component.',
      'Organisations do not know which of their applications include it.',
      'Attackers begin scanning for vulnerable systems quickly after publication.',
      'An SBOM helps only if it is accurate, current, and actually checked.',
    ],
    relations: [
      ['vulnerable-components', 'SBOMs answer which components you run.'],
      ['compromised-dependencies', 'SBOMs speed response when a package is found malicious.'],
      ['dependency-confusion', 'Source information shows where each package came from.'],
    ],
    observe: [
      'SBOM matching tools reporting affected applications.',
      'Exploit attempts against systems not yet identified as affected.',
      'Vendors unable to say whether their product includes a component.',
    ],
    prevent: [
      'Generate SBOMs during builds and store them with each release.',
      'Request SBOMs from vendors as part of procurement.',
      'Continuously match SBOMs against vulnerability data, including known-exploited lists.',
      'Pair SBOMs with exploitability information so teams prioritise real risk.',
    ],
    myth: [
      'Having an SBOM makes software secure.',
      'An SBOM is an inventory. It speeds up decisions, but someone still has to patch or mitigate.',
    ],
    quiz: [
      [
        'What question does an SBOM help answer quickly?',
        ['Who wrote this lesson?', 'Do we run the affected component, and where?', 'How fast is the network?'],
        1,
        'Inventory makes impact analysis fast.',
      ],
      [
        'Name a widely used SBOM format.',
        ['CycloneDX', 'JPEG', 'CSV only'],
        0,
        'CycloneDX and SPDX are the common standards.',
      ],
    ],
    src: ['cisa-sbom', 'cyclonedx', 'spdx', 'cisa-kev'],
    viz: {
      zones: '~Internet scanners: a | Hospital IT: t | Vendor apps: v1 v2',
      nodes: 'a=Mass exploit scanning:attacker; t=Security team:user; v1=Scheduling app:server; v2=Imaging app:server; s=SBOM inventory and matching:control?',
      assume: 'The vulnerability is generic. Timelines are illustrative.',
      attack: [
        ['setup', 'The hospital runs many vendor apps with unknown internal components.', { hot: 'v1 v2' }],
        ['precondition', 'There is no inventory of which apps include which libraries.', { bad: 't' }],
        ['action', 'A flaw in a logging library is announced, and scanning starts.', { m: ['a>v1:!probe', 'a>v2:!probe'], hot: 'a' }],
        ['flow', 'The team emails each vendor and waits for answers.', { m: ['t>v1:are you affected?', 't>v2:are you affected?'] }],
        ['failure', 'The imaging app is affected but unpatched for days.', { bad: 'v2', cia: 'CIA' }],
        ['impact', 'Attackers compromise the imaging app before the team knows to act.', { m: ['a>v2:!exploit'], cia: 'CIA', bad: 'v2' }],
        ['detect', 'Exploit attempts appear in logs before any vendor responds.', { log: 'WAF probes matching new advisory against IMG-01, vendor status unknown' }],
      ],
      defense: [
        ['control', 'Vendor SBOMs are stored and matched automatically against new advisories.', { good: 's' }],
        ['flow', 'Within an hour, the team knows the imaging app is affected and isolates it.', { m: ['s>t:imaging app affected #ok'], good: 't' }],
        ['outcome', 'Probes fail against the isolated app while the vendor patches.', { m: ['a>v2:!probe #x'], good: 'v1 v2', cia: 'CIA', log: 'SBOM match: imaging-app 7.2 includes affected library' }],
      ],
    },
  }),

  defineLesson({
    slug: 'cicd-compromise',
    title: 'CI/CD Pipeline Compromise',
    cat: 'supply',
    level: 'Advanced',
    aka: ['pipeline attack', 'poisoned pipeline execution', 'build system compromise'],
    prereq: 'Know what continuous integration and deployment pipelines do.',
    needs: ['leaked-secrets', 'compromised-dependencies'],
    def: `CI/CD pipelines build, test, and deploy code automatically. They hold powerful secrets: cloud deployment keys, signing keys, and registry tokens. A pipeline compromise happens when an attacker can change what the pipeline runs or steal what it holds.

Common paths include pull requests that run with secrets, overly permissive pipeline tokens, unpinned third-party actions, and self-hosted runners shared between projects.`,
    scenario:
      'The Otterburn Library open source project runs its test pipeline on every pull request, including ones from outside contributors. That pipeline has access to the deployment key.',
    conditions: [
      'Untrusted code, such as a pull request from a fork, runs in a job with secrets.',
      'Pipeline tokens have more permissions than the job needs.',
      'Third-party pipeline steps are referenced by mutable tags rather than fixed versions.',
      'Platform defaults often protect fork pull requests, so exposure usually comes from a custom setting.',
    ],
    relations: [
      ['leaked-secrets', 'Pipelines are a rich source of secrets.'],
      ['malicious-updates', 'A compromised pipeline can ship malicious releases.'],
      ['compromised-dependencies', 'Malicious packages run inside pipelines.'],
    ],
    observe: [
      'Pipeline runs triggered by unknown contributors that access secrets.',
      'Unexpected changes to pipeline configuration files.',
      'Deployment keys used outside normal release windows.',
    ],
    prevent: [
      'Do not expose secrets to jobs that run untrusted code.',
      'Give pipeline tokens minimal permissions and use short-lived credentials (for example OIDC federation).',
      'Pin third-party steps to a full commit or digest.',
      'Require review for changes to pipeline configuration and protect release branches.',
    ],
    myth: [
      'The pipeline is internal tooling, so it does not need the same care as production.',
      'Pipelines often hold the keys to production. Compromising the pipeline can be the same as compromising production.',
    ],
    quiz: [
      [
        'What is the main risk of running fork pull requests with secrets?',
        ['Slower builds', 'Untrusted code can read the secrets', 'Fewer contributors'],
        1,
        'Anyone can open a pull request with code that reads environment secrets.',
      ],
      [
        'Why pin third-party pipeline steps to a commit hash?',
        ['To save disk space', 'So a changed tag cannot silently swap in different code', 'To speed up the build'],
        1,
        'Tags can be moved. A hash refers to fixed content.',
      ],
    ],
    src: ['cs-cicd', 'github-oidc', 'slsa', 'att-t1195-002'],
    viz: {
      zones: '~Outside contributor: a | Pipeline: p k | Production: d',
      nodes: 'a=Outside pull request:attacker; p=Test pipeline:pipeline; k=Deployment key:key; d=Library website:server; i=Isolated untrusted jobs and OIDC:control?',
      assume: 'Pipeline syntax is not shown. The behaviour is described.',
      attack: [
        ['setup', 'Every pull request triggers the test pipeline.', { m: ['a>p:open pull request'], hot: 'p' }],
        ['precondition', 'The pipeline was configured to give pull request jobs the deployment key.', { m: ['k>p:secret available'], bad: 'p' }],
        ['action', 'An outside contributor submits a change that alters the test step.', { m: ['a>p:!modified test step'], hot: 'a' }],
        ['flow', 'The modified step runs with the secret in its environment.', { bad: 'k' }],
        ['failure', 'The step sends the deployment key to the contributor.', { m: ['p>a:!deployment key'], cia: 'C', bad: 'p' }],
        ['impact', 'The attacker deploys a defaced site with the stolen key.', { m: ['a>d:!deploy'], cia: 'IA', bad: 'd' }],
        ['detect', 'Deployment logs show a release with no matching pipeline run.', { log: 'DEPLOY release by key deploy-prod, no CI run id' }],
      ],
      defense: [
        ['control', 'Untrusted jobs run without secrets. Deploys use short-lived OIDC tokens from protected branches.', { good: 'i' }],
        ['flow', 'The modified step runs, but there is no key to read.', { m: ['k>p:secret available #x'], good: 'k' }],
        ['outcome', 'Only reviewed changes on the main branch can deploy.', { good: 'd', cia: 'CIA', log: 'CI secrets withheld for fork pull request' }],
      ],
    },
  }),
]
