import { defineLesson } from '../schema'

const G4 = 'Code execution and access control'
const G5 = 'Authentication and sessions'

export const webAccess = [
  defineLesson({
    slug: 'remote-code-execution',
    title: 'Remote Code Execution',
    cat: 'web',
    group: G4,
    level: 'Intermediate',
    aka: ['RCE', 'arbitrary code execution'],
    prereq: 'Understand command injection and template injection.',
    needs: ['os-command-injection', 'server-side-template-injection'],
    def: `Remote code execution (RCE) describes an impact, not a single flaw: an attacker can make a remote system run code of their choosing. Many different weaknesses can lead there, including command injection, template injection, insecure deserialization, unrestricted file upload, and memory-safety bugs.

Because RCE usually means control of the server process, it is among the most severe outcomes.`,
    scenario:
      'Marigold Market’s image service uses an outdated third-party library to resize product photos. A published flaw in that library lets a specially crafted image cause the service to run attacker-chosen code. No input validation in Marigold’s own code would have stopped it.',
    conditions: [
      'Some underlying flaw lets input influence what the server executes.',
      'The vulnerable component is reachable from the network.',
      'Impact grows with the process’s privileges and network access.',
      'Exploitability often depends on versions, configuration, and platform. Not every instance of the underlying flaw yields RCE.',
    ],
    relations: [
      ['os-command-injection', 'Directly runs commands.'],
      ['insecure-deserialization', 'Can trigger code during object reconstruction.'],
      ['unrestricted-file-upload', 'Uploading an executable script can lead to RCE.'],
      ['vulnerable-components', 'Known flaws in libraries are a frequent source.'],
    ],
    observe: [
      'Application processes spawning shells or unexpected programs.',
      'New files in web directories or temp folders.',
      'Outbound connections from servers that normally only respond.',
    ],
    prevent: [
      'Fix the specific root cause: parameterize, avoid shells, avoid unsafe deserialization, restrict uploads.',
      'Patch dependencies quickly, prioritising those in CISA’s Known Exploited Vulnerabilities catalog.',
      'Run services with least privilege, in containers or sandboxes, with read-only filesystems where possible.',
      'Restrict outbound network access from servers.',
    ],
    respond: ['Isolate the host, preserve evidence, rebuild from known-good images, and rotate any secrets the process could read.'],
    myth: [
      'RCE is a type of vulnerability you can test for directly.',
      'RCE is an impact. You find and fix the underlying weakness that leads to it.',
    ],
    quiz: [
      [
        'Which best describes RCE?',
        ['A single bug class like SQL injection', 'An impact that several flaw types can lead to', 'A browser-only attack'],
        1,
        'It is an outcome reachable through many different weaknesses.',
      ],
      [
        'Which control limits RCE impact even before a patch?',
        ['Running the service with least privilege and no outbound internet access', 'Changing the server name', 'Using HTTPS'],
        0,
        'Containment reduces what executed code can do.',
      ],
    ],
    src: ['cwe-94', 'att-t1190', 'cisa-kev', 'top10-a03', 'nist-800-190'],
    viz: {
      zones: '~Internet: a | Image service: i | Internal network: n',
      nodes: 'a=Uploader:attacker; i=Resize service (old library):server; n=Internal database:db; s=Patched, sandboxed service:control?',
      assume: 'The library flaw is generic. Specific vulnerabilities differ in what they allow.',
      attack: [
        ['setup', 'Product photos are uploaded and resized by an image service.', { hot: 'i' }],
        ['precondition', 'The service uses a library version with a known flaw and runs with broad network access.', { hot: 'i', bad: 'i' }],
        ['action', 'The attacker uploads an image crafted to trigger the library flaw.', { m: ['a>i:!crafted image file'], hot: 'a' }],
        ['flow', 'The library parses the file and is steered into running attacker code.', { bad: 'i' }],
        ['impact', 'The code runs as the service account and connects inward.', { m: ['i>n:!query internal data'], bad: 'n', cia: 'CIA' }],
        ['detect', 'The resize process starts a shell and opens an outbound connection.', { log: 'EDR resize-svc -> sh; outbound 203.0.113.80:443' }],
      ],
      defense: [
        ['control', 'The library is patched. The service runs in a sandbox with no network access except a queue.', { good: 's' }],
        ['flow', 'The crafted image is rejected by the patched parser.', { m: ['a>s:!crafted image #x'] }],
        ['flow', 'Even if a new flaw appeared, the sandbox blocks connections to the internal network.', { m: ['s>n:connection #x'], good: 'n' }],
        ['outcome', 'Photos are still resized. The blast radius of any future flaw is small.', { good: 'i', cia: 'CIA' }],
      ],
    },
  }),

  defineLesson({
    slug: 'broken-access-control',
    title: 'Broken Access Control',
    cat: 'web',
    group: G4,
    level: 'Core',
    aka: ['authorization bypass', 'privilege escalation (web)', 'missing function level access control'],
    prereq: 'Know authentication versus authorization and trust boundaries.',
    needs: ['identity-crypto-basics', 'trust-boundaries'],
    def: `Access control decides what an authenticated user may see and do. Broken access control means those decisions are missing, incomplete, or enforced in the wrong place, so users can act outside their intended permissions.

OWASP ranks it first in the Top 10 2025. It includes reaching admin functions as a normal user, viewing other users’ data, and changing data you should only read.`,
    scenario:
      'Juniper Health’s staff portal has an admin page at /admin/users. The menu link is hidden for non-admins, but the server only checks that someone is logged in.',
    conditions: [
      'Authorization checks are missing on some endpoints or HTTP methods.',
      'Rules are enforced only in the user interface.',
      'Checks are scattered and inconsistent rather than centralised and deny-by-default.',
    ],
    relations: [
      ['idor', 'A specific kind of access control failure involving object identifiers.'],
      ['api-authorization-failures', 'The same failure at API scale, covered in the advanced chapter.'],
      ['trust-boundaries', 'The server must enforce rules on its side of the boundary.'],
    ],
    observe: [
      'Non-admin users requesting admin paths, even when denied.',
      'Spikes in 403 responses from one account.',
      'Successful admin actions by accounts without admin roles in audit logs.',
    ],
    prevent: [
      'Deny by default and require explicit permission for every function.',
      'Centralise authorization logic and apply it to every route and method.',
      'Test access control with automated checks for each role.',
      'Log access control failures and alert on repeats.',
    ],
    myth: [
      'Users cannot reach admin pages they do not know the address of.',
      'Addresses are easily guessed or found in client code. Every function needs a server-side permission check.',
    ],
    quiz: [
      [
        'Which principle should authorization follow?',
        ['Allow by default', 'Deny by default', 'Allow if the link is hidden'],
        1,
        'Access should be granted explicitly.',
      ],
      [
        'A nurse can POST to /admin/users and create accounts. What failed?',
        ['Authentication', 'Function-level access control', 'Encryption'],
        1,
        'The nurse is authenticated but should not be authorized for that function.',
      ],
    ],
    src: ['top10-a01', 'cs-authz', 'wstg-authz', 'cwe-284'],
    viz: {
      zones: '~Staff browser: n | Juniper portal: p | User directory: u',
      nodes: 'n=Nurse account:user; p=Admin endpoint:api; u=User accounts:db; r=Central role check:control?',
      assume: 'Roles are simplified to nurse and admin.',
      attack: [
        ['setup', 'The portal has a user-management endpoint for administrators.', { hot: 'p' }],
        ['precondition', 'The endpoint checks login but not role. The menu link is simply hidden.', { hot: 'p', bad: 'p' }],
        ['action', 'A nurse requests the admin endpoint directly.', { m: ['n>p:!POST /admin/users'], hot: 'n' }],
        ['flow', 'The server sees a valid session and processes the request.', { m: ['p>u:create account role=admin'] }],
        ['failure', 'A new administrator account exists, created by a non-admin.', { bad: 'u', cia: 'CI' }],
        ['detect', 'The audit log records an admin action by a nurse role.', { log: 'AUDIT create_user role=admin actor=n.adeyemi role=nurse' }],
      ],
      defense: [
        ['control', 'A central policy checks the role for every admin route, denying by default.', { good: 'r' }],
        ['flow', 'The nurse’s request is refused with 403.', { m: ['n>r:!POST /admin/users #x'], good: 'p' }],
        ['detect', 'Repeated denials alert security.', { log: 'DENY /admin/users role=nurse count=3' }],
        ['outcome', 'Only administrators can manage users.', { good: 'u', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'idor',
    title: 'Insecure Direct Object Reference',
    cat: 'web',
    group: G4,
    level: 'Core',
    aka: ['IDOR', 'BOLA'],
    prereq: 'Understand broken access control.',
    needs: ['broken-access-control'],
    def: `An insecure direct object reference (IDOR) is a specific access control failure. The application uses an identifier from the request, such as an invoice number, to fetch an object, but does not check that the current user is allowed to access that object.

Changing the identifier is enough to view or modify someone else’s data.`,
    scenario:
      'Brightmoor Bank’s statement download link is /statements/48211. The server fetches statement 48211 for any logged-in customer, without checking ownership.',
    conditions: [
      'Object identifiers come from the client.',
      'The server does not check the relationship between the user and the object.',
      'Sequential or guessable IDs make discovery easy, though random IDs alone do not fix the flaw.',
    ],
    relations: [
      ['broken-access-control', 'IDOR is one specific kind of broken access control.'],
      ['api-authorization-failures', 'In APIs this is often called broken object level authorization.'],
    ],
    observe: [
      'One account accessing many object IDs in sequence.',
      'Access to objects whose owner differs from the session user.',
      'High rates of 404 or 403 on object endpoints.',
    ],
    prevent: [
      'Check ownership or permission for every object access on the server.',
      'Scope database queries to the current user, such as fetching by user and ID together.',
      'Use non-guessable identifiers as defense in depth, not as the fix.',
      'Add automated tests that try cross-user access.',
    ],
    myth: [
      'Using random UUIDs instead of numbers fixes IDOR.',
      'Random IDs make guessing harder, but leaked or shared IDs still work without an ownership check.',
    ],
    quiz: [
      [
        'What is IDOR, in relation to broken access control?',
        ['A synonym', 'A specific type: missing per-object authorization', 'An unrelated encryption bug'],
        1,
        'It is a subset focused on object identifiers.',
      ],
      [
        'Which query pattern prevents IDOR?',
        ['Fetch by ID only', 'Fetch where ID matches and owner is the current user', 'Fetch the newest record'],
        1,
        'Scoping the lookup to the user enforces ownership.',
      ],
    ],
    src: ['cs-idor', 'wstg-idor', 'cwe-639', 'top10-a01'],
    viz: {
      zones: '~Customer A: c | Statements API: s | Storage: d',
      nodes: 'c=Customer A session:user; s=Statement download:api; d=Statements for all customers:storage; o=Ownership check:control?',
      assume: 'IDs are shown as small numbers for readability.',
      attack: [
        ['setup', 'Customers download statements by ID.', { hot: 's' }],
        ['flow', 'Customer A downloads their own statement 48211.', { m: ['c>s:GET /statements/48211', 's>c:own statement'] }],
        ['precondition', 'The endpoint fetches any ID for any logged-in session.', { hot: 's', bad: 's' }],
        ['action', 'Customer A changes the number to 48212.', { m: ['c>s:!GET /statements/48212'], hot: 'c' }],
        ['failure', 'The server returns customer B’s statement.', { m: ['d>c:!statement of B'], bad: 'd', cia: 'C' }],
        ['detect', 'Logs show one session reading statements of different owners.', { log: 'ACCESS sid=c1 stmt 48212 owner=B' }],
      ],
      defense: [
        ['control', 'The lookup requires both the statement ID and the session’s customer ID.', { good: 'o' }],
        ['flow', 'Requesting another customer’s statement returns not found.', { m: ['c>o:!GET /statements/48212 #x'], good: 's' }],
        ['outcome', 'Customer A can only ever see their own statements.', { good: 'd', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'broken-authentication',
    title: 'Broken Authentication',
    cat: 'web',
    group: G5,
    level: 'Core',
    aka: ['authentication failures', 'login bypass'],
    prereq: 'Know authentication and common password attacks.',
    needs: ['identity-crypto-basics', 'password-guessing'],
    def: `Broken authentication covers flaws in how an application confirms identity. Examples include allowing unlimited guessing, weak password recovery, accepting default credentials, and flawed MFA logic.

OWASP’s 2025 list calls this category Authentication Failures. The common thread is that someone can be accepted as a user they are not.`,
    scenario:
      'Quillfeather Books’ password reset sends a code by email but accepts any 4-digit code with no attempt limit. The code also never expires.',
    conditions: [
      'Recovery flows weaker than the main login.',
      'Missing rate limits on login, MFA, or reset code checks.',
      'Default or shared credentials left active.',
      'Logic errors such as skipping MFA when a parameter changes.',
    ],
    relations: [
      ['password-guessing', 'Missing rate limits enable guessing.'],
      ['weak-session-management', 'After authentication, the session must be handled safely too.'],
      ['account-takeover', 'The usual outcome.'],
    ],
    observe: [
      'Many reset code attempts for one account.',
      'Logins that skip the MFA step.',
      'Use of default account names.',
    ],
    prevent: [
      'Make recovery as strong as login: long random tokens, short expiry, single use, rate limits.',
      'Follow NIST SP 800-63B guidance for authenticators and throttling.',
      'Remove default credentials and enforce MFA for privileged users.',
      'Test MFA and recovery flows for logic bypasses.',
    ],
    myth: [
      'We have MFA on login, so authentication is solved.',
      'Attackers target the weakest path, often password reset or account recovery.',
    ],
    quiz: [
      [
        'What is wrong with a 4-digit reset code with no attempt limit?',
        ['Nothing', 'It can be guessed by trying all 10,000 values', 'It is too long'],
        1,
        'Small code space plus no limits makes guessing trivial.',
      ],
      [
        'Which property should reset tokens have?',
        ['Long-lived and reusable', 'Random, single use, and short expiry', 'Based on the user’s birthday'],
        1,
        'These properties limit guessing and reuse.',
      ],
    ],
    src: ['top10-a07', 'cs-authn', 'cs-forgot', 'nist-800-63b', 'cwe-287'],
    viz: {
      zones: '~Internet: a | Quillfeather auth: r | Accounts: u',
      nodes: 'a=Attacker:attacker; r=Password reset endpoint:api; u=Victim account:db; t=Strong reset tokens and limits:control?',
      assume: 'The reset email itself is not intercepted. The weakness is the code check.',
      attack: [
        ['setup', 'Forgotten passwords are reset with a code sent by email.', { hot: 'r' }],
        ['precondition', 'Codes are 4 digits, never expire, and attempts are unlimited.', { hot: 'r', bad: 'r' }],
        ['action', 'The attacker requests a reset for the victim’s email.', { m: ['a>r:!reset for victim@'], hot: 'a' }],
        ['action', 'They try every code from 0000 to 9999.', { m: ['a>r:!codes 0000-9999'] }],
        ['failure', 'One code matches and the attacker sets a new password.', { m: ['r>u:!password changed'], bad: 'u', cia: 'CI' }],
        ['detect', 'Thousands of reset attempts for one account in minutes.', { log: 'AUTH reset_verify fail x4,210 user=victim then success' }],
      ],
      defense: [
        ['control', 'Reset links use long random tokens, expire in 15 minutes, work once, and are rate-limited.', { good: 't' }],
        ['flow', 'Guessing a token is impractical, and repeated failures lock the reset flow.', { m: ['a>t:!guessed tokens #x'] }],
        ['flow', 'The real owner is emailed that a reset was requested.', { m: ['t>u:notice #ok'] }],
        ['outcome', 'The account remains with its owner.', { good: 'u r', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'weak-session-management',
    title: 'Weak Session Management',
    cat: 'web',
    group: G5,
    level: 'Core',
    aka: ['insufficient session expiration', 'predictable session IDs', 'session timeout'],
    prereq: 'Know cookies and sessions.',
    needs: ['web-basics'],
    def: `After login, the session identifier is the user’s identity. Weak session management means those identifiers are predictable, last too long, survive logout, or are exposed in places like URLs and logs.

Any of these lets someone other than the user reuse the session.`,
    scenario:
      'A shared computer in Larkspur Library is used to check a Fernhill School portal account. The portal’s logout button only deletes the cookie in the browser. On the server, the session stays valid for 30 days.',
    conditions: [
      'Sessions are not invalidated on the server at logout.',
      'Idle and absolute timeouts are long or missing.',
      'Session IDs are short, sequential, or derived from user data.',
      'IDs appear in URLs, referrer headers, or logs.',
    ],
    relations: [
      ['session-fixation', 'A specific failure: not issuing a new ID at login.'],
      ['session-hijacking', 'Weak management makes stolen IDs more useful.'],
    ],
    observe: [
      'Sessions used long after the last logout event.',
      'Session IDs appearing in access logs or referrer headers.',
      'Sequential-looking session values.',
    ],
    prevent: [
      'Generate session IDs with a secure random generator and enough length, per OWASP guidance.',
      'Invalidate sessions on the server at logout and password change.',
      'Apply idle and absolute timeouts suited to the data sensitivity.',
      'Keep IDs only in Secure, HttpOnly cookies.',
    ],
    myth: [
      'Deleting the cookie in the browser logs the user out.',
      'If the server still accepts the old ID, anyone who has a copy remains logged in.',
    ],
    quiz: [
      [
        'What must happen on logout?',
        ['Delete the cookie only', 'Invalidate the session on the server', 'Redirect to the home page'],
        1,
        'Server-side invalidation stops reuse of copies.',
      ],
      [
        'Where should session IDs never appear?',
        ['In HttpOnly cookies', 'In URLs', 'In server memory'],
        1,
        'URLs leak through history, logs, and referrers.',
      ],
    ],
    src: ['cs-session', 'wstg-sessschema', 'cwe-613', 'nist-800-63b'],
    viz: {
      zones: '~Shared library PC: s n | Portal: p | Session store: d',
      nodes: 's=Student (earlier):user; n=Next visitor:attacker; p=Portal:server; d=Active sessions:db; x=Server-side logout and timeouts:control?',
      assume: 'Browser history is the leak path shown. Others include logs and referrers.',
      attack: [
        ['setup', 'The portal tracks logged-in students with a session ID.', { hot: 'p d' }],
        ['precondition', 'Logout clears the browser cookie only. The server session lasts 30 days, and the ID also appears in some URLs.', { hot: 'd', bad: 'd' }],
        ['flow', 'The student logs in, browses, clicks logout, and leaves.', { m: ['s>p:logout (client only)'] }],
        ['action', 'The next visitor opens browser history and finds a URL containing the session ID.', { m: ['n>p:!URL with old session ID'], hot: 'n' }],
        ['failure', 'The server still accepts the session.', { m: ['p>n:!student’s grades'], bad: 'p', cia: 'C' }],
        ['detect', 'A session is used after a logout event for that same user.', { log: 'SESSION sid=91ac used 14m after logout event' }],
      ],
      defense: [
        ['control', 'Logout destroys the server session. Idle timeout is 15 minutes. IDs live only in cookies.', { good: 'x' }],
        ['flow', 'The old ID is rejected and the visitor sees the login page.', { m: ['n>x:!old session ID #x'] }],
        ['outcome', 'Shared computers no longer leave usable sessions behind.', { good: 'd p', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'session-fixation',
    title: 'Session Fixation',
    cat: 'web',
    group: G5,
    level: 'Intermediate',
    aka: [],
    prereq: 'Understand weak session management.',
    needs: ['weak-session-management'],
    def: `In session fixation, an attacker gets a victim to use a session ID the attacker already knows. If the application keeps the same ID after the victim logs in, the attacker’s copy becomes an authenticated session.

The root cause is not issuing a fresh session ID at the moment privilege changes, such as login.`,
    scenario:
      'Halcyon Travel’s booking site accepts a session ID from a URL parameter and keeps the same ID after login. An attacker sends a customer a link that sets a known session ID.',
    conditions: [
      'The application accepts session IDs supplied by the client, for example in URLs, or an attacker can set a cookie for the domain.',
      'The ID is not regenerated when the user authenticates.',
      'The victim logs in using that fixed session.',
    ],
    relations: [
      ['weak-session-management', 'Fixation is one specific session management flaw.'],
      ['session-hijacking', 'Hijacking steals an ID after login. Fixation plants it before.'],
    ],
    observe: [
      'Session IDs arriving in URL parameters.',
      'Two clients using the same session ID from different addresses.',
      'Sessions created before login that become authenticated without changing.',
    ],
    prevent: [
      'Issue a new session ID at login and at any privilege change.',
      'Never accept session IDs from URLs.',
      'Reject unknown session IDs that the server did not create.',
      'Use cookie prefixes and attributes that limit who can set cookies.',
    ],
    myth: [
      'Session fixation requires stealing the cookie.',
      'Nothing is stolen. The attacker supplies the ID first and waits for the victim to log in with it.',
    ],
    quiz: [
      [
        'What single change defeats session fixation?',
        ['Longer passwords', 'Regenerating the session ID at login', 'Adding a CAPTCHA'],
        1,
        'A fresh ID makes the attacker’s known ID worthless.',
      ],
      [
        'How does fixation differ from hijacking?',
        ['Fixation plants a known ID before login', 'They are identical', 'Fixation only affects mobile apps'],
        0,
        'Hijacking takes an existing authenticated ID.',
      ],
    ],
    src: ['cs-session', 'wstg-fixation', 'cwe-384'],
    viz: {
      zones: '~Attacker: a | Customer browser: c | Booking site: b',
      nodes: 'a=Attacker:attacker; c=Customer browser:browser; b=Booking site:server; r=Regenerate ID at login:control?',
      assume: 'The URL parameter is the delivery path shown. Cookie injection is another.',
      attack: [
        ['setup', 'The site tracks visitors with a session ID before and after login.', { hot: 'b' }],
        ['precondition', 'It accepts an ID from a URL and keeps the same ID after login.', { hot: 'b', bad: 'b' }],
        ['action', 'The attacker gets a session ID and sends a link containing it.', { m: ['a>b:get session X', 'a>c:!link ?session=X'], hot: 'a' }],
        ['flow', 'The customer clicks and logs in. The site upgrades session X to authenticated.', { m: ['c>b:login with session X'] }],
        ['failure', 'The attacker uses session X, which is now logged in as the customer.', { m: ['a>b:!request with session X', 'b>a:!customer bookings'], bad: 'c', cia: 'CI' }],
        ['detect', 'Session X is used from two networks at once.', { log: 'SESSION X ips=198.51.100.4,203.0.113.61 concurrent' }],
      ],
      defense: [
        ['control', 'The site ignores URL session IDs and issues a new ID at login.', { good: 'r' }],
        ['flow', 'After login the customer receives session Y. X remains anonymous.', { m: ['c>r:login', 'r>c:new session Y #ok'], good: 'c' }],
        ['flow', 'The attacker’s session X has no access.', { m: ['a>b:!request with session X #x'] }],
        ['outcome', 'Knowing a pre-login ID gives the attacker nothing.', { good: 'b', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'session-hijacking',
    title: 'Session Hijacking',
    cat: 'web',
    group: G5,
    level: 'Intermediate',
    aka: ['cookie theft', 'session sidejacking', 'pass-the-cookie'],
    prereq: 'Understand sessions, XSS, and credential theft.',
    needs: ['weak-session-management', 'reflected-xss'],
    def: `Session hijacking is taking over a user’s authenticated session by obtaining its identifier, then presenting it as if you were the user. The ID can be stolen through XSS, malware, unencrypted network traffic, or leaks in logs and URLs.

Because the session already passed authentication, hijacking can bypass passwords and MFA.`,
    scenario:
      'An attacker with malware on a Marigold Market employee’s laptop copies the session cookie for the internal order system and uses it from another computer.',
    conditions: [
      'The attacker can read the session ID through some channel.',
      'The server accepts the ID from a different device or network without extra checks.',
      'The session lifetime is long enough to be useful.',
    ],
    relations: [
      ['credential-theft', 'Stealing cookies is a form of credential theft.'],
      ['session-fixation', 'Planting an ID rather than stealing one.'],
      ['mitm', 'Unencrypted traffic can expose session IDs on the network.'],
    ],
    observe: [
      'The same session from different IP addresses, user agents, or countries.',
      'Sensitive actions without recent authentication.',
      'Endpoint alerts on processes reading browser cookie stores.',
    ],
    prevent: [
      'Use HTTPS everywhere and Secure, HttpOnly cookies.',
      'Keep sessions short and require re-authentication for sensitive actions.',
      'Bind sessions to device signals or use token binding mechanisms where available.',
      'Detect and terminate sessions with suspicious changes in context.',
    ],
    myth: [
      'MFA protects against session hijacking.',
      'MFA protects login. A stolen session cookie represents a login that already passed MFA.',
    ],
    quiz: [
      [
        'Why can hijacking bypass MFA?',
        ['MFA is optional', 'The session was created after MFA succeeded', 'Cookies contain the MFA secret'],
        1,
        'The attacker reuses an already authenticated session.',
      ],
      [
        'Which control limits a stolen session’s usefulness?',
        ['Short lifetimes and re-authentication for sensitive actions', 'A bigger logo', 'Longer usernames'],
        0,
        'Limits shrink the window and protect critical actions.',
      ],
    ],
    src: ['cs-session', 'wstg-hijack', 'att-t1539', 'att-t1550'],
    viz: {
      zones: '~Attacker machine: a | Employee laptop: e | Order system: o',
      nodes: 'a=Attacker:attacker; e=Employee browser:browser; o=Order system:server; c=Context checks and re-auth:control?',
      assume: 'The theft channel is malware here. XSS and network sniffing are other channels.',
      attack: [
        ['setup', 'The employee is logged in to the order system. The browser holds the session cookie.', { hot: 'e o' }],
        ['precondition', 'Sessions last 12 hours and work from any device.', { hot: 'o', bad: 'o' }],
        ['action', 'Malware copies the session cookie and sends it out.', { m: ['e>a:!session cookie'], hot: 'a' }],
        ['flow', 'The attacker loads the cookie into their own browser.', { m: ['a>o:!requests with stolen cookie'] }],
        ['impact', 'They change a delivery address on high-value orders.', { bad: 'o', cia: 'I' }],
        ['detect', 'The session switches country and browser mid-session.', { log: 'SESSION sid=44d ua changed, geo GB->Z1, no re-auth' }],
      ],
      defense: [
        ['control', 'The server watches session context and requires fresh login for address changes.', { good: 'c' }],
        ['flow', 'The sudden change in device and location ends the session.', { m: ['a>c:!stolen cookie #x'] }],
        ['flow', 'The employee signs in again. Changes need re-authentication.', { m: ['e>c:re-auth #ok'], good: 'e' }],
        ['outcome', 'The stolen cookie becomes useless within moments.', { good: 'o', cia: 'I' }],
      ],
    },
  }),

  defineLesson({
    slug: 'cross-site-request-forgery',
    title: 'Cross-Site Request Forgery',
    cat: 'web',
    group: G5,
    level: 'Intermediate',
    aka: ['CSRF', 'XSRF', 'session riding'],
    prereq: 'Know that browsers attach cookies automatically and what the same-origin policy does.',
    needs: ['web-basics'],
    def: `Cross-site request forgery (CSRF) tricks a logged-in user’s browser into sending a state-changing request to a site where they are authenticated. The browser attaches the user’s cookies automatically, so the site thinks the user meant to do it.

The attacker cannot read the response. They only need the action to happen.`,
    scenario:
      'Corvid Couriers’ account page changes the delivery address with a simple form POST that relies only on the session cookie. A customer, still logged in, visits a forum page that contains a hidden auto-submitting form targeting Corvid.',
    conditions: [
      'The action relies only on cookies for authentication.',
      'The request has no unpredictable value the attacker cannot know, such as a CSRF token.',
      'Cookies are sent on cross-site requests. Modern browsers’ SameSite=Lax default blocks many but not all cases.',
    ],
    relations: [
      ['web-basics', 'Automatic cookie attachment is the root of CSRF.'],
      ['stored-xss', 'XSS bypasses CSRF tokens because it runs inside the origin.'],
      ['clickjacking', 'Another way to make users perform actions they did not intend.'],
    ],
    observe: [
      'State-changing requests with an Origin or Referer from another site.',
      'Missing or invalid CSRF tokens on POST requests.',
      'Users reporting changes they did not make.',
    ],
    prevent: [
      'Use synchronizer or double-submit CSRF tokens on state-changing requests, as framework defaults provide.',
      'Set SameSite on session cookies.',
      'Verify Origin or Fetch Metadata headers for sensitive actions.',
      'Never change state with GET requests.',
    ],
    myth: [
      'Using POST instead of GET prevents CSRF.',
      'Other sites can submit POST forms too. A token or origin check is needed.',
    ],
    quiz: [
      [
        'Why does CSRF work?',
        ['The attacker steals the cookie', 'The browser attaches the victim’s cookies to cross-site requests', 'The server is down'],
        1,
        'Ambient credentials are sent automatically.',
      ],
      [
        'Can the attacker read the response in a CSRF attack?',
        ['Yes', 'No, the same-origin policy stops that', 'Only for JSON'],
        1,
        'CSRF is about causing actions, not reading results.',
      ],
    ],
    src: ['cs-csrf', 'wstg-csrf', 'cwe-352', 'mdn-samesite'],
    viz: {
      zones: '~Forum site: f | Customer browser: b | Corvid account: c',
      nodes: 'f=Forum page with hidden form:attacker; b=Customer browser:browser; c=Change address endpoint:api; t=CSRF token check:control?',
      assume: 'Cookie behaviour assumes SameSite=None for illustration.',
      attack: [
        ['setup', 'The customer is logged in to Corvid in one tab.', { hot: 'b c' }],
        ['precondition', 'Changing the address needs only the session cookie, which is sent cross-site.', { hot: 'c', bad: 'c' }],
        ['action', 'In another tab, a forum page loads a hidden form aimed at Corvid.', { m: ['f>b:!hidden auto-submit form'], hot: 'f' }],
        ['flow', 'The browser sends the POST and attaches the Corvid cookie.', { m: ['b>c:!POST /address + cookie'] }],
        ['failure', 'Corvid accepts it as the customer’s own request.', { bad: 'c', cia: 'I' }],
        ['impact', 'Parcels now go to the attacker’s address.', { bad: 'b', cia: 'I' }],
        ['detect', 'The request carried an Origin header from the forum.', { log: 'API /address origin=https://forum.example status=200' }],
      ],
      defense: [
        ['control', 'State-changing requests require a secret CSRF token. Cookies are SameSite=Lax.', { good: 't' }],
        ['flow', 'The forged form lacks the token and is rejected.', { m: ['b>t:!POST /address without token #x'] }],
        ['flow', 'Real requests from Corvid’s own page include the token.', { m: ['b>c:POST + token #ok'], good: 'c' }],
        ['outcome', 'The address stays unchanged.', { good: 'b', cia: 'I' }],
      ],
    },
  }),
]
