import { defineLesson } from '../schema'

const G7 = 'Protocol, caching, and domains'

export const webProtocol = [
  defineLesson({
    slug: 'cors-misconfiguration',
    title: 'CORS Misconfiguration',
    cat: 'web',
    group: G7,
    level: 'Intermediate',
    aka: ['cross-origin resource sharing', 'Access-Control-Allow-Origin'],
    prereq: 'Know the same-origin policy.',
    needs: ['web-basics'],
    def: `Cross-Origin Resource Sharing (CORS) lets a server tell browsers which other origins may read its responses. It is an intentional relaxation of the same-origin policy.

A misconfiguration grants that permission too widely. The classic case is reflecting any Origin header back as allowed while also allowing credentials, so any website can read logged-in users’ data.`,
    scenario:
      'Juniper Health’s patient API needs to be read by its own app at app.juniper.example. To save time, a developer configures the API to echo back whatever Origin header arrives and to allow credentials.',
    conditions: [
      'The server allows an untrusted origin, for example by reflecting the Origin header or trusting the "null" origin.',
      'Credentials are allowed, so the browser sends cookies and exposes the response.',
      'The victim is logged in and visits the attacker’s page.',
      'Wildcard "*" cannot be combined with credentials in browsers, which is why reflection is the common mistake.',
    ],
    relations: [
      ['web-basics', 'CORS modifies the same-origin policy introduced there.'],
      ['cross-site-request-forgery', 'CSRF sends requests blind. A CORS mistake also lets the attacker read responses.'],
    ],
    observe: [
      'API responses with Access-Control-Allow-Origin values from unknown domains.',
      'Cross-origin requests with credentials from unexpected origins.',
      'Configuration that echoes the request Origin.',
    ],
    prevent: [
      'Allow-list exact trusted origins on the server.',
      'Only allow credentials when strictly needed, and never with reflected origins.',
      'Do not trust the "null" origin.',
      'Test CORS responses with unexpected Origin headers in CI.',
    ],
    myth: [
      'CORS is a security feature that protects my API.',
      'CORS only relaxes browser restrictions. It never adds protection. Server-side authorization still decides who gets data.',
    ],
    quiz: [
      [
        'Which configuration is dangerous?',
        ['Allow-Origin set to one exact trusted origin', 'Reflecting any Origin with Allow-Credentials true', 'No CORS headers at all'],
        1,
        'It lets any site read authenticated responses.',
      ],
      [
        'Does CORS stop non-browser clients from calling your API?',
        ['Yes', 'No, CORS is enforced by browsers only', 'Only with HTTPS'],
        1,
        'Scripts and servers ignore CORS. Server-side auth is still required.',
      ],
    ],
    src: ['cs-headers', 'wstg-cors', 'cwe-942', 'mdn-cors', 'whatwg-fetch', 'ps-cors'],
    viz: {
      zones: '~Attacker site: e | Patient browser: b | Juniper API: j',
      nodes: 'e=Attacker page script:attacker; b=Patient browser:browser; j=Patient API:api; o=Exact origin allow-list:control?',
      assume: 'The patient is logged in with a cookie-based session.',
      attack: [
        ['setup', 'The patient is logged in to Juniper’s app, which reads the API cross-origin.', { hot: 'b j' }],
        ['precondition', 'The API echoes any Origin and allows credentials.', { hot: 'j', bad: 'j' }],
        ['action', 'The patient visits a page whose script calls the API with credentials.', { m: ['e>b:!fetch API with credentials'], hot: 'e' }],
        ['flow', 'The browser sends the request with the patient’s cookie.', { m: ['b>j:GET /records + cookie, Origin: attacker'] }],
        ['failure', 'The API replies allowing the attacker origin, so the browser lets the script read it.', { m: ['j>b:Allow-Origin: attacker, credentials'], bad: 'b', cia: 'C' }],
        ['impact', 'The script sends the records to the attacker.', { m: ['b>e:!patient records'], cia: 'C' }],
        ['detect', 'API logs show credentialed requests with an unknown Origin and success.', { log: 'API /records origin=https://evil.example acao=reflected 200' }],
      ],
      defense: [
        ['control', 'The API allows only app.juniper.example.', { good: 'o' }],
        ['flow', 'The request from another origin gets no CORS allowance.', { m: ['b>o:!Origin: attacker #x'] }],
        ['flow', 'The browser blocks the script from reading the response.', { good: 'b' }],
        ['outcome', 'Records are readable only by Juniper’s own app.', { good: 'j', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'http-parameter-pollution',
    title: 'HTTP Parameter Pollution',
    cat: 'web',
    group: G7,
    level: 'Intermediate',
    aka: ['HPP', 'duplicate parameters'],
    prereq: 'Know HTTP requests and query parameters.',
    needs: ['web-basics'],
    def: `HTTP parameter pollution (HPP) uses repeated parameters with the same name, such as two "amount" values in one request. There is no single rule for which value wins: some frameworks take the first, some the last, some join them.

When two components in a chain pick different values, a check in one can approve a value that is never actually used.`,
    scenario:
      'Brightmoor Bank’s transfer request passes through a validation gateway that reads the first "to" parameter, then reaches a back-end service that reads the last. A request with two "to" values passes validation for one account and pays another.',
    conditions: [
      'The same request is parsed by two or more components.',
      'They handle duplicate parameter names differently.',
      'Security decisions in one component rely on its interpretation while another acts on a different value.',
    ],
    relations: [
      ['http-request-smuggling', 'A similar disagreement between components, at the level of whole requests.'],
      ['business-logic-flaws', 'HPP often bypasses business rules.'],
    ],
    observe: [
      'Requests with duplicated parameter names.',
      'Mismatches between values logged at the gateway and at the back end.',
      'Transactions where the validated and executed values differ.',
    ],
    prevent: [
      'Reject requests with unexpected duplicate parameters.',
      'Parse once and pass a canonical, structured object downstream.',
      'Re-validate at the component that performs the action.',
      'Use consistent parsing libraries across the chain.',
    ],
    myth: [
      'Duplicate parameters are just ignored.',
      'Different software picks different values. That inconsistency is the vulnerability.',
    ],
    quiz: [
      [
        'Why is HPP possible?',
        ['HTTP forbids duplicates', 'Components disagree about which duplicate value to use', 'Browsers encrypt parameters'],
        1,
        'Inconsistent interpretation is the root cause.',
      ],
      [
        'Which fix is most robust?',
        ['Validate only at the gateway', 'Reject duplicates and re-validate where the action happens', 'Use longer parameter names'],
        1,
        'Removing ambiguity and checking at the point of use closes the gap.',
      ],
    ],
    src: ['wstg-hpp', 'cwe-235', 'cs-input', 'rfc3986'],
    viz: {
      zones: '~Customer: a | Bank edge: g | Transfer service: t',
      nodes: 'a=Customer client:attacker; g=Validation gateway (first value):proxy; t=Transfer service (last value):service; r=Reject duplicates, recheck at service:control?',
      assume: 'Which value each component chooses is illustrative. Real behaviour depends on the frameworks used.',
      attack: [
        ['setup', 'Transfers pass through a gateway that checks the destination, then a transfer service.', { hot: 'g t' }],
        ['precondition', 'The gateway reads the first "to" value. The service reads the last.', { hot: 'g t', bad: 't' }],
        ['action', 'The request includes "to" twice: an allowed account, then a different one.', { m: ['a>g:!to=ALLOWED & to=OTHER'], hot: 'a' }],
        ['flow', 'The gateway checks ALLOWED and forwards the whole request.', { m: ['g>t:forward both values'] }],
        ['failure', 'The service pays OTHER, which was never checked.', { bad: 't', cia: 'I' }],
        ['detect', 'Gateway and service logs record different destinations for the same request ID.', { log: 'RECON req=77ab gateway.to=ALLOWED service.to=OTHER' }],
      ],
      defense: [
        ['control', 'Duplicate parameters are rejected, and the service re-validates the destination itself.', { good: 'r' }],
        ['flow', 'The polluted request fails at the edge.', { m: ['a>r:!to=ALLOWED & to=OTHER #x'] }],
        ['outcome', 'Every executed value has been checked by the component that uses it.', { good: 't g', cia: 'I' }],
      ],
    },
  }),

  defineLesson({
    slug: 'http-request-smuggling',
    title: 'HTTP Request Smuggling',
    cat: 'web',
    group: G7,
    level: 'Advanced',
    aka: ['request desync', 'CL.TE', 'TE.CL'],
    prereq: 'Understand HTTP message framing, proxies, and parameter pollution.',
    needs: ['http-parameter-pollution'],
    def: `In HTTP/1.1, a message body’s length can be signalled by a Content-Length header or by chunked Transfer-Encoding. When a front-end proxy and a back-end server disagree about where one request ends, extra bytes can be treated by the back end as the start of the next request. That hidden prefix is "smuggled".

The smuggled prefix can then be attached to another user’s request on the same reused connection, bypassing front-end controls or poisoning responses.`,
    scenario:
      'Marigold Market runs a load balancer in front of an older application server. The two handle conflicting length headers differently, and they reuse back-end connections across users.',
    conditions: [
      'A chain of HTTP processors (proxy, load balancer, CDN, server) shares connections.',
      'They parse ambiguous framing differently, such as when both Content-Length and Transfer-Encoding are present, or when headers are malformed.',
      'RFC 9112 requires rejecting or normalising such messages. Smuggling appears where an implementation does not.',
      'Exploitability depends heavily on the exact products, versions, and protocol versions in the chain. HTTP/2 end to end avoids this specific ambiguity, though downgrades can reintroduce it.',
    ],
    relations: [
      ['http-parameter-pollution', 'Both exploit components that interpret the same input differently.'],
      ['web-cache-poisoning', 'Smuggling can be used to poison caches.'],
    ],
    observe: [
      'Requests with both Content-Length and Transfer-Encoding headers.',
      'Unexpected 400 or 405 errors for other users’ normal requests.',
      'Back-end logs showing requests that never passed through the front-end’s checks.',
    ],
    prevent: [
      'Use HTTP/2 or HTTP/3 between components where possible, and avoid downgrading to HTTP/1.1.',
      'Configure front ends to reject ambiguous messages rather than forwarding them.',
      'Keep proxies and servers patched and use the same vendor’s parsing guidance across the chain.',
      'Disable back-end connection reuse where practical.',
    ],
    myth: [
      'Smuggling is a bug in one server.',
      'It arises from disagreement between two components. Each can look correct alone.',
    ],
    quiz: [
      [
        'What is the core cause of request smuggling?',
        ['Weak passwords', 'Front-end and back-end disagree on request boundaries', 'Missing HTTPS'],
        1,
        'Desynchronised parsing lets bytes cross into the next request.',
      ],
      [
        'Which mitigation removes the HTTP/1.1 length ambiguity between components?',
        ['End-to-end HTTP/2 without downgrade', 'Longer timeouts', 'Bigger servers'],
        0,
        'HTTP/2 framing does not rely on those headers, provided it is not downgraded.',
      ],
    ],
    src: ['wstg-smuggle', 'rfc9112', 'cwe-444', 'ps-smuggling'],
    viz: {
      zones: '~Internet: a v | Front-end load balancer: f | Back-end app server: s',
      nodes: 'a=Attacker connection:attacker; v=Next customer:user; f=Load balancer:proxy; s=App server:server; n=Reject ambiguous framing, HTTP/2 end to end:control?',
      assume: 'Framing headers are described, not shown. The shared connection is simplified to one pipe.',
      attack: [
        ['setup', 'A load balancer forwards requests to an app server over shared, reused connections.', { hot: 'f s' }],
        ['precondition', 'The two disagree on message length when both length headers appear.', { hot: 'f s', bad: 's' }],
        ['action', 'The attacker sends one request whose body, by the back end’s reading, contains the start of a second request.', { m: ['a>f:!request with conflicting length headers'], hot: 'a' }],
        ['flow', 'The load balancer forwards it all as one request.', { m: ['f>s:forwarded bytes'] }],
        ['failure', 'The app server treats the leftover bytes as the start of the next request on that connection.', { bad: 's', cia: 'I' }],
        ['impact', 'The next customer’s request is appended to the smuggled prefix and handled as something they never sent.', { m: ['v>f:normal request', 's>v:!wrong response'], bad: 'v', cia: 'CI' }],
        ['detect', 'Random customers see errors. Back-end logs show requests that the front end never logged.', { log: 'APP GET /admin from lb-conn-17; LB has no matching entry' }],
      ],
      defense: [
        ['control', 'The front end rejects ambiguous framing and speaks HTTP/2 to the back end.', { good: 'n' }],
        ['flow', 'The conflicting request is refused with 400.', { m: ['a>n:!conflicting length headers #x'] }],
        ['flow', 'Each customer request is framed unambiguously end to end.', { m: ['v>f:request', 'f>s:HTTP/2 frame #ok'], good: 's' }],
        ['outcome', 'Front end and back end always agree where each request ends.', { good: 'v f', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'web-cache-poisoning',
    title: 'Web Cache Poisoning',
    cat: 'web',
    group: G7,
    level: 'Advanced',
    aka: ['cache poisoning (web)', 'unkeyed input'],
    prereq: 'Know HTTP caching and reflected input.',
    needs: ['reflected-xss'],
    def: `Caches store responses and serve them to many users. They decide which stored response to reuse using a cache key, usually the method, host, and path. If a response is influenced by an input that is not part of the key, an attacker can get a harmful response stored under a normal key.

Every later visitor to that URL receives the poisoned response until it expires.`,
    scenario:
      'Quillfeather Books’ CDN caches the home page by path. The application builds script URLs from an X-Forwarded-Host header, which the CDN does not include in its cache key.',
    conditions: [
      'The response reflects an unkeyed input, such as an unusual header.',
      'The cache stores that response and serves it to others.',
      'The attacker can time their request to be the one that fills the cache.',
      'Impact depends on what the reflected input can change, for example script source URLs.',
    ],
    relations: [
      ['web-cache-deception', 'The opposite direction: tricking the cache into storing a private response.'],
      ['host-header-injection', 'Host-related headers are a common unkeyed input.'],
      ['http-request-smuggling', 'Smuggling is another way to poison caches.'],
    ],
    observe: [
      'Cached responses containing unexpected hosts or script URLs.',
      'Requests with unusual forwarding headers at cache miss times.',
      'Many users suddenly loading resources from an unknown domain.',
    ],
    prevent: [
      'Do not let unkeyed headers influence responses. Ignore or strip them at the edge.',
      'Include any input that changes the response in the cache key, or mark responses as uncacheable.',
      'Configure trusted proxy headers explicitly.',
      'Use Subresource Integrity for third-party scripts.',
    ],
    myth: [
      'Caching only affects performance, not security.',
      'A cache multiplies whatever it stores, including a poisoned response.',
    ],
    quiz: [
      [
        'What is an unkeyed input?',
        ['An encrypted field', 'Something that changes the response but is not part of the cache key', 'A password'],
        1,
        'The cache cannot tell two different responses apart.',
      ],
      [
        'Who is affected by a poisoned cache entry?',
        ['Only the attacker', 'Every user served that cached response', 'Only administrators'],
        1,
        'That is what makes poisoning high-impact.',
      ],
    ],
    src: ['ps-cache-poison', 'rfc9111', 'mdn-cache', 'cs-headers'],
    viz: {
      zones: '~Internet: a v | CDN cache: c | Quillfeather origin: o',
      nodes: 'a=Attacker:attacker; v=Later visitors:user; c=CDN cache:cache; o=Origin app:server; k=Strip unkeyed headers:control?',
      assume: 'The poisoned value is a host name for a script. No script content is shown.',
      attack: [
        ['setup', 'The CDN caches the home page keyed by path only.', { hot: 'c' }],
        ['precondition', 'The origin builds script URLs from a forwarding header the CDN ignores in its key.', { hot: 'o', bad: 'o' }],
        ['action', 'On a cache miss, the attacker requests the home page with that header set to their domain.', { m: ['a>c:!GET / + forwarded host: attacker'], hot: 'a' }],
        ['flow', 'The CDN forwards it. The origin writes script tags pointing at the attacker’s domain.', { m: ['c>o:GET / with header', 'o>c:!page with attacker script URL'] }],
        ['failure', 'The CDN stores that page under the normal home page key.', { bad: 'c', cia: 'I' }],
        ['impact', 'Every visitor receives the poisoned page and loads the attacker’s script.', { m: ['c>v:!poisoned home page'], bad: 'v', cia: 'CI' }],
        ['detect', 'Browsers report loading scripts from an unknown host. CSP violations spike.', { log: 'CSP 12,400 reports script-src from cdn.attacker.example' }],
      ],
      defense: [
        ['control', 'The edge strips untrusted forwarding headers. The origin uses a fixed configured host.', { good: 'k' }],
        ['flow', 'The header never reaches the origin.', { m: ['a>k:!forwarded host: attacker #x'] }],
        ['flow', 'Visitors always get the same safe cached page.', { m: ['c>v:clean page #ok'], good: 'c' }],
        ['outcome', 'The cache stays clean.', { good: 'o v', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'web-cache-deception',
    title: 'Web Cache Deception',
    cat: 'web',
    group: G7,
    level: 'Advanced',
    aka: ['cache deception'],
    prereq: 'Understand web cache poisoning.',
    needs: ['web-cache-poisoning'],
    def: `Web cache deception tricks a cache into storing a private, personalised response as if it were a public static file. An attacker sends a victim a link to their own account page with a path that looks like a static resource. The application ignores the extra part and returns the private page. The cache sees a static-looking path and stores it.

The attacker then requests the same URL and receives the victim’s cached page.`,
    scenario:
      'Halcyon Travel’s CDN caches any URL ending in .css. The application treats /account/anything as /account. An attacker sends a customer a link to /account/x.css.',
    conditions: [
      'The cache decides what to store by path patterns such as file extensions.',
      'The application maps extra path segments or delimiters back to a dynamic page.',
      'The private response lacks Cache-Control headers that forbid storage, or the cache ignores them.',
      'The victim must be logged in and open the crafted link.',
    ],
    relations: [
      ['web-cache-poisoning', 'Poisoning stores a malicious response for everyone. Deception stores a private one for the attacker.'],
      ['sensitive-data-exposure', 'The impact is exposure of personal data.'],
    ],
    observe: [
      'Cached objects under static-looking paths with personalised content.',
      'Account pages served with cache HIT headers.',
      'Unusual paths under account routes.',
    ],
    prevent: [
      'Send Cache-Control: no-store on private responses.',
      'Configure the cache to honour origin cache headers rather than guessing by extension.',
      'Make the application return 404 for unexpected path suffixes.',
      'Cache only specific static directories.',
    ],
    myth: [
      'Caches only store files that are actually static.',
      'Many caches decide by URL pattern. The cache and the application can disagree about what a URL means.',
    ],
    quiz: [
      [
        'Which header best prevents private pages being cached?',
        ['Cache-Control: no-store', 'Content-Type: text/css', 'X-Powered-By'],
        0,
        'no-store tells caches not to keep the response.',
      ],
      [
        'What disagreement makes deception possible?',
        ['Between two databases', 'Between how the cache and the application interpret the path', 'Between DNS servers'],
        1,
        'The cache thinks static, the application thinks dynamic.',
      ],
    ],
    src: ['ps-cache-deception', 'rfc9111', 'mdn-cache', 'cwe-200'],
    viz: {
      zones: '~Internet: a v | CDN cache: c | Halcyon app: h',
      nodes: 'a=Attacker:attacker; v=Logged-in customer:user; c=CDN (caches *.css):cache; h=Account page:server; n=no-store and strict paths:control?',
      assume: 'Path tricks are shown with a simple suffix. Real variations include delimiters and encodings.',
      attack: [
        ['setup', 'The CDN caches anything ending in .css for an hour.', { hot: 'c' }],
        ['precondition', 'The app serves /account for /account/anything, with no no-store header.', { hot: 'h', bad: 'h' }],
        ['action', 'The attacker sends the customer a link to /account/x.css.', { m: ['a>v:!link /account/x.css'], hot: 'a' }],
        ['flow', 'The customer clicks. The app returns their account page and the CDN stores it.', { m: ['v>c:GET /account/x.css + cookie', 'h>c:private account page'] }],
        ['failure', 'A private page is now cached under a public URL.', { bad: 'c', cia: 'C' }],
        ['impact', 'The attacker requests the same URL and gets the customer’s page from cache.', { m: ['a>c:!GET /account/x.css', 'c>a:!cached account page'], cia: 'C' }],
        ['detect', 'Cache logs show a HIT for a personalised page from a different client.', { log: 'CDN HIT /account/x.css client differs from fill client' }],
      ],
      defense: [
        ['control', 'Account responses send no-store. Unknown suffixes return 404. The CDN honours origin headers.', { good: 'n' }],
        ['flow', 'The crafted URL returns 404 and nothing is cached.', { m: ['v>n:GET /account/x.css #x'] }],
        ['outcome', 'Private pages are never stored by the cache.', { good: 'c h', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'host-header-injection',
    title: 'Host Header Injection',
    cat: 'web',
    group: G7,
    level: 'Intermediate',
    aka: ['host header attack', 'password reset poisoning'],
    prereq: 'Know HTTP headers and how password resets work.',
    needs: ['web-basics', 'broken-authentication'],
    def: `The Host header tells a server which site the client wants. Applications sometimes use it to build absolute URLs, such as links in password reset emails. If the header is trusted without validation, an attacker can supply their own host and make the application generate links pointing at the attacker.

The best-known impact is password reset poisoning: a victim receives a genuine reset email whose link sends the secret token to the attacker’s server.`,
    scenario:
      'Fernhill School’s portal builds reset links from the request’s Host header. An attacker requests a reset for a teacher’s account while setting Host to their own domain.',
    conditions: [
      'The application uses the Host or forwarding headers to build URLs or routing decisions.',
      'The server or proxy accepts arbitrary Host values for the application.',
      'For reset poisoning, the victim clicks the link, or something such as a mail scanner fetches it.',
    ],
    relations: [
      ['web-cache-poisoning', 'Host-related headers are often used for cache poisoning.'],
      ['broken-authentication', 'Reset poisoning undermines account recovery.'],
    ],
    observe: [
      'Requests with Host values not matching your domains.',
      'Reset emails containing unexpected domains.',
      'Reset token use from addresses unrelated to the user.',
    ],
    prevent: [
      'Build absolute URLs from a configured canonical domain, not from request headers.',
      'Reject requests with unrecognised Host values at the server or proxy.',
      'Only trust forwarding headers from known proxies.',
      'Keep reset tokens short-lived and single-use.',
    ],
    myth: [
      'The Host header always contains our domain because DNS points to us.',
      'The client writes the Host header. It can contain anything.',
    ],
    quiz: [
      [
        'How should a reset link’s domain be determined?',
        ['From the Host header', 'From a configured canonical URL', 'From the user’s email domain'],
        1,
        'Configuration cannot be altered by the requester.',
      ],
      [
        'In reset poisoning, what does the attacker obtain?',
        ['The victim’s password directly', 'The reset token when the victim’s link points to the attacker’s host', 'The database'],
        1,
        'The token travels to the attacker’s server when the link is opened.',
      ],
    ],
    src: ['wstg-host', 'ps-host', 'cs-forgot', 'rfc9110'],
    viz: {
      zones: '~Attacker: a | Fernhill portal: p | Teacher mailbox: t',
      nodes: 'a=Attacker and their server:attacker; p=Reset handler:server; t=Teacher inbox:mail; c=Canonical domain config:control?',
      assume: 'The email is genuine. Only the link domain is manipulated.',
      attack: [
        ['setup', 'The reset handler emails a link containing a secret token.', { hot: 'p' }],
        ['precondition', 'The link’s domain is copied from the request’s Host header.', { hot: 'p', bad: 'p' }],
        ['action', 'The attacker requests a reset for the teacher with Host set to their own domain.', { m: ['a>p:!reset teacher, Host: attacker'], hot: 'a' }],
        ['flow', 'The portal emails the teacher a genuine message with a poisoned link.', { m: ['p>t:reset link on attacker domain'] }],
        ['failure', 'Opening the link sends the token to the attacker’s server.', { m: ['t>a:!token in request'], bad: 't', cia: 'C' }],
        ['impact', 'The attacker uses the token on the real portal to set a new password.', { m: ['a>p:!use token'], cia: 'CI' }],
        ['detect', 'Request logs show a Host header that is not the school’s domain.', { log: 'WEB POST /reset host=attacker.example user=t.ward' }],
      ],
      defense: [
        ['control', 'Links use a configured canonical domain. Unknown Host values are rejected.', { good: 'c' }],
        ['flow', 'The request with a foreign Host is refused.', { m: ['a>c:!Host: attacker #x'] }],
        ['flow', 'Real reset emails always point at the school’s own domain.', { m: ['c>t:link on portal domain #ok'], good: 't' }],
        ['outcome', 'Reset tokens only ever go to the real portal.', { good: 'p', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'subdomain-takeover',
    title: 'Subdomain Takeover',
    cat: 'web',
    group: G7,
    level: 'Intermediate',
    aka: ['dangling DNS', 'dangling CNAME'],
    prereq: 'Know DNS and cloud hosting basics.',
    needs: ['network-basics'],
    def: `A subdomain takeover happens when a DNS record still points to an external service, such as a cloud storage site or hosting platform, but the resource there has been deleted. If the platform lets anyone claim that name, an attacker can create it and serve content on your subdomain.

Visitors, and browsers’ cookie and origin rules, treat the content as coming from you.`,
    scenario:
      'Marigold Market ran a holiday campaign at promo.marigold.example, pointed by CNAME to a hosting platform. After the campaign, the hosting site was deleted but the DNS record remained.',
    conditions: [
      'A DNS record points to a third-party resource that no longer exists.',
      'The third party allows a new customer to claim that resource name.',
      'Impact grows if parent-domain cookies or trust are shared with subdomains.',
    ],
    relations: [
      ['dns-spoofing', 'Both put attacker content behind your name, by different means.'],
      ['security-misconfiguration', 'Dangling records are a configuration hygiene failure.'],
    ],
    observe: [
      'DNS records pointing at providers returning "no such site" errors.',
      'Content on a subdomain that does not match your deployments.',
      'Certificate issuance for your subdomains you did not request, visible in certificate transparency logs.',
    ],
    prevent: [
      'Remove DNS records before or when deleting the external resource.',
      'Keep an inventory of DNS records and their owners.',
      'Monitor certificate transparency logs and scan for dangling records.',
      'Scope cookies to exact hosts rather than the parent domain where possible.',
    ],
    myth: [
      'Deleting a cloud resource cleans up everything.',
      'The DNS record is separate and still points at the old name, ready to be claimed.',
    ],
    quiz: [
      [
        'What is the root cause of subdomain takeover?',
        ['A DNS record pointing at a resource that no longer exists', 'Expired TLS certificate', 'Weak admin password'],
        0,
        'The dangling record lets someone else claim the target.',
      ],
      [
        'What is the correct decommissioning order?',
        ['Delete resource, keep DNS', 'Remove DNS record, then delete the resource', 'Order does not matter'],
        1,
        'Removing DNS first leaves nothing to take over.',
      ],
    ],
    src: ['wstg-subdomain', 'rfc1034', 'cs-attacksurface', 'top10-a02'],
    viz: {
      zones: '~Attacker: a | Marigold DNS: d | Hosting platform: h | Visitors: v',
      nodes: 'a=Attacker account:attacker; d=promo CNAME record:service; h=Unclaimed site name:cloud; v=Customer browser:browser; i=DNS inventory and cleanup:control?',
      assume: 'Whether a name can be claimed depends on the provider. Many now prevent it.',
      attack: [
        ['setup', 'promo.marigold.example points by CNAME to a hosted site.', { hot: 'd h' }],
        ['precondition', 'The hosted site was deleted, but the DNS record still points there.', { hot: 'd', bad: 'd' }],
        ['action', 'The attacker registers the now-free site name on the platform.', { m: ['a>h:!claim site name'], hot: 'a' }],
        ['flow', 'Visitors to promo.marigold.example resolve to the attacker’s site.', { m: ['v>d:resolve promo', 'd>h:CNAME target'] }],
        ['impact', 'A fake login page now appears on a genuine Marigold subdomain.', { m: ['h>v:!attacker page'], bad: 'h v', cia: 'CI' }],
        ['detect', 'A certificate for promo.marigold.example appears in CT logs that Marigold did not request.', { log: 'CT new cert CN=promo.marigold.example issuer unexpected' }],
      ],
      defense: [
        ['control', 'Decommissioning removes the DNS record first. A scanner flags dangling records weekly.', { good: 'i' }],
        ['flow', 'The promo record is deleted, so the name no longer resolves.', { m: ['i>d:delete record #ok'], good: 'd' }],
        ['flow', 'Claiming the old site name now reaches no Marigold visitors.', { m: ['a>h:!claim site name #x'] }],
        ['outcome', 'The subdomain cannot be used against customers.', { good: 'v', cia: 'CI' }],
      ],
    },
  }),
]
