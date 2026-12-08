import { defineLesson } from '../schema'

const G8 = 'Configuration, components, and data'
const G9 = 'Logic, redirects, framing, and availability'

export const webConfig = [
  defineLesson({
    slug: 'security-misconfiguration',
    title: 'Security Misconfiguration',
    cat: 'web',
    group: G8,
    level: 'Core',
    aka: ['default configuration', 'debug mode in production', 'verbose errors'],
    prereq: 'Know servers, errors, and HTTP headers.',
    needs: ['server-side-basics'],
    def: `Security misconfiguration means a system is set up in an unsafe way, even though its code may be fine. Examples include default accounts, debug modes left on, directory listings, verbose error pages, unnecessary services, and missing security headers.

OWASP ranks it second in the Top 10 2025. It is common because systems have many settings and defaults favour convenience.`,
    scenario:
      'Larkspur Library deploys a new catalogue server with the framework’s debug mode still enabled. Any error shows a detailed page with stack traces, environment variables, and a database connection string.',
    conditions: [
      'Defaults intended for development reach production.',
      'There is no hardened baseline or automated configuration check.',
      'Environments drift because changes are made by hand.',
    ],
    relations: [
      ['remote-file-inclusion', 'Often depends on an insecure runtime setting.'],
      ['cloud-misconfiguration', 'The same failure in cloud infrastructure.'],
      ['blind-sql-injection', 'Hiding errors is good hygiene but does not fix injection.'],
    ],
    observe: [
      'Stack traces or framework debug pages in responses.',
      'Default admin pages or accounts reachable.',
      'Configuration scanners reporting drift from the baseline.',
    ],
    prevent: [
      'Use a hardened, repeatable configuration baseline for each environment.',
      'Automate deployment so production settings are reviewed and consistent.',
      'Disable debug features, sample apps, and unused services.',
      'Scan configuration continuously and fix drift.',
    ],
    myth: [
      'Misconfiguration is a minor issue compared with code flaws.',
      'A single setting, such as debug mode or a default password, can expose secrets or hand over control.',
    ],
    quiz: [
      [
        'Which is a security misconfiguration?',
        ['Parameterized queries', 'Debug mode enabled in production', 'Using TLS 1.3'],
        1,
        'Debug modes can leak secrets and enable dangerous features.',
      ],
      [
        'What best prevents configuration drift?',
        ['Manual changes on each server', 'Automated, reviewed configuration as code', 'Turning off logs'],
        1,
        'Automation keeps environments consistent and reviewable.',
      ],
    ],
    src: ['top10-a02', 'wstg-config', 'cwe-16', 'cs-errors'],
    viz: {
      zones: '~Visitor: a | Catalogue server: s | Database: d',
      nodes: 'a=Curious visitor:attacker; s=Framework in debug mode:server; d=Catalogue database:db; b=Hardened baseline:control?',
      assume: 'The leaked secret is represented generically.',
      attack: [
        ['setup', 'The catalogue server runs a popular web framework and connects to a database.', { hot: 's' }],
        ['precondition', 'Debug mode is on in production. Errors show internal details.', { hot: 's', bad: 's' }],
        ['action', 'A visitor requests a malformed URL to cause an error.', { m: ['a>s:!malformed request'], hot: 'a' }],
        ['flow', 'The framework renders a debug page with environment variables.', { m: ['s>a:!stack trace + environment'] }],
        ['failure', 'The page includes the database connection string with its password.', { cia: 'C', bad: 's' }],
        ['impact', 'If the database is reachable, those credentials open it.', { m: ['a>d:!connect with leaked credentials'], bad: 'd', cia: 'CI' }],
        ['detect', 'Monitoring finds 500 responses containing debug markers.', { log: 'WAF response contains "Traceback" and env keys, status 500' }],
      ],
      defense: [
        ['control', 'Deployment applies a hardened baseline: debug off, generic errors, secrets from a vault.', { good: 'b' }],
        ['flow', 'The same malformed request gets a plain error page.', { m: ['a>s:!malformed request', 'b>a:generic 500 page #ok'], good: 's' }],
        ['outcome', 'Details are logged privately. Nothing sensitive reaches the visitor.', { good: 'd', cia: 'CI', log: 'APP error id=7f2 logged server-side only' }],
      ],
    },
  }),

  defineLesson({
    slug: 'vulnerable-components',
    title: 'Vulnerable and Outdated Components',
    cat: 'web',
    group: G8,
    level: 'Core',
    aka: ['known vulnerabilities', 'outdated libraries', 'unpatched software', 'CVE'],
    prereq: 'Know risk vocabulary and what a dependency is.',
    needs: ['risk-vocabulary'],
    def: `Applications are built from frameworks, libraries, servers, and operating systems. When one of those components has a publicly known vulnerability, often listed with a CVE identifier, any system running the affected version may be exposed.

Attackers scan widely for known vulnerable versions soon after details are published. OWASP’s 2025 Top 10 groups this risk under Software Supply Chain Failures.`,
    scenario:
      'Corvid Couriers’ tracking site uses a web framework version with a published remote code execution flaw. A patch has been available for months, but no one owns dependency updates.',
    conditions: [
      'A component version with a known vulnerability is in use.',
      'The vulnerable code path is reachable in your configuration.',
      'There is no inventory, so teams do not know they are affected.',
      'Exploits for widely used components are often published quickly.',
    ],
    relations: [
      ['remote-code-execution', 'Many critical component flaws lead to RCE.'],
      ['sbom', 'An SBOM tells you which components you run.'],
      ['compromised-dependencies', 'A different problem: components that were made malicious on purpose.'],
    ],
    observe: [
      'Dependency scanners flagging versions with known CVEs.',
      'Exploit attempts matching a newly published vulnerability.',
      'Entries in CISA’s Known Exploited Vulnerabilities catalog matching your inventory.',
    ],
    prevent: [
      'Keep an inventory of components and versions.',
      'Automate dependency updates and scanning in CI.',
      'Prioritise patches for internet-facing systems and known-exploited vulnerabilities.',
      'Remove unused components and features.',
    ],
    myth: [
      'If our own code is secure, outdated libraries do not matter.',
      'Library code runs with your application’s privileges. Its flaws are your flaws.',
    ],
    quiz: [
      [
        'What helps most in deciding which patch to apply first?',
        ['Alphabetical order', 'Whether the vulnerability is known to be exploited and the system is exposed', 'The library’s popularity'],
        1,
        'Exposure and active exploitation drive real risk.',
      ],
      [
        'What is a CVE?',
        ['A patch', 'A public identifier for a specific known vulnerability', 'An encryption standard'],
        1,
        'CVE IDs let everyone refer to the same flaw.',
      ],
    ],
    src: ['top10-a03', 'cs-deps', 'cisa-kev', 'cve', 'cwe-1104'],
    viz: {
      zones: '~Internet scanners: a | Corvid tracking site: t f | Internal: d',
      nodes: 'a=Mass scanner:attacker; t=Tracking app:server; f=Framework v2.3 (known CVE):package; d=Shipments database:db; u=Automated patching and inventory:control?',
      assume: 'The CVE is generic. Real exploitability depends on the specific flaw.',
      attack: [
        ['setup', 'The tracking app runs on a third-party web framework.', { hot: 't f' }],
        ['precondition', 'The framework version has a published, patched flaw. Corvid has not updated.', { hot: 'f', bad: 'f' }],
        ['action', 'Automated scanners probe the internet for the vulnerable version.', { m: ['a>t:!probe for known flaw'], hot: 'a' }],
        ['flow', 'The vulnerable code path is reachable and triggered.', { m: ['t>f:!vulnerable handler'] }],
        ['impact', 'The attacker runs code on the app server and reaches shipment data.', { m: ['f>d:!read shipments'], bad: 't d', cia: 'CIA' }],
        ['detect', 'The IDS matches a signature for the published exploit.', { log: 'IDS sig CVE-XXXX-YYYY exploit attempt -> tracking-web' }],
      ],
      defense: [
        ['control', 'An inventory and automated update pipeline patch the framework within days of release.', { good: 'u' }],
        ['flow', 'The scanner probes the patched version and gets nothing.', { m: ['a>u:!probe for known flaw #x'], good: 'f' }],
        ['outcome', 'The exploit fails. The inventory shows no other affected services.', { good: 't d', cia: 'CIA' }],
      ],
    },
  }),

  defineLesson({
    slug: 'sensitive-data-exposure',
    title: 'Sensitive Data Exposure',
    cat: 'web',
    group: G8,
    level: 'Core',
    aka: ['information disclosure', 'data leak', 'PII exposure'],
    prereq: 'Know confidentiality and encryption basics.',
    needs: ['cia-triad', 'identity-crypto-basics'],
    def: `Sensitive data exposure is the outcome of personal, financial, health, or secret data reaching people who should not see it. It is an impact, and many causes lead there: weak or missing encryption, overly detailed API responses, misconfigured storage, logs that capture secrets, and access control failures.

Naming the cause matters, because each needs a different fix.`,
    scenario:
      'Juniper Health’s appointment API returns full patient records, including insurance numbers, while the app only displays the name and time. Anyone inspecting the traffic sees everything.',
    conditions: [
      'Data is collected or returned beyond what the feature needs.',
      'Data is stored or sent without adequate encryption.',
      'Secrets or personal data are written to logs, error pages, or analytics.',
      'Access control or configuration failures make stored data reachable.',
    ],
    relations: [
      ['weak-cryptography', 'Weak or missing crypto is one cause of exposure.'],
      ['broken-access-control', 'Missing authorization is another common cause.'],
      ['exposed-storage', 'Public cloud storage is another cause.'],
    ],
    observe: [
      'API responses larger than the user interface needs.',
      'Personal data patterns in logs.',
      'Data loss prevention alerts.',
    ],
    prevent: [
      'Classify data and minimise what you collect, store, and return.',
      'Encrypt sensitive data in transit and at rest with managed keys.',
      'Shape API responses explicitly instead of returning whole records.',
      'Scrub secrets and personal data from logs.',
    ],
    myth: [
      'If the screen does not show it, the user cannot see it.',
      'Anything in the response is visible to the user and any tool they run.',
    ],
    quiz: [
      [
        'Is sensitive data exposure a single type of bug?',
        ['Yes', 'No, it is an outcome with many possible causes', 'Only if encryption is missing'],
        1,
        'Weak crypto, over-sharing APIs, and misconfiguration can all lead to it.',
      ],
      [
        'Which practice reduces exposure most broadly?',
        ['Data minimisation', 'Bigger servers', 'Longer URLs'],
        0,
        'Data you do not collect or return cannot leak.',
      ],
    ],
    src: ['top10-a04', 'cwe-200', 'cs-crypto', 'cs-logging', 'cs-rest'],
    viz: {
      zones: '~Patient device: p | Juniper API: a | Records: r',
      nodes: 'p=Patient app and tools:user; a=Appointments API:api; r=Patient records:db; s=Response shaping and minimisation:control?',
      assume: 'The user inspecting traffic is the logged-in patient or anyone with their device.',
      attack: [
        ['setup', 'The app shows a patient their next appointment.', { hot: 'p a' }],
        ['precondition', 'The API returns the whole record for each appointment, including other people listed on it.', { hot: 'a', bad: 'a' }],
        ['action', 'The user opens browser developer tools and reads the raw response.', { m: ['p>a:!GET /appointments (inspect)'], hot: 'p' }],
        ['flow', 'The API returns full records, not just name and time.', { m: ['r>a:full records', 'a>p:!insurance numbers, notes'] }],
        ['failure', 'Personal data is visible to anyone who looks.', { bad: 'r', cia: 'C' }],
        ['detect', 'A privacy review finds responses 40 times larger than displayed data.', { log: 'REVIEW /appointments avg 18KB; UI uses 3 fields' }],
      ],
      defense: [
        ['control', 'The API returns a defined view with only the fields the screen uses.', { good: 's' }],
        ['flow', 'Inspecting traffic now shows only name, time, and clinic.', { m: ['s>p:name, time, clinic #ok'], good: 'a' }],
        ['outcome', 'Even a curious user, or someone with their device, learns nothing extra.', { good: 'r', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'weak-cryptography',
    title: 'Weak Cryptography',
    cat: 'web',
    group: G8,
    level: 'Intermediate',
    aka: ['cryptographic failures', 'broken crypto', 'weak hashing', 'insecure TLS'],
    prereq: 'Know encryption and hashing basics.',
    needs: ['identity-crypto-basics'],
    def: `Weak cryptography means using algorithms, modes, keys, or protocols that no longer give the protection people assume. Examples include fast unsalted hashes for passwords, obsolete ciphers, hard-coded keys, predictable random numbers, and outdated TLS versions.

The data may look protected while being easy to recover. OWASP’s 2025 list calls this category Cryptographic Failures.`,
    scenario:
      'Quillfeather Books stored customer passwords as fast, unsalted hashes. When a backup file was exposed, most passwords were recovered quickly by comparing against precomputed tables.',
    conditions: [
      'An algorithm or mode that is broken or unsuitable for the job is used.',
      'Keys are hard-coded, reused, or too short.',
      'Randomness comes from a non-cryptographic generator.',
      'Protocol versions with known weaknesses are still accepted.',
    ],
    relations: [
      ['sensitive-data-exposure', 'Weak crypto is one route to exposure.'],
      ['identity-crypto-basics', 'Introduces the correct uses of hashing and encryption.'],
      ['mitm', 'Weak TLS makes interception easier.'],
    ],
    observe: [
      'Code or configuration naming deprecated algorithms.',
      'TLS scans showing old protocol versions or weak cipher suites.',
      'Keys and secrets found in source code.',
    ],
    prevent: [
      'Store passwords with Argon2id, scrypt, bcrypt, or PBKDF2 as the OWASP Password Storage Cheat Sheet recommends.',
      'Use vetted libraries and current algorithms, following NIST SP 800-131A transitions.',
      'Manage keys in a key management service and rotate them.',
      'Use TLS 1.2 or 1.3 with modern cipher suites only.',
    ],
    myth: [
      'Any hash is fine for passwords because hashes cannot be reversed.',
      'Fast hashes let attackers try billions of guesses. Password hashing must be slow and salted.',
    ],
    quiz: [
      [
        'Why are fast hashes bad for passwords?',
        ['They are too long', 'They let attackers test guesses extremely quickly', 'They are reversible'],
        1,
        'Speed helps attackers. Password hashing is deliberately slow.',
      ],
      [
        'What does a salt do?',
        ['Encrypts the password', 'Makes identical passwords hash differently, defeating precomputed tables', 'Speeds up login'],
        1,
        'Salts force attackers to attack each hash separately.',
      ],
    ],
    src: ['top10-a04', 'cs-password', 'cs-crypto', 'cs-tls', 'nist-800-131a', 'cwe-327', 'wstg-crypto'],
    viz: {
      zones: '~Exposed backup: a | Quillfeather auth: q | Password store: p',
      nodes: 'a=Attacker with backup:attacker; q=Login service:service; p=Password hashes:db; h=Argon2id with salt:control?',
      assume: 'Cracking time is described qualitatively.',
      attack: [
        ['setup', 'The login service compares a hash of the typed password with a stored hash.', { hot: 'q p' }],
        ['precondition', 'Hashes use a fast algorithm with no salt.', { hot: 'p', bad: 'p' }],
        ['action', 'A backup containing the hash table is exposed and copied.', { m: ['p>a:!hash table copy'], hot: 'a' }],
        ['flow', 'Identical passwords share identical hashes, and precomputed tables match many instantly.', { bad: 'p' }],
        ['impact', 'Most customer passwords are recovered and tried on other sites.', { m: ['a>q:!recovered passwords'], cia: 'C' }],
        ['detect', 'Defenders only learn when the backup exposure is reported.', { log: 'INCIDENT backup bucket public 3 days; hashes MD5 unsalted' }],
      ],
      defense: [
        ['control', 'Passwords are re-hashed with Argon2id and a unique salt at next login.', { good: 'h' }],
        ['flow', 'Each guess now costs real time and memory, and tables do not apply.', { m: ['a>h:!offline guessing #x'] }],
        ['outcome', 'A future backup leak would reveal very few passwords, and slowly.', { good: 'p q', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'business-logic-flaws',
    title: 'Business Logic Flaws',
    cat: 'web',
    group: G9,
    level: 'Intermediate',
    aka: ['logic vulnerabilities', 'workflow bypass', 'insecure design'],
    prereq: 'Know client and server roles.',
    needs: ['client-server'],
    def: `Business logic flaws are mistakes in how an application enforces its own rules: prices, limits, workflow order, and eligibility. Every request may be well formed and authorised, yet the sequence or values break the business intent.

Scanners rarely find them because they need an understanding of what the application is supposed to do.`,
    scenario:
      'Marigold Market lets customers apply a one-time 20% coupon. The check happens when the coupon is added, but the cart allows the same coupon to be added again after an item is removed and re-added.',
    conditions: [
      'Rules are checked at one step but not enforced at the final action.',
      'The application trusts that users follow the intended order.',
      'Values like quantities or prices are not bounded server-side.',
    ],
    relations: [
      ['client-server', 'Trusting client values is a classic logic flaw.'],
      ['race-conditions', 'Timing can break logic that looks correct step by step.'],
      ['http-parameter-pollution', 'Parameter tricks can bypass logic checks.'],
    ],
    observe: [
      'Orders with discounts exceeding policy.',
      'Negative quantities or totals.',
      'Workflows completed with steps skipped.',
    ],
    prevent: [
      'Write down business rules as invariants and enforce them at the final action.',
      'Validate the full state on the server at checkout, not only each step.',
      'Threat-model features with abuse cases, not only use cases.',
      'Add reconciliation and anomaly alerts on financial outcomes.',
    ],
    myth: [
      'If every request is authenticated and validated, the logic is secure.',
      'Valid requests can still be combined in ways the designers did not intend.',
    ],
    quiz: [
      [
        'Where should "one coupon per order" be enforced?',
        ['When the coupon is typed', 'When the order is finalised on the server', 'In the browser'],
        1,
        'Checking at the final action catches any path that got there.',
      ],
      [
        'Why do scanners struggle with logic flaws?',
        ['They are too fast', 'Finding them needs knowledge of intended business rules', 'Logic flaws are rare'],
        1,
        'Context about intent is required.',
      ],
    ],
    src: ['wstg-logic', 'ps-logic', 'cwe-840', 'top10-a06'],
    viz: {
      zones: '~Customer: a | Marigold cart: c | Checkout: k',
      nodes: 'a=Customer:attacker; c=Cart and coupon step:service; k=Checkout:server; i=Invariant check at checkout:control?',
      assume: 'Discount amounts are illustrative.',
      attack: [
        ['setup', 'Customers add items and may apply a one-time coupon.', { hot: 'c' }],
        ['precondition', 'The one-time rule is checked only when a coupon is added to the cart.', { hot: 'c', bad: 'c' }],
        ['action', 'The customer applies the coupon, removes an item, re-adds it, and applies the coupon again.', { m: ['a>c:!apply, remove, re-add, apply'], hot: 'a' }],
        ['flow', 'Each step looks valid on its own, so the discount stacks.', { m: ['c>k:cart with 3 discounts'] }],
        ['failure', 'Checkout accepts a 60% discount.', { bad: 'k', cia: 'I' }],
        ['detect', 'Finance sees orders with discounts above the maximum policy.', { log: 'RECON order 31884 discount 60% > policy 20%' }],
      ],
      defense: [
        ['control', 'Checkout recalculates the order and enforces "one coupon, max 20%".', { good: 'i' }],
        ['flow', 'Stacked discounts are collapsed to one at checkout.', { m: ['c>i:!cart with 3 discounts #x'] }],
        ['outcome', 'The order is charged correctly whatever path the cart took.', { good: 'k', cia: 'I' }],
      ],
    },
  }),

  defineLesson({
    slug: 'race-conditions',
    title: 'Race Conditions',
    cat: 'web',
    group: G9,
    level: 'Advanced',
    aka: ['TOCTOU', 'time-of-check to time-of-use', 'limit overrun'],
    prereq: 'Understand business logic flaws.',
    needs: ['business-logic-flaws'],
    def: `A race condition happens when the result depends on the timing of concurrent operations. In web apps, a common pattern is check-then-act: the app checks a balance or limit, then updates it. If many requests arrive at the same moment, they can all pass the check before any update is saved.

This is also called time-of-check to time-of-use (TOCTOU).`,
    scenario:
      'Brightmoor Bank’s gift card redemption checks that a card is unused, then credits the account and marks the card used. Twenty requests sent at the same instant all see "unused".',
    conditions: [
      'A check and the action that depends on it are separate, non-atomic steps.',
      'Concurrent requests can be processed in parallel.',
      'The attacker can send requests close enough together to land inside the gap.',
    ],
    relations: [
      ['business-logic-flaws', 'Races break rules that look correct when steps run one at a time.'],
      ['denial-of-service', 'Heavy concurrency used for races can also affect availability.'],
    ],
    observe: [
      'Bursts of identical requests within milliseconds.',
      'Balances or counters exceeding their limits.',
      'Duplicate transactions for a single-use resource.',
    ],
    prevent: [
      'Make check and update atomic, for example a single conditional database update.',
      'Use database constraints, row locks, or transactions with suitable isolation.',
      'Use idempotency keys for operations that must happen once.',
      'Test critical operations under concurrent load.',
    ],
    myth: [
      'Race conditions need extremely precise timing and are not practical.',
      'Sending many requests at once makes narrow windows reachable.',
    ],
    quiz: [
      [
        'What is the TOCTOU gap?',
        ['Time between login and logout', 'Time between checking a condition and acting on it', 'Network latency only'],
        1,
        'Concurrent requests can slip into that gap.',
      ],
      [
        'Which fix is most reliable?',
        ['Add a short delay', 'Make the check and update a single atomic operation', 'Log more'],
        1,
        'Atomicity removes the gap.',
      ],
    ],
    src: ['ps-race', 'wstg-timing', 'cwe-362', 'top10-a06'],
    viz: {
      zones: '~Customer: a | Redemption service: r | Ledger: l',
      nodes: 'a=Parallel requests:attacker; r=Redeem handler:service; l=Gift card and balance:db; t=Atomic conditional update:control?',
      assume: 'Twenty parallel requests are shown as one token.',
      attack: [
        ['setup', 'Redeeming a card credits the account and marks the card used.', { hot: 'r l' }],
        ['precondition', 'The handler reads "unused", then later writes "used", as separate steps.', { hot: 'r', bad: 'r' }],
        ['action', 'Twenty redemption requests are sent at the same instant.', { m: ['a>r:!redeem card x 20 at once'], hot: 'a' }],
        ['flow', 'All twenty read the card as unused before any write lands.', { m: ['r>l:read status x 20', 'l>r:unused x 20'] }],
        ['failure', 'The account is credited twenty times.', { m: ['r>l:!credit x 20'], bad: 'l', cia: 'I' }],
        ['detect', 'One single-use card shows twenty credit transactions within 50 ms.', { log: 'LEDGER card GC-5512 credits=20 span=48ms' }],
      ],
      defense: [
        ['control', 'Redemption is one atomic update: mark used only if currently unused, then credit if a row changed.', { good: 't' }],
        ['flow', 'One request wins. Nineteen find no matching unused row.', { m: ['a>t:!redeem x 20', 't>l:conditional update #ok'] }],
        ['outcome', 'The card credits exactly once.', { good: 'l r', cia: 'I' }],
      ],
    },
  }),

  defineLesson({
    slug: 'open-redirect',
    title: 'Open Redirects',
    cat: 'web',
    group: G9,
    level: 'Core',
    aka: ['unvalidated redirects', 'open redirection'],
    prereq: 'Know URLs and phishing.',
    needs: ['network-basics', 'phishing'],
    def: `An open redirect is a feature that sends users to a URL taken from a parameter, without checking that the destination is allowed. Attackers use the trusted domain at the start of the link to make phishing links look legitimate.

In some flows, such as single sign-on, open redirects can also leak tokens to attacker sites.`,
    scenario:
      'Halcyon Travel’s login page accepts ?next= and redirects there after sign-in. An attacker sends links that start with halcyon.example but redirect to a look-alike site asking for card details.',
    conditions: [
      'A redirect destination comes from user input.',
      'The application does not restrict it to known paths or domains.',
      'Validation can be bypassed by tricky URL forms if implemented with string matching.',
    ],
    relations: [
      ['phishing', 'Open redirects lend credibility to phishing links.'],
      ['dom-xss', 'Client-side redirects to script URLs can become XSS.'],
    ],
    observe: [
      'Redirect parameters pointing to external domains.',
      'Spikes in traffic to the redirect endpoint from email referrers.',
      'User reports of links from your domain leading elsewhere.',
    ],
    prevent: [
      'Redirect only to relative paths or an allow-list of destinations.',
      'Map destination IDs to URLs on the server instead of passing URLs.',
      'Parse URLs with a proper library before comparing hosts.',
      'Show an interstitial warning for external destinations if they are needed.',
    ],
    myth: [
      'Redirects are harmless because they do not change data.',
      'They borrow your domain’s trust for phishing and can leak tokens in login flows.',
    ],
    quiz: [
      [
        'What makes a redirect "open"?',
        ['It uses HTTPS', 'It sends users to any destination given in a parameter', 'It uses status code 301'],
        1,
        'Lack of destination validation is the flaw.',
      ],
      [
        'Which approach is safest?',
        ['Allow any URL containing our domain name', 'Allow only relative paths or exact allow-listed destinations', 'Block URLs containing "http"'],
        1,
        'Substring checks are easily bypassed.',
      ],
    ],
    src: ['cs-redirect', 'wstg-redirect', 'cwe-601'],
    viz: {
      zones: '~Attacker: a f | Customer: c | Halcyon login: h',
      nodes: 'a=Phisher:attacker; f=Look-alike payment page:browser; c=Customer:user; h=Login with next=:server; v=Relative-path allow-list:control?',
      assume: 'Domains are fictional.',
      attack: [
        ['setup', 'After login, Halcyon redirects to the page named in next=.', { hot: 'h' }],
        ['precondition', 'next= accepts any absolute URL.', { hot: 'h', bad: 'h' }],
        ['action', 'The phisher emails a link to the real login with next= set to their site.', { m: ['a>c:!halcyon link, next=look-alike'], hot: 'a' }],
        ['flow', 'The customer sees the real domain and logs in.', { m: ['c>h:login'] }],
        ['failure', 'Halcyon redirects them to the look-alike payment page.', { m: ['h>c:!302 to look-alike'], bad: 'c', cia: 'C' }],
        ['impact', 'The customer enters card details, trusting the flow.', { m: ['c>f:!card details'], cia: 'C' }],
        ['detect', 'Redirect logs show next= values on external domains.', { log: 'WEB /login next=https://halcyon-pay.example 302' }],
      ],
      defense: [
        ['control', 'next= must be a relative path on Halcyon’s own site.', { good: 'v' }],
        ['flow', 'External destinations are replaced with the account home page.', { m: ['h>v:!next=look-alike #x', 'v>c:redirect to /account #ok'] }],
        ['outcome', 'The trusted link can no longer carry customers elsewhere.', { good: 'c h', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'clickjacking',
    title: 'Clickjacking',
    cat: 'web',
    group: G9,
    level: 'Core',
    aka: ['UI redressing', 'frame overlay'],
    prereq: 'Know origins and that pages can embed other pages in frames.',
    needs: ['web-basics'],
    def: `Clickjacking loads a target site invisibly in a frame on an attacker’s page and lines up a button on the target under something the user wants to click. The user thinks they are clicking the attacker’s harmless page but actually clicks the hidden button while logged in.

The defense is to tell browsers which sites, if any, may frame your pages.`,
    scenario:
      'Fernhill School’s portal has a one-click "share my contact details with all parents" button. An attacker builds a quiz page that frames the portal transparently with that button beneath "Next question".',
    conditions: [
      'The target page can be framed by other origins.',
      'A sensitive action needs only a click or two, without confirmation.',
      'The user is logged in to the target.',
    ],
    relations: [
      ['cross-site-request-forgery', 'Both cause actions the user did not intend. Clickjacking uses the real page and the user’s own click.'],
      ['web-basics', 'Framing rules extend the origin model.'],
    ],
    observe: [
      'Missing frame-ancestors or X-Frame-Options headers in scans.',
      'Sensitive actions with Referer values from unknown sites.',
      'User reports of unexpected changes after visiting other sites.',
    ],
    prevent: [
      'Send Content-Security-Policy: frame-ancestors to restrict who can frame your pages.',
      'Also send X-Frame-Options for older browsers.',
      'Require confirmation or re-authentication for sensitive one-click actions.',
      'Use SameSite cookies, which can stop authenticated framing in many cross-site cases.',
    ],
    myth: [
      'Frame-busting JavaScript is a reliable defense.',
      'Script-based frame busting has been bypassed in many ways. Response headers are the reliable control.',
    ],
    quiz: [
      [
        'Which header restricts who can frame a page?',
        ['Content-Security-Policy frame-ancestors', 'Cache-Control', 'Accept-Language'],
        0,
        'frame-ancestors is the modern standard control.',
      ],
      [
        'Whose click performs the action in clickjacking?',
        ['The attacker’s', 'The victim’s own click on the hidden real page', 'A bot’s'],
        1,
        'The victim is tricked into clicking.',
      ],
    ],
    src: ['cs-clickjack', 'wstg-clickjack', 'cwe-1021', 'mdn-frame-ancestors'],
    viz: {
      zones: '~Quiz site: q | Parent browser: b | Fernhill portal: p',
      nodes: 'q=Quiz page:attacker; b=Parent browser:browser; p=Share-details button:server; f=frame-ancestors policy:control?',
      assume: 'The invisible frame is shown as a token. Layout tricks are not depicted.',
      attack: [
        ['setup', 'The parent is logged in to the portal, which has a one-click share button.', { hot: 'b p' }],
        ['precondition', 'The portal can be framed by any site.', { hot: 'p', bad: 'p' }],
        ['action', 'The quiz page loads the portal in an invisible frame beneath its own button.', { m: ['q>b:!transparent frame of portal'], hot: 'q' }],
        ['flow', 'The parent clicks "Next question". The click lands on the hidden share button.', { m: ['b>p:!click with portal session'] }],
        ['failure', 'Contact details are shared with all parents.', { bad: 'p', cia: 'C' }],
        ['detect', 'The share request carries a Referer from the quiz site.', { log: 'PORTAL share_contacts referer=https://quiz.example' }],
      ],
      defense: [
        ['control', 'The portal sends frame-ancestors none. Sharing needs a confirmation dialog.', { good: 'f' }],
        ['flow', 'The browser refuses to render the portal inside the quiz page.', { m: ['q>f:!frame portal #x'] }],
        ['outcome', 'The click hits only the quiz. Nothing is shared.', { good: 'b p', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'denial-of-service',
    title: 'Denial of Service',
    cat: 'web',
    group: G9,
    level: 'Core',
    aka: ['application-layer DoS', 'resource exhaustion', 'DoS'],
    prereq: 'Know availability and how servers process requests.',
    needs: ['cia-triad', 'server-side-basics'],
    def: `A denial of service (DoS) attack aims to make a service unavailable to legitimate users. At the application layer, a small number of expensive requests can be enough: huge uploads, costly searches, unbounded exports, or endpoints that do heavy work without limits.

This lesson covers resource exhaustion inside a web application. Network floods are covered in the network chapter.`,
    scenario:
      'Larkspur Library’s catalogue offers a CSV export of search results with no page limit. A single request for every record with every field ties up the database for minutes.',
    conditions: [
      'Some requests cost far more to serve than to send.',
      'There are no limits on size, time, or rate.',
      'Shared resources, such as database connections, can be exhausted by a few clients.',
    ],
    relations: [
      ['redos', 'A specific kind of application DoS caused by regular expressions.'],
      ['network-dos', 'Floods aimed at network capacity rather than application logic.'],
      ['ddos', 'Distributed attacks multiply either kind.'],
    ],
    observe: [
      'Slow endpoints dominating CPU, memory, or database time.',
      'Requests with extreme sizes or parameters.',
      'Connection pool exhaustion and timeouts for other users.',
    ],
    prevent: [
      'Set limits on payload size, result count, execution time, and concurrency.',
      'Rate-limit expensive endpoints per user and per source.',
      'Run heavy jobs asynchronously in queues with quotas.',
      'Load-test with abusive inputs.',
    ],
    myth: [
      'Denial of service always means huge botnets.',
      'A single unbounded request can exhaust an application if nothing limits it.',
    ],
    quiz: [
      [
        'Which control helps most against expensive-request DoS?',
        ['Longer passwords', 'Limits on size, time, and rate for costly endpoints', 'Encrypting the database'],
        1,
        'Bounding work prevents exhaustion.',
      ],
      [
        'Which CIA property does DoS target?',
        ['Confidentiality', 'Integrity', 'Availability'],
        2,
        'The goal is to stop legitimate use.',
      ],
    ],
    src: ['cs-dos', 'cwe-400', 'att-t1499', 'top10-a10'],
    viz: {
      zones: '~Internet: a u | Catalogue app: c | Database: d',
      nodes: 'a=Abusive client:attacker; u=Library visitors:user; c=Export endpoint:server; d=Catalogue database:db; q=Limits and job queue:control?',
      assume: 'Load figures are illustrative.',
      attack: [
        ['setup', 'Visitors search the catalogue and can export results.', { hot: 'c' }],
        ['precondition', 'Exports have no row limit, timeout, or rate limit.', { hot: 'c', bad: 'c' }],
        ['action', 'A client requests full exports of every record, repeatedly.', { m: ['a>c:!export all fields x 10'], hot: 'a' }],
        ['flow', 'Each export holds a database connection for minutes.', { m: ['c>d:full table scans'] }],
        ['failure', 'The connection pool is exhausted.', { bad: 'd', cia: 'A' }],
        ['impact', 'Ordinary searches time out for everyone.', { m: ['u>c:search', 'c>u:!timeout'], bad: 'u', cia: 'A' }],
        ['detect', 'Monitoring shows one endpoint consuming all database time.', { log: 'APM /export p99=312s db_pool 20/20 busy' }],
      ],
      defense: [
        ['control', 'Exports are capped, rate-limited per user, and run in a background queue.', { good: 'q' }],
        ['flow', 'Excess export requests are queued or refused.', { m: ['a>q:!export x 10 #x'] }],
        ['flow', 'Searches keep their own database capacity.', { m: ['u>c:search #ok'], good: 'c' }],
        ['outcome', 'The catalogue stays responsive.', { good: 'd u', cia: 'A' }],
      ],
    },
  }),

  defineLesson({
    slug: 'redos',
    title: 'Regular Expression Denial of Service',
    cat: 'web',
    group: G9,
    level: 'Intermediate',
    aka: ['ReDoS', 'catastrophic backtracking'],
    prereq: 'Understand application-layer denial of service.',
    needs: ['denial-of-service'],
    def: `Regular expressions (regexes) are patterns for matching text. Many regex engines use backtracking, and some patterns, often with nested repetition, take time that grows exponentially with certain inputs.

ReDoS sends a short crafted string that makes such a pattern run for seconds or minutes, blocking the thread that evaluates it.`,
    scenario:
      'Corvid Couriers validates email addresses on sign-up with a complex homemade regex. Its Node.js server handles requests on a single event loop, so one slow match stalls every user.',
    conditions: [
      'A vulnerable pattern, typically with nested or overlapping quantifiers, is applied to user input.',
      'The regex engine backtracks. Some engines, such as RE2, guarantee linear time and are not affected.',
      'The evaluation blocks a shared thread or has no timeout.',
    ],
    relations: [
      ['denial-of-service', 'ReDoS is one specific cause of application DoS.'],
      ['vulnerable-components', 'Vulnerable patterns are sometimes found in third-party libraries.'],
    ],
    observe: [
      'Requests with long, repetitive input to validated fields.',
      'CPU pegged on one thread and event loop lag.',
      'Profiling showing time inside regex matching.',
    ],
    prevent: [
      'Avoid nested quantifiers and ambiguous alternation in patterns.',
      'Limit input length before matching.',
      'Use linear-time regex engines where available.',
      'Use static analysis tools that flag risky patterns, and add timeouts.',
    ],
    myth: [
      'Regexes are always fast because they are built into the language.',
      'Some patterns in backtracking engines can take exponential time on crafted input.',
    ],
    quiz: [
      [
        'What makes a regex vulnerable to ReDoS?',
        ['Being too short', 'Patterns that cause catastrophic backtracking on crafted input', 'Using lowercase letters'],
        1,
        'Nested or overlapping repetition is the usual culprit.',
      ],
      [
        'Which simple control limits ReDoS impact?',
        ['Capping input length before matching', 'Adding more regexes', 'Using HTTPS'],
        0,
        'Shorter input bounds the work, though a safe pattern is the real fix.',
      ],
    ],
    src: ['owasp-redos', 'cwe-1333', 'cs-input', 'cs-dos'],
    viz: {
      zones: '~Internet: a u | Sign-up service: s | Event loop: e',
      nodes: 'a=Crafted sign-up:attacker; u=Other users:user; s=Email validator regex:service; e=Single event loop:server; l=Length cap and linear-time pattern:control?',
      assume: 'The crafted string is described, not shown.',
      attack: [
        ['setup', 'All requests share one event loop. Sign-up validates email with a regex.', { hot: 'e s' }],
        ['precondition', 'The regex has nested repetition and no input length limit.', { hot: 's', bad: 's' }],
        ['action', 'A sign-up arrives with a long, repetitive almost-valid string.', { m: ['a>s:![long repetitive string]'], hot: 'a' }],
        ['flow', 'The engine backtracks through a huge number of paths.', { m: ['s>e:!matching... 40 s'] }],
        ['failure', 'The event loop is blocked. No other request is served.', { bad: 'e', cia: 'A' }],
        ['impact', 'Every user’s request waits or times out.', { m: ['u>e:request', 'e>u:!timeout'], bad: 'u', cia: 'A' }],
        ['detect', 'Event loop lag jumps from milliseconds to tens of seconds.', { log: 'NODE event_loop_lag=40,112ms during POST /signup' }],
      ],
      defense: [
        ['control', 'Input is capped at 254 characters and validated with a simple linear-time check.', { good: 'l' }],
        ['flow', 'The crafted string is rejected by length before any regex runs.', { m: ['a>l:![long repetitive string] #x'] }],
        ['outcome', 'Other users are unaffected.', { good: 'e u', cia: 'A' }],
      ],
    },
  }),
]
