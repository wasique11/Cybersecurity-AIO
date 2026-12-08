import { defineLesson } from '../schema'

const G1 = 'Injection into data queries'
const G2 = 'Cross-site scripting'
const G3 = 'Injection into interpreters and parsers'

export const webInjection = [
  defineLesson({
    slug: 'sql-injection',
    title: 'SQL Injection',
    cat: 'web',
    group: G1,
    level: 'Core',
    aka: ['SQLi'],
    prereq: 'Know that servers build database queries from requests.',
    needs: ['server-side-basics'],
    def: `SQL injection happens when user input is placed into a SQL query in a way that lets it change the query’s structure. Instead of being treated as a value to search for, part of the input is read as SQL.

The result depends on the query and the database account’s permissions. It can expose, change, or delete data, and in some configurations reach further.`,
    scenario:
      'Larkspur Library’s staff login page checks the username and password by building a query from the two form fields with string joining. Input containing SQL syntax can change the condition the query tests.',
    conditions: [
      'The application concatenates input into SQL text instead of using bound parameters.',
      'The database account used by the app can read or change more than the feature needs.',
      'Error messages or behaviour reveal whether the altered query ran.',
      'Stored procedures and ORMs can still be vulnerable if they build SQL from strings internally.',
    ],
    relations: [
      ['blind-sql-injection', 'The same flaw when results and errors are hidden.'],
      ['nosql-injection', 'The same idea in databases that do not use SQL.'],
      ['remote-code-execution', 'In some database configurations, SQLi can lead to command execution.'],
    ],
    observe: [
      'Database syntax errors in application logs.',
      'Input containing quote characters and SQL keywords in request logs.',
      'Queries returning far more rows than normal.',
    ],
    prevent: [
      'Use parameterized queries (prepared statements) for every query that includes input.',
      'Use allow-list validation for parts that cannot be parameterized, such as sort column names.',
      'Run the app’s database account with least privilege.',
      'Return generic errors to users and log details on the server.',
    ],
    myth: [
      'Escaping quote characters is enough to prevent SQL injection.',
      'Escaping is fragile and depends on context and database. Parameterized queries separate code from data by design.',
    ],
    quiz: [
      [
        'What is the primary defense against SQL injection?',
        ['A web application firewall', 'Parameterized queries', 'Hiding error messages'],
        1,
        'Parameters keep input as data. WAFs and hidden errors only reduce visibility.',
      ],
      [
        'Why does least privilege on the database account matter?',
        ['It prevents injection', 'It limits what an injected query can do', 'It speeds up queries'],
        1,
        'It does not fix the flaw, but it caps the impact.',
      ],
    ],
    src: ['cs-sqli', 'cs-param', 'wstg-sqli', 'cwe-89', 'top10-a05'],
    viz: {
      zones: '~Internet: a | Library web app: w | Database: d',
      nodes: 'a=Attacker browser:attacker; w=Login handler:server; d=Staff accounts table:db; p=Prepared statement:control?',
      assume: 'The input token stands for SQL syntax. No working payload is shown.',
      attack: [
        ['setup', 'The login handler checks credentials by querying the staff accounts table.', { hot: 'w d' }],
        ['precondition', 'The query is built by joining the typed username into the SQL text.', { hot: 'w', bad: 'w' }],
        ['action', 'The attacker types a username containing a quote and an always-true condition.', { m: ['a>w:!user = [quote + always-true condition]'], hot: 'a' }],
        ['flow', 'The handler pastes it into the query, changing its logic.', { m: ['w>d:!query with altered WHERE clause'] }],
        ['failure', 'The database returns the first account in the table, which is an administrator.', { m: ['d>w:row: admin'], bad: 'd', cia: 'C' }],
        ['impact', 'The attacker is logged in as admin without a password.', { m: ['w>a:!admin session'], cia: 'CI' }],
        ['detect', 'Logs show a username containing SQL syntax followed by an admin login.', { log: "WEB POST /login user contains ' and OR; login=admin ip=192.0.2.15" }],
      ],
      defense: [
        ['control', 'The query uses placeholders. Username and password travel separately as values.', { good: 'p' }],
        ['flow', 'The same input arrives, but the database compares it literally as a username.', { m: ['a>w:!user = [quote + always-true condition]', 'p>d:fixed query + value #ok'], good: 'w' }],
        ['outcome', 'No user has that strange name, so login fails normally.', { m: ['d>w:0 rows'], good: 'd', cia: 'CI' }],
        ['detect', 'A failed login with odd characters is still logged for review.', { log: 'WEB login failed user length 41 contains quotes' }],
      ],
    },
  }),

  defineLesson({
    slug: 'blind-sql-injection',
    title: 'Blind SQL Injection',
    cat: 'web',
    group: G1,
    level: 'Intermediate',
    aka: ['boolean-based blind SQLi', 'time-based blind SQLi', 'inferential SQL injection'],
    prereq: 'Understand SQL injection.',
    needs: ['sql-injection'],
    def: `Blind SQL injection is SQL injection where the application does not show query results or database errors. The attacker instead asks yes-or-no questions and infers answers from small differences, such as whether a page says "found" or "not found", or how long the response takes.

It is slower than classic SQLi but can still extract data one piece at a time.`,
    scenario:
      'Corvid Couriers’ parcel tracking page only says "Parcel found" or "No parcel". The tracking number is joined into a SQL query. By adding conditions to the tracking number, an attacker can ask the database true or false questions.',
    conditions: [
      'The same root cause as SQL injection: input concatenated into SQL.',
      'Some observable difference exists between true and false conditions: content, status code, or timing.',
      'Hiding errors does not remove the flaw. It only removes one signal.',
    ],
    relations: [
      ['sql-injection', 'Same flaw, different way of seeing the result.'],
      ['security-misconfiguration', 'Verbose errors make classic SQLi easier. Hiding them does not make blind SQLi impossible.'],
    ],
    observe: [
      'Many requests to one endpoint with small, systematic variations.',
      'Response time patterns that correlate with input.',
      'Unusually high request rates from one client on a lookup page.',
    ],
    prevent: [
      'Use parameterized queries, exactly as for SQL injection.',
      'Validate formats, such as requiring tracking numbers to match a fixed pattern.',
      'Rate-limit lookup endpoints.',
      'Use least-privilege database accounts.',
    ],
    myth: [
      'If the page shows no database output or errors, SQL injection is not possible.',
      'Attackers can infer data from yes-or-no behaviour and timing.',
    ],
    quiz: [
      [
        'What does a blind SQLi attacker observe?',
        ['Full query results', 'Differences in responses or timing that answer yes-or-no questions', 'The database password'],
        1,
        'Inference replaces direct output.',
      ],
      [
        'Does hiding error messages fix blind SQLi?',
        ['Yes', 'No, the query is still injectable', 'Only for time-based variants'],
        1,
        'Only parameterization removes the root cause.',
      ],
    ],
    src: ['cs-sqli', 'wstg-sqli', 'ps-blind-sqli', 'cwe-89'],
    viz: {
      zones: '~Internet: a | Tracking page: t | Database: d',
      nodes: 'a=Attacker script:attacker; t=Track handler:server; d=Parcels and users tables:db; v=Format check and parameters:control?',
      assume: 'Questions are shown as tokens. Real extraction needs many requests.',
      attack: [
        ['setup', 'The tracking page answers only "Parcel found" or "No parcel".', { hot: 't' }],
        ['precondition', 'The tracking number is concatenated into the SQL query.', { hot: 't', bad: 't' }],
        ['action', 'The attacker appends a condition that is true, then one that is false.', { m: ['a>t:!number + [true condition]', 'a>t:!number + [false condition]'], hot: 'a' }],
        ['flow', 'The answers differ: "found" versus "not found". The condition is being evaluated.', { m: ['t>a:found / not found'] }],
        ['action', 'Each new request asks a yes-or-no question about hidden data, such as one character of a value.', { m: ['a>t:!number + [is character 1 greater than m?]'] }],
        ['failure', 'Hundreds of answers rebuild a hidden value piece by piece.', { m: ['d>t:yes / no'], bad: 'd', cia: 'C' }],
        ['detect', 'One client sends thousands of tracking lookups with near-identical variations.', { log: 'WAF 3,912 /track requests 10 min same IP, varying suffix' }],
      ],
      defense: [
        ['control', 'Tracking numbers must match a fixed pattern, and the query uses a bound parameter.', { good: 'v' }],
        ['flow', 'Requests with extra text fail validation before reaching the database.', { m: ['a>v:!number + [condition] #x'] }],
        ['flow', 'Valid numbers are passed as values, so no condition can be added.', { m: ['v>d:parameterized lookup #ok'], good: 't' }],
        ['outcome', 'Every answer now depends only on whether that exact parcel exists.', { good: 'd', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'nosql-injection',
    title: 'NoSQL Injection',
    cat: 'web',
    group: G1,
    level: 'Intermediate',
    aka: ['MongoDB injection', 'operator injection'],
    prereq: 'Understand SQL injection and JSON request bodies.',
    needs: ['sql-injection'],
    def: `NoSQL injection affects databases that do not use SQL, such as document stores. Queries are often built from JSON objects. If an application passes user-supplied JSON straight into a query, the user can add query operators instead of plain values.

For example, where the app expects a password string, an attacker can send an object meaning "not equal to an empty string", which matches any password.`,
    scenario:
      'Halcyon Travel’s new API logs users in by passing the request body’s username and password fields directly into a document database query. The fields are expected to be strings, but nothing checks their type.',
    conditions: [
      'The app accepts structured input (objects, arrays) where it expects a simple value.',
      'That input is merged into a query object without type checks.',
      'Some databases also allow server-side JavaScript in queries, which widens the risk if enabled.',
    ],
    relations: [
      ['sql-injection', 'Same principle: input becomes query logic.'],
      ['broken-authentication', 'A common outcome is a login bypass.'],
    ],
    observe: [
      'Request bodies with objects or operator keys where strings are expected.',
      'Logins succeeding with unusual password field types.',
      'Database query logs containing operators from user input.',
    ],
    prevent: [
      'Validate input types and shapes with a schema before building queries.',
      'Cast values to the expected type, such as string.',
      'Use query builders that do not accept raw operator objects from users.',
      'Disable server-side JavaScript execution in the database if not needed.',
    ],
    myth: [
      'NoSQL databases are immune to injection because there is no SQL.',
      'The language is different, but mixing user input into query logic is still the problem.',
    ],
    quiz: [
      [
        'What is the key root cause of NoSQL operator injection?',
        ['Using JSON', 'Accepting objects with operators where a plain value was expected', 'Using a cloud database'],
        1,
        'Type confusion lets input carry query operators.',
      ],
      [
        'Which defense fits best?',
        ['Schema validation that requires password to be a string', 'Longer passwords', 'Encrypting the database'],
        0,
        'Enforcing types prevents operators from entering the query.',
      ],
    ],
    src: ['wstg-nosql', 'ps-nosql', 'cwe-943', 'cs-input', 'top10-a05'],
    viz: {
      zones: '~Internet: a | Halcyon API: h | Document database: d',
      nodes: 'a=Attacker client:attacker; h=Login route:api; d=Users collection:db; s=Schema validator:control?',
      assume: 'The operator object is described in words rather than shown as syntax.',
      attack: [
        ['setup', 'The login route receives a JSON body and queries the users collection.', { hot: 'h d' }],
        ['precondition', 'The body’s fields are copied into the query object with no type checks.', { hot: 'h', bad: 'h' }],
        ['action', 'The attacker sends a real username and, as password, an object meaning "not equal to empty".', { m: ['a>h:!password = {operator: not empty}'], hot: 'a' }],
        ['flow', 'The route merges the object into the query unchanged.', { m: ['h>d:!find user where password matches operator'] }],
        ['failure', 'Any non-empty password matches, so the user document is returned.', { m: ['d>h:user: travel-admin'], bad: 'd', cia: 'CI' }],
        ['detect', 'Request logs show a password field that is an object, not a string.', { log: 'API /login body.password type=object user=travel-admin' }],
      ],
      defense: [
        ['control', 'A schema requires both fields to be strings before any query is built.', { good: 's' }],
        ['flow', 'The object-valued password is rejected with a 400 error.', { m: ['a>s:!password = {operator} #x'] }],
        ['flow', 'Normal logins pass validation and are compared as plain values.', { m: ['s>d:string comparison #ok'], good: 'h' }],
        ['outcome', 'The bypass no longer works.', { good: 'd', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'reflected-xss',
    title: 'Reflected Cross-Site Scripting',
    cat: 'web',
    group: G2,
    level: 'Core',
    aka: ['reflected XSS', 'non-persistent XSS'],
    prereq: 'Know origins, cookies, and how HTML is built.',
    needs: ['web-basics'],
    def: `Cross-site scripting (XSS) is when an attacker gets their script to run in another user’s browser inside a trusted site’s origin. In reflected XSS, the script comes from the current request, often a link, and the server copies it into the response page without encoding it.

The script then runs with the site’s privileges: it can read the page, act as the user, and send data elsewhere.`,
    scenario:
      'Marigold Market’s search page shows "Results for" followed by whatever was in the search parameter, inserted into the HTML as is. An attacker sends customers a link whose search parameter contains script.',
    conditions: [
      'Input from the request is written into HTML without context-appropriate output encoding.',
      'The victim must open a crafted link or be redirected to it.',
      'Defenses such as HttpOnly cookies, Content Security Policy, and framework auto-escaping reduce or block impact.',
    ],
    relations: [
      ['stored-xss', 'The script is saved and served to many users instead of reflected once.'],
      ['dom-xss', 'The unsafe insertion happens in browser JavaScript, not on the server.'],
      ['session-hijacking', 'Reading session data is one possible XSS impact.'],
    ],
    observe: [
      'Request parameters containing HTML tags or script-like content.',
      'Content Security Policy violation reports.',
      'Links shared externally that contain encoded markup.',
    ],
    prevent: [
      'Encode output for its context: HTML body, attribute, JavaScript, or URL.',
      'Use templating frameworks with auto-escaping, and avoid bypassing them.',
      'Add a strict Content Security Policy as defense in depth.',
      'Set session cookies HttpOnly.',
    ],
    myth: [
      'Input validation alone prevents XSS.',
      'Validation helps, but correct output encoding for the exact context where data is placed is the core defense.',
    ],
    quiz: [
      [
        'What makes XSS "reflected"?',
        ['The script is stored in a database', 'The script comes from the current request and is echoed in the response', 'The script runs on the server'],
        1,
        'It is reflected back immediately, usually via a crafted link.',
      ],
      [
        'Which is the core defense?',
        ['Context-aware output encoding', 'HTTPS', 'Longer session IDs'],
        0,
        'Encoding ensures input is displayed as text, not interpreted as markup.',
      ],
    ],
    src: ['cs-xss', 'wstg-rxss', 'cwe-79', 'mdn-csp', 'top10-a05'],
    viz: {
      zones: '~Attacker: a | Customer browser: b | Marigold server: s',
      nodes: 'a=Attacker:attacker; b=Customer browser:browser; s=Search page:server; e=Output encoding:control?',
      assume: 'The script is shown as a token. Its effect is represented, not implemented.',
      attack: [
        ['setup', 'The search page echoes the search term back into the HTML.', { hot: 's' }],
        ['precondition', 'The term is inserted without HTML encoding.', { hot: 's', bad: 's' }],
        ['action', 'The attacker sends a customer a link whose search term contains script.', { m: ['a>b:!link with script in ?q='], hot: 'a' }],
        ['flow', 'The customer clicks. The browser requests the page with that term.', { m: ['b>s:GET /search?q=[script]'] }],
        ['failure', 'The server places the script in the page, and the browser runs it as Marigold’s own code.', { m: ['s>b:!page containing script'], bad: 'b', cia: 'CI' }],
        ['impact', 'The script reads the page and sends the customer’s data to the attacker.', { m: ['b>a:!account details'], cia: 'C' }],
        ['detect', 'CSP reports and access logs show the encoded markup in the search parameter.', { log: 'CSP violation inline-script /search?q=%3C… referrer=mail' }],
      ],
      defense: [
        ['control', 'The template HTML-encodes the term. A strict CSP blocks inline scripts.', { good: 'e' }],
        ['flow', 'The same link arrives, but the term is displayed as harmless text.', { m: ['b>s:GET /search?q=[script]', 'e>b:encoded text #ok'], good: 's' }],
        ['outcome', 'Nothing executes. The customer sees "Results for" followed by odd characters.', { good: 'b', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'stored-xss',
    title: 'Stored Cross-Site Scripting',
    cat: 'web',
    group: G2,
    level: 'Core',
    aka: ['stored XSS', 'persistent XSS'],
    prereq: 'Understand reflected XSS.',
    needs: ['reflected-xss'],
    def: `Stored XSS happens when an attacker’s script is saved by the application, for example in a comment or profile, and later served to other users without encoding. Every visitor who views that content runs the script.

It needs no crafted link, and it often reaches more privileged users, such as moderators reviewing content.`,
    scenario:
      'Quillfeather Books lets customers post reviews. Reviews are saved as entered and displayed as HTML. A staff moderator opens the review queue while signed in to the admin site.',
    conditions: [
      'User content is stored and later rendered as HTML without encoding or sanitising.',
      'Rich text features that allow some HTML need a well-maintained sanitiser.',
      'Admin or moderation views often render the same content in a more privileged context.',
    ],
    relations: [
      ['reflected-xss', 'Same mechanism, but delivered by a link instead of storage.'],
      ['cross-site-request-forgery', 'XSS can perform actions that CSRF tokens would otherwise prevent, because it runs inside the origin.'],
    ],
    observe: [
      'Stored records containing markup or script-like content.',
      'CSP violation reports from admin pages.',
      'Admin actions performed in unusual sequences right after viewing content.',
    ],
    prevent: [
      'Encode on output everywhere user content is shown, including admin views.',
      'If HTML must be allowed, sanitise with a maintained library and a strict allow-list.',
      'Use a strict CSP and Trusted Types where supported.',
      'Validate content on input as an extra layer.',
    ],
    myth: [
      'We sanitise input when it is saved, so display is safe.',
      'Data may arrive through other paths or be rendered in new contexts later. Encode at the point of output.',
    ],
    quiz: [
      [
        'Why is stored XSS often more severe than reflected XSS?',
        ['It is harder to find', 'It runs for every viewer, including privileged staff, without a crafted link', 'It works without JavaScript'],
        1,
        'Persistence widens the audience and removes the need to lure each victim.',
      ],
      [
        'Where should encoding happen?',
        ['Only when data is saved', 'When data is output into a page, for that page context', 'Only in the browser extension'],
        1,
        'Output encoding matches the exact context where data is used.',
      ],
    ],
    src: ['cs-xss', 'wstg-sxss', 'cwe-79', 'mdn-trustedtypes'],
    viz: {
      zones: '~Customer side: a | Quillfeather app: r d | Staff: m',
      nodes: 'a=Attacker account:attacker; r=Reviews feature:server; d=Reviews table:db; m=Moderator browser:browser; e=Encoding and CSP:control?',
      assume: 'The stored script is a token. The admin action is representative.',
      attack: [
        ['setup', 'Reviews are stored and later shown to customers and to moderators.', { hot: 'r d' }],
        ['precondition', 'Review text is rendered as raw HTML in the moderation queue.', { hot: 'r', bad: 'r' }],
        ['action', 'The attacker posts a review containing script.', { m: ['a>r:!review with script'], hot: 'a' }],
        ['flow', 'The review is saved exactly as written.', { m: ['r>d:!store review'] }],
        ['failure', 'A moderator opens the queue. The script runs in the admin origin.', { m: ['d>m:!queue page with script'], bad: 'm', cia: 'CI' }],
        ['impact', 'The script silently uses the moderator’s session to promote the attacker’s account.', { m: ['m>r:!admin action as moderator'], bad: 'd', cia: 'I' }],
        ['detect', 'An audit log shows a role change made seconds after the moderator opened the queue.', { log: 'AUDIT role=moderator granted to a.vale by m.chen 0.8s after view' }],
      ],
      defense: [
        ['control', 'All review text is encoded when displayed. A strict CSP forbids inline scripts.', { good: 'e' }],
        ['flow', 'The stored review renders as visible text in the queue.', { m: ['d>e:review text', 'e>m:encoded text #ok'], good: 'm' }],
        ['outcome', 'The moderator sees the odd review and deletes it. No action is taken in their name.', { good: 'r d', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'dom-xss',
    title: 'DOM-Based Cross-Site Scripting',
    cat: 'web',
    group: G2,
    level: 'Intermediate',
    aka: ['DOM XSS', 'client-side XSS'],
    prereq: 'Understand reflected XSS and basic JavaScript.',
    needs: ['reflected-xss'],
    def: `DOM-based XSS happens entirely in the browser. Page JavaScript reads attacker-influenced data from a source, such as the URL fragment, and writes it to a dangerous sink, such as innerHTML, which parses it as HTML.

The server may never see the malicious data, so server-side encoding and logs can miss it.`,
    scenario:
      'Fernhill School’s portal shows a welcome banner using a name taken from the URL fragment (the part after #) and inserts it with innerHTML. A crafted link puts script in the fragment.',
    conditions: [
      'Page code reads from an attacker-controllable source, such as location.hash, location.search, or postMessage data.',
      'It writes that data to a sink that interprets HTML or code, such as innerHTML, document.write, or eval.',
      'Fragments are not sent to the server, so server logs show nothing unusual.',
    ],
    relations: [
      ['reflected-xss', 'Similar effect, but the unsafe insertion is done by browser code.'],
      ['open-redirect', 'Writing URL data to location is a related client-side sink.'],
    ],
    observe: [
      'CSP and Trusted Types violation reports from the browser.',
      'Code review findings of innerHTML or eval with URL data.',
      'Few or no server-side traces, which is why browser reporting matters.',
    ],
    prevent: [
      'Use safe sinks such as textContent instead of innerHTML.',
      'Enforce Trusted Types so dangerous sinks only accept vetted values.',
      'Validate and encode data read from URLs and messages.',
      'Use a strict CSP with reporting.',
    ],
    myth: [
      'Our server encodes everything, so XSS is impossible.',
      'DOM XSS is created by client-side code after the response arrives. Server encoding does not touch it.',
    ],
    quiz: [
      [
        'Which is a dangerous sink?',
        ['textContent', 'innerHTML', 'console.log'],
        1,
        'innerHTML parses its value as HTML.',
      ],
      [
        'Why might server logs not show DOM XSS?',
        ['Logs are disabled', 'The URL fragment after # is not sent to the server', 'DOM XSS uses UDP'],
        1,
        'Fragments stay in the browser.',
      ],
    ],
    src: ['cs-domxss', 'wstg-domxss', 'cwe-79', 'mdn-trustedtypes'],
    viz: {
      zones: '~Attacker: a | Student browser: u j | Fernhill server: s',
      nodes: 'a=Attacker link:attacker; u=Address bar fragment:browser; j=Banner script:browser; s=Portal server:server; t=Trusted Types and textContent:control?',
      assume: 'The fragment content is a token. The server is shown to emphasise that it is bypassed.',
      attack: [
        ['setup', 'The portal page loads a script that personalises a banner from the URL.', { hot: 'j' }],
        ['precondition', 'The banner script copies the fragment into innerHTML.', { hot: 'j', bad: 'j' }],
        ['action', 'A link puts script in the fragment after #.', { m: ['a>u:!link #name=[script]'], hot: 'a' }],
        ['flow', 'The browser requests the page. The fragment is never sent to the server.', { m: ['u>s:GET /portal (no fragment)'] }],
        ['failure', 'The banner script reads the fragment and writes it as HTML. The script runs.', { m: ['u>j:!fragment to innerHTML'], bad: 'u', cia: 'CI' }],
        ['detect', 'Only the browser sees it. A CSP report is the main signal.', { log: 'CSP report blocked-uri=inline source=banner.js line 14' }],
      ],
      defense: [
        ['control', 'The banner uses textContent, and Trusted Types blocks raw strings in HTML sinks.', { good: 't' }],
        ['flow', 'The fragment is shown as plain text.', { m: ['u>t:fragment value', 't>j:text only #ok'], good: 'j' }],
        ['outcome', 'Nothing runs. Any attempt to use innerHTML with a raw string throws an error and reports it.', { good: 'u', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'os-command-injection',
    title: 'OS Command Injection',
    cat: 'web',
    group: G3,
    level: 'Core',
    aka: ['shell injection', 'command injection'],
    prereq: 'Know processes and interpreters.',
    needs: ['server-side-basics', 'devices-os-processes'],
    def: `OS command injection happens when an application builds an operating system command from user input and runs it through a shell. Shell metacharacters in the input can end the intended command and start another.

The new command runs with the application’s operating system privileges.`,
    scenario:
      'A network status page at Brightmoor Bank’s internal portal lets staff check whether a host responds. It runs a ping command with the typed host name appended, through a shell.',
    conditions: [
      'Input is concatenated into a command string executed by a shell.',
      'The shell interprets separators and substitutions in the input.',
      'The process has permissions that make extra commands harmful.',
    ],
    relations: [
      ['remote-code-execution', 'Command injection is one of the most direct routes to RCE.'],
      ['server-side-template-injection', 'Another interpreter that can be steered by input.'],
    ],
    observe: [
      'Web server processes spawning unexpected child processes.',
      'Input containing shell separators in request logs.',
      'Outbound connections from web servers to unknown hosts.',
    ],
    prevent: [
      'Avoid calling OS commands. Use a library function for the task instead.',
      'If you must, pass arguments as a list to an API that does not invoke a shell.',
      'Validate input against a strict allow-list, such as a hostname pattern.',
      'Run the application as a low-privilege user in a restricted environment.',
    ],
    myth: [
      'Blocking a few dangerous characters is enough.',
      'Shells have many ways to separate or substitute commands. Avoiding the shell entirely is far more reliable.',
    ],
    quiz: [
      [
        'What is the most robust fix?',
        ['Escape semicolons', 'Use a library function or pass arguments without a shell', 'Hide the page from search engines'],
        1,
        'Removing the shell removes command parsing of input.',
      ],
      [
        'Injected commands run with whose privileges?',
        ['The attacker’s own', 'The application process’s OS account', 'The database administrator'],
        1,
        'Processes inherit the identity of the account running them.',
      ],
    ],
    src: ['cs-oscmd', 'wstg-cmd', 'cwe-78', 'top10-a05'],
    viz: {
      zones: '~User input: a | Status page: w | Server OS: o',
      nodes: 'a=User with host field:attacker; w=Ping handler:server; o=Shell and OS:device; l=Argument list, no shell:control?',
      assume: 'Separators and commands are shown as labels, not real syntax.',
      attack: [
        ['setup', 'The handler runs a ping to the host name typed into a form.', { hot: 'w' }],
        ['precondition', 'It builds one command string and passes it to a shell.', { hot: 'w', bad: 'w' }],
        ['action', 'The input contains a host, a command separator, and a second command.', { m: ['a>w:!host + [separator] + [second command]'], hot: 'a' }],
        ['flow', 'The handler passes the whole string to the shell.', { m: ['w>o:!"ping " + input'] }],
        ['failure', 'The shell runs ping, then runs the second command.', { bad: 'o', cia: 'CIA' }],
        ['impact', 'The second command reads server files with the web app’s rights.', { m: ['o>a:!file contents'], cia: 'C' }],
        ['detect', 'Process logs show the web app user starting an unexpected program after ping.', { log: 'AUDIT uid=www child=ping then child=cat parent=portal' }],
      ],
      defense: [
        ['control', 'The host is validated as a hostname and passed as a single argument with no shell.', { good: 'l' }],
        ['flow', 'Input with extra characters fails the hostname pattern.', { m: ['a>l:!host + [separator] #x'] }],
        ['flow', 'Valid hosts are passed as data to the ping program directly.', { m: ['l>o:exec ping [host] #ok'], good: 'w' }],
        ['outcome', 'Only ping ever runs.', { good: 'o', cia: 'CIA' }],
      ],
    },
  }),

  defineLesson({
    slug: 'server-side-template-injection',
    title: 'Server-Side Template Injection',
    cat: 'web',
    group: G3,
    level: 'Intermediate',
    aka: ['SSTI', 'template injection'],
    prereq: 'Understand command injection and how pages are built from templates.',
    needs: ['os-command-injection'],
    def: `Template engines build pages by filling placeholders in a template with data. Server-side template injection (SSTI) happens when user input becomes part of the template itself, not just the data. The engine then evaluates the input as template code.

Depending on the engine and its sandboxing, impact ranges from reading data to running code on the server.`,
    scenario:
      'Halcyon Travel lets marketing staff customise confirmation emails. A customer’s "name on booking" field is concatenated into the email template string before rendering, so template syntax in the name is evaluated.',
    conditions: [
      'Input is inserted into a template’s source, instead of passed as a variable.',
      'The template engine allows expressions that reach sensitive objects.',
      'The engine is not sandboxed, or its sandbox can be escaped.',
    ],
    relations: [
      ['reflected-xss', 'Template syntax in output can look like XSS at first, but SSTI runs on the server.'],
      ['remote-code-execution', 'SSTI in many engines can lead to RCE.'],
    ],
    observe: [
      'Template syntax characters in user fields.',
      'Template rendering errors in logs.',
      'Emails or pages showing computed values where text was expected.',
    ],
    prevent: [
      'Never build template source from user input. Pass input as data variables.',
      'Use logic-less or sandboxed templates for user-editable templates.',
      'Restrict who can edit templates and review changes.',
      'Run rendering with least privilege.',
    ],
    myth: [
      'Templates escape output, so template injection is not possible.',
      'Escaping protects variables. SSTI happens when input becomes the template code itself.',
    ],
    quiz: [
      [
        'What is the difference between safe template use and SSTI?',
        ['SSTI uses older engines', 'Safe use passes input as data; SSTI places input into template source', 'There is no difference'],
        1,
        'The boundary between template code and data is the issue.',
      ],
      [
        'Why can SSTI lead to code execution?',
        ['Templates run in the browser', 'Template expressions may access server objects and functions', 'Emails are executable'],
        1,
        'Powerful engines expose server-side capabilities.',
      ],
    ],
    src: ['wstg-ssti', 'ps-ssti', 'cwe-1336', 'cs-injection'],
    viz: {
      zones: '~Customer: a | Halcyon booking app: b t | Mail: m',
      nodes: 'a=Customer form:attacker; b=Booking service:server; t=Template engine:service; m=Confirmation email:mail; v=Variables only:control?',
      assume: 'Template syntax is described, not shown. Engines differ in what expressions can reach.',
      attack: [
        ['setup', 'Confirmation emails are rendered by a template engine.', { hot: 't' }],
        ['precondition', 'The customer’s name is pasted into the template text before rendering.', { hot: 'b', bad: 'b' }],
        ['action', 'The name field contains a template expression instead of a name.', { m: ['a>b:!name = [template expression]'], hot: 'a' }],
        ['flow', 'The service builds the template and hands it to the engine.', { m: ['b>t:!template + expression'] }],
        ['failure', 'The engine evaluates the expression on the server.', { bad: 't', cia: 'CI' }],
        ['impact', 'The rendered email reveals server configuration values.', { m: ['t>m:!email with config values'], cia: 'C' }],
        ['detect', 'Email output contains values that never belong in a booking confirmation.', { log: 'MAIL QA confirmation 7731 contains env var names' }],
      ],
      defense: [
        ['control', 'The template is fixed. The name is passed as a variable and escaped.', { good: 'v' }],
        ['flow', 'The engine treats the expression as plain text inside the name variable.', { m: ['b>v:name as data', 'v>t:render fixed template #ok'], good: 't' }],
        ['outcome', 'The email shows the odd name literally. Nothing is evaluated.', { good: 'm', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'xxe',
    title: 'XML External Entity Injection',
    cat: 'web',
    group: G3,
    level: 'Intermediate',
    aka: ['XXE'],
    prereq: 'Know that servers parse structured input like XML.',
    needs: ['server-side-basics'],
    def: `XML can define entities, which are named shortcuts. External entities tell the parser to fetch content from a file path or URL. If an application parses attacker-supplied XML with external entities enabled, the attacker can make the server read local files or contact internal systems.

Modern parsers often disable this by default, but many older or misconfigured ones still allow it.`,
    scenario:
      'Corvid Couriers accepts shipping manifests from partners as XML uploads. The parser is an older library with external entity resolution and DTD processing enabled.',
    conditions: [
      'The application parses XML from an untrusted source.',
      'The parser processes document type definitions (DTDs) and resolves external entities.',
      'The parsed values are reflected back, or the server can be made to send them elsewhere.',
      'File formats built on XML, such as some office documents and SVG, can carry the same risk.',
    ],
    relations: [
      ['ssrf', 'XXE can make the server send requests to internal addresses.'],
      ['path-traversal', 'Both can end with the server reading files it should not.'],
    ],
    observe: [
      'XML uploads containing DOCTYPE declarations.',
      'Parser errors mentioning entities.',
      'File reads or outbound requests during XML parsing.',
    ],
    prevent: [
      'Disable DTD processing and external entity resolution in the XML parser.',
      'Prefer simpler formats such as JSON when XML is not required.',
      'Keep XML libraries updated.',
      'Validate uploads against a schema.',
    ],
    myth: [
      'XXE only affects old systems.',
      'Defaults vary by library and version, and configuration can re-enable entity processing. Check each parser.',
    ],
    quiz: [
      [
        'What is the most effective XXE defense?',
        ['Disabling DTDs and external entities in the parser', 'Encrypting XML files', 'Renaming .xml to .txt'],
        0,
        'Without entity resolution, references cannot fetch content.',
      ],
      [
        'Which file types might carry XXE?',
        ['Only .xml', 'Formats built on XML, such as SVG and some office documents', 'JPEG images'],
        1,
        'Anything parsed as XML can be affected.',
      ],
    ],
    src: ['cs-xxe', 'wstg-xml', 'cwe-611', 'ps-xxe', 'w3c-xml'],
    viz: {
      zones: '~Partner upload: a | Manifest service: p | Server files: f',
      nodes: 'a=Uploaded manifest:attacker; p=XML parser:service; f=Local config file:file; h=Hardened parser settings:control?',
      assume: 'The entity declaration is represented as a token.',
      attack: [
        ['setup', 'Partners upload XML manifests, and the service parses them.', { hot: 'p' }],
        ['precondition', 'The parser resolves external entities and processes DTDs.', { hot: 'p', bad: 'p' }],
        ['action', 'A manifest declares an entity pointing at a local file and uses it in a field.', { m: ['a>p:!DOCTYPE + external entity -> local file'], hot: 'a' }],
        ['flow', 'While parsing, the parser opens the referenced file.', { m: ['p>f:!read file'] }],
        ['failure', 'The file contents are placed into the manifest field.', { m: ['f>p:file contents'], bad: 'f', cia: 'C' }],
        ['impact', 'The service echoes the field in its validation report back to the uploader.', { m: ['p>a:!report with file contents'], cia: 'C' }],
        ['detect', 'Parser logs show an entity resolved to a local path.', { log: 'XML entity resolved file:///etc/... during manifest 0193' }],
      ],
      defense: [
        ['control', 'DTD processing and external entities are disabled in the parser configuration.', { good: 'h' }],
        ['flow', 'The manifest with a DOCTYPE is rejected.', { m: ['a>h:!DOCTYPE + entity #x'] }],
        ['outcome', 'The file is never opened. Only well-formed manifests without DTDs are accepted.', { good: 'p f', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'ldap-injection',
    title: 'LDAP Injection',
    cat: 'web',
    group: G3,
    level: 'Intermediate',
    aka: ['directory injection'],
    prereq: 'Understand SQL injection and what a directory service is.',
    needs: ['sql-injection'],
    def: `LDAP is a protocol for querying directory services, which store users, groups, and attributes. Applications search the directory using filter strings. LDAP injection happens when user input is placed into a filter without escaping special characters, changing what the filter matches.

It can bypass logins that use LDAP lookups or reveal directory entries.`,
    scenario:
      'Fernhill School’s staff phone book searches the school directory with a filter built from the typed name. Special filter characters in the input are not escaped.',
    conditions: [
      'Input is concatenated into LDAP search filters.',
      'Filter metacharacters such as parentheses and wildcards are not escaped per RFC 4515.',
      'The service account used for searches can read more attributes than needed.',
    ],
    relations: [
      ['sql-injection', 'Same pattern in a different query language.'],
      ['xpath-injection', 'Another query language for structured data.'],
    ],
    observe: [
      'Search inputs with parentheses, asterisks, or ampersands.',
      'Directory queries returning unusually large result sets.',
      'Login lookups that succeed with odd usernames.',
    ],
    prevent: [
      'Escape input using LDAP filter escaping functions for the library in use.',
      'Validate input with an allow-list, such as letters and spaces for names.',
      'Bind the application to the directory with a least-privilege account.',
      'Limit which attributes are returned.',
    ],
    myth: [
      'Directories are internal, so injection there is low risk.',
      'Directories hold identities and group memberships, which are central to access control.',
    ],
    quiz: [
      [
        'Which standard defines LDAP search filter syntax?',
        ['RFC 4515', 'RFC 6265', 'RFC 1035'],
        0,
        'RFC 4515 specifies the string representation of LDAP filters.',
      ],
      [
        'What should a name search accept?',
        ['Any characters', 'An allow-listed set such as letters, spaces, and hyphens, then escaped', 'Only asterisks'],
        1,
        'Allow-listing plus escaping limits filter manipulation.',
      ],
    ],
    src: ['cs-ldap', 'wstg-ldap', 'cwe-90', 'rfc4515'],
    viz: {
      zones: '~Visitor: a | Phone book app: p | Directory: d',
      nodes: 'a=Search box user:attacker; p=Search handler:server; d=School directory:directory; e=Filter escaping:control?',
      assume: 'Filter syntax is described in words.',
      attack: [
        ['setup', 'The phone book searches the directory for staff names.', { hot: 'p d' }],
        ['precondition', 'The search filter is built by joining the typed text.', { hot: 'p', bad: 'p' }],
        ['action', 'The input closes the name condition and adds a wildcard condition.', { m: ['a>p:!name = [close + wildcard clause]'], hot: 'a' }],
        ['flow', 'The handler sends the altered filter.', { m: ['p>d:!filter matches every entry'] }],
        ['failure', 'The directory returns all entries, including hidden attributes the account can read.', { m: ['d>p:all staff + attributes'], bad: 'd', cia: 'C' }],
        ['impact', 'The page lists personal details for every staff member.', { m: ['p>a:!full directory'], cia: 'C' }],
        ['detect', 'A single search returned thousands of entries.', { log: 'LDAP search returned 2,140 entries (typical < 5)' }],
      ],
      defense: [
        ['control', 'Input is limited to name characters and escaped with the library’s filter-escaping function.', { good: 'e' }],
        ['flow', 'Special characters are treated as literal text.', { m: ['a>e:!name = [close + wildcard clause]', 'e>d:escaped literal #ok'], good: 'p' }],
        ['outcome', 'No staff member has that name. The result is empty.', { good: 'd', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'xpath-injection',
    title: 'XPath Injection',
    cat: 'web',
    group: G3,
    level: 'Intermediate',
    aka: ['XML query injection'],
    prereq: 'Understand SQL injection and basic XML.',
    needs: ['xxe', 'sql-injection'],
    def: `XPath is a language for selecting parts of an XML document. Some applications store users or settings in XML and look them up with XPath expressions built from input. XPath injection lets input change the expression, for example to match any user.

XPath has no built-in access control within a document, so a successful injection can often reach the whole document.`,
    scenario:
      'A legacy partner portal at Corvid Couriers stores partner accounts in an XML file and checks logins with an XPath expression built from the username and password fields.',
    conditions: [
      'Input is concatenated into an XPath expression.',
      'Quotes or operators in the input are not escaped and no parameterized XPath API is used.',
      'The XML document contains sensitive data alongside what the query needs.',
    ],
    relations: [
      ['sql-injection', 'Same logic flaw in another query language.'],
      ['ldap-injection', 'Both affect structured lookups used for authentication.'],
      ['xxe', 'Both involve XML, but XXE abuses the parser while XPath injection abuses the query.'],
    ],
    observe: [
      'Login inputs containing quotes and boolean operators.',
      'XPath evaluation errors in logs.',
      'Successful logins with malformed usernames.',
    ],
    prevent: [
      'Use parameterized XPath (variable binding) where the library supports it.',
      'Escape quotes and validate input against strict patterns.',
      'Move credentials out of XML files into a proper identity store.',
      'Hash passwords, so a matched node reveals no secret.',
    ],
    myth: [
      'XML files are just data, so there is nothing to inject into.',
      'The query language that reads them can be manipulated just like SQL.',
    ],
    quiz: [
      [
        'Why can XPath injection expose an entire document?',
        ['XPath encrypts nodes', 'XPath has no per-node access control within a document', 'XML is always public'],
        1,
        'An altered expression can select any node.',
      ],
      [
        'Which fix is strongest?',
        ['Variable binding in the XPath API', 'Uppercasing input', 'Moving the XML file to a new folder'],
        0,
        'Binding keeps input as data.',
      ],
    ],
    src: ['wstg-xpath', 'cwe-643', 'cs-injection', 'w3c-xpath'],
    viz: {
      zones: '~Partner: a | Legacy portal: p | XML account file: x',
      nodes: 'a=Login form user:attacker; p=XPath login check:server; x=partners.xml:file; b=Bound XPath variables:control?',
      assume: 'Expression syntax is represented in words.',
      attack: [
        ['setup', 'Partner logins are checked against an XML file using XPath.', { hot: 'p x' }],
        ['precondition', 'The expression is built by joining the typed username and password.', { hot: 'p', bad: 'p' }],
        ['action', 'The username closes the quoted value and adds an always-true clause.', { m: ['a>p:!user = [quote + or true]'], hot: 'a' }],
        ['flow', 'The altered expression is evaluated against the file.', { m: ['p>x:!select partner where [always true]'] }],
        ['failure', 'The first partner node matches and the login succeeds.', { m: ['x>p:partner node 1'], bad: 'x', cia: 'CI' }],
        ['detect', 'A login succeeded with a username containing quotes.', { log: "PORTAL login ok user contains ' and or" }],
      ],
      defense: [
        ['control', 'The expression uses bound variables for username and password.', { good: 'b' }],
        ['flow', 'The odd username is compared as a literal string.', { m: ['a>b:!user = [quote + or true]', 'b>x:bound lookup #ok'], good: 'p' }],
        ['outcome', 'No partner matches and the login fails.', { good: 'x', cia: 'CI' }],
      ],
    },
  }),
]
