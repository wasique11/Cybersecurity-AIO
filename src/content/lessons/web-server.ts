import { defineLesson } from '../schema'

const G6 = 'Server-side requests and files'

export const webServer = [
  defineLesson({
    slug: 'ssrf',
    title: 'Server-Side Request Forgery',
    cat: 'web',
    group: G6,
    level: 'Intermediate',
    aka: ['SSRF'],
    prereq: 'Know URLs, internal networks, and trust boundaries.',
    needs: ['network-basics', 'trust-boundaries'],
    def: `Server-side request forgery (SSRF) happens when an application fetches a URL that the user supplies, and the user can point it somewhere the application should not go. The request comes from the server, so it can reach internal services and cloud metadata endpoints that are invisible from the internet.

The server becomes an unwitting proxy for the attacker.`,
    scenario:
      'Marigold Market lets sellers import a product image by pasting its URL. The import service fetches the URL from inside Marigold’s cloud network. A seller pastes the address of an internal admin service instead.',
    conditions: [
      'The application fetches URLs or hostnames influenced by users.',
      'The fetching server can reach internal networks or metadata services.',
      'Validation is weak, for example a deny-list that misses alternative address formats or redirects.',
      'Impact depends on what internal services trust requests from that server.',
    ],
    relations: [
      ['xxe', 'XXE can trigger the same server-side requests.'],
      ['service-trust-abuse', 'SSRF often exploits internal services that trust any caller on the network.'],
      ['excessive-cloud-permissions', 'Metadata credentials stolen via SSRF are only as dangerous as the role’s permissions.'],
    ],
    observe: [
      'Outbound requests from app servers to private address ranges or metadata endpoints.',
      'Import requests with IP addresses, unusual ports, or non-HTTP schemes.',
      'Redirect chains that end at internal addresses.',
    ],
    prevent: [
      'Allow-list the destinations the feature needs, resolved and checked at request time.',
      'Block private, loopback, and link-local ranges after DNS resolution, and do not follow redirects blindly.',
      'Place fetchers in an isolated network segment without internal access.',
      'Require authentication on internal services and use IMDSv2 on AWS, which requires a session token.',
    ],
    myth: [
      'Internal services are safe because they are not exposed to the internet.',
      'SSRF lets an attacker reach them through a server that is.',
    ],
    quiz: [
      [
        'What makes SSRF dangerous?',
        ['It runs in the victim’s browser', 'The server makes requests from its own trusted network position', 'It needs physical access'],
        1,
        'Internal reachability is borrowed from the server.',
      ],
      [
        'Which defense is most robust?',
        ['Deny-listing the word "localhost"', 'Allow-listing destinations and isolating the fetcher network', 'Hiding the import feature'],
        1,
        'Deny-lists are easy to bypass. Allow-lists and isolation remove reach.',
      ],
    ],
    src: ['cs-ssrf', 'wstg-ssrf', 'cwe-918', 'aws-imds', 'top10-a01'],
    viz: {
      zones: '~Seller: a | Marigold cloud network: i m | Internal services: x',
      nodes: 'a=Seller account:attacker; i=Image import service:server; m=Metadata endpoint:cloud; x=Internal admin API:api; l=Destination allow-list:control?',
      assume: 'The internal address is represented by name. Real exploitation depends on network layout and cloud settings.',
      attack: [
        ['setup', 'The import service fetches images from URLs that sellers paste.', { hot: 'i' }],
        ['precondition', 'It will fetch any URL and can reach internal services and the metadata endpoint.', { hot: 'i', bad: 'i' }],
        ['action', 'The seller pastes an internal admin API address instead of an image URL.', { m: ['a>i:!url = internal admin address'], hot: 'a' }],
        ['flow', 'The import service requests it from inside the network.', { m: ['i>x:!GET internal admin'] }],
        ['failure', 'The internal API trusts network location and answers.', { m: ['x>i:admin data'], bad: 'x', cia: 'C' }],
        ['impact', 'The response is returned to the seller as an "image" error page.', { m: ['i>a:!admin data in error'], cia: 'C' }],
        ['detect', 'Network logs show the import service calling an internal address.', { log: 'FLOW import-svc -> 10.0.4.12:8080 (not in egress allow-list)' }],
      ],
      defense: [
        ['control', 'The fetcher only allows approved public image hosts, checks resolved addresses, and runs in an isolated subnet.', { good: 'l' }],
        ['flow', 'The internal address is refused before any request is made.', { m: ['a>l:!url = internal admin address #x'] }],
        ['flow', 'Internal services also require service authentication.', { good: 'x' }],
        ['outcome', 'Only legitimate image hosts are ever fetched.', { good: 'i', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'path-traversal',
    title: 'Path and Directory Traversal',
    cat: 'web',
    group: G6,
    level: 'Core',
    aka: ['directory traversal', 'dot-dot-slash'],
    prereq: 'Know how servers read files.',
    needs: ['server-side-basics'],
    def: `Path traversal happens when user input is used to build a file path and special sequences, such as "go up one directory", let the path escape the intended folder. The server then reads or writes files elsewhere on the system.

It is a file access flaw. It does not by itself execute code.`,
    scenario:
      'Fernhill School’s download page takes a file name from the URL and joins it to the /reports/ folder. An attacker supplies a name containing parent-directory steps.',
    conditions: [
      'Input becomes part of a file path.',
      'The application does not normalise the path and confirm it stays inside the allowed folder.',
      'Encodings, alternative separators, or absolute paths are not handled.',
      'The process has permission to read the target files.',
    ],
    relations: [
      ['local-file-inclusion', 'LFI uses a similar path problem but executes or interprets the file.'],
      ['unrestricted-file-upload', 'Traversal in upload names can write files to dangerous places.'],
    ],
    observe: [
      'Request parameters containing parent-directory sequences or encoded variants.',
      'File read errors for paths outside the content folder.',
      'Access to system files by the web process.',
    ],
    prevent: [
      'Avoid using input in paths. Map IDs to files on the server instead.',
      'If needed, canonicalise the path and check it starts with the allowed base directory.',
      'Allow-list file names or extensions.',
      'Run the web process with minimal file permissions or in a container.',
    ],
    myth: [
      'Removing "../" from input fixes traversal.',
      'Encoded, nested, or platform-specific variants can survive simple filters. Canonicalise and check the final path.',
    ],
    quiz: [
      [
        'Which check is reliable?',
        ['Removing ".." once', 'Resolving the full path and confirming it is inside the base folder', 'Checking the file is under 1 MB'],
        1,
        'Checking the final canonical path handles encoded tricks.',
      ],
      [
        'Does path traversal by itself run code?',
        ['Always', 'Not by itself; it reads or writes files outside the intended folder', 'Only on Windows'],
        1,
        'Execution needs another flaw, such as inclusion or writable executable paths.',
      ],
    ],
    src: ['wstg-traversal', 'cwe-22', 'cs-input', 'top10-a01'],
    viz: {
      zones: '~Visitor: a | Download handler: d | Server filesystem: r s',
      nodes: 'a=Visitor:attacker; d=Download handler:server; r=/reports folder:file; s=Server config files:file; c=Path canonicalisation check:control?',
      assume: 'Directory steps are represented in words.',
      attack: [
        ['setup', 'The handler serves files from the reports folder by name.', { hot: 'd r' }],
        ['precondition', 'It joins the requested name to the folder path without checking the result.', { hot: 'd', bad: 'd' }],
        ['action', 'The visitor requests a name made of parent-directory steps and a config file name.', { m: ['a>d:!file = [up, up, config]'], hot: 'a' }],
        ['flow', 'The joined path leaves the reports folder.', { m: ['d>s:!open resolved path'] }],
        ['failure', 'The server reads its own configuration file and sends it.', { m: ['s>a:!config contents'], bad: 's', cia: 'C' }],
        ['detect', 'Logs show requests with directory sequences and reads outside /reports.', { log: 'WEB /download?file=..%2F.. 200 size=4.1KB' }],
      ],
      defense: [
        ['control', 'The handler resolves the full path and refuses anything outside /reports.', { good: 'c' }],
        ['flow', 'The traversal request is rejected.', { m: ['a>c:!file = [up, up, config] #x'] }],
        ['flow', 'Normal report names still resolve inside the folder.', { m: ['c>r:open report #ok'], good: 'd' }],
        ['outcome', 'Configuration files stay private.', { good: 's', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'local-file-inclusion',
    title: 'Local File Inclusion',
    cat: 'web',
    group: G6,
    level: 'Intermediate',
    aka: ['LFI'],
    prereq: 'Understand path traversal.',
    needs: ['path-traversal'],
    def: `Local file inclusion (LFI) happens when an application dynamically includes a file chosen by user input, and the language runtime interprets that file as code or a template. Because the included file is processed, not just downloaded, LFI can expose source code, reveal secrets, or, combined with a way to place content in a local file, lead to code execution.

It is most associated with languages and frameworks that support runtime include statements, such as PHP.`,
    scenario:
      'An old Halcyon Travel microsite picks a page template with ?page=offers and includes that file at runtime. The page parameter is not restricted to a list of known pages.',
    conditions: [
      'The application includes or evaluates a file whose path comes from input.',
      'Path traversal or absolute paths let input reach other local files.',
      'For code execution, the attacker also needs some way to get their content into a local file, such as logs or uploads.',
    ],
    relations: [
      ['path-traversal', 'Traversal is often how LFI reaches other files.'],
      ['remote-file-inclusion', 'RFI is the same pattern with remote URLs.'],
      ['remote-code-execution', 'LFI can become RCE under specific conditions.'],
    ],
    observe: [
      'Page parameters containing paths or unusual file names.',
      'Include errors in logs.',
      'Responses containing source code or system file contents.',
    ],
    prevent: [
      'Map page names to files with a fixed allow-list.',
      'Never pass input directly to include or require functions.',
      'Restrict the runtime’s accessible directories through configuration.',
      'Keep logs and uploads in locations the runtime cannot include.',
    ],
    myth: [
      'LFI is just another name for path traversal.',
      'Traversal reads files. Inclusion interprets them, which can be far more dangerous.',
    ],
    quiz: [
      [
        'What distinguishes LFI from path traversal?',
        ['LFI interprets the included file', 'LFI only works remotely', 'There is no difference'],
        0,
        'Interpretation is what can turn file access into code execution.',
      ],
      [
        'What is the cleanest fix?',
        ['A fixed map from allowed page names to files', 'Blocking the word "etc"', 'Using HTTPS'],
        0,
        'An allow-list removes user control of the path.',
      ],
    ],
    src: ['wstg-lfi', 'cwe-98', 'cwe-22', 'cs-input'],
    viz: {
      zones: '~Visitor: a | Microsite runtime: p | Local files: f l',
      nodes: 'a=Visitor:attacker; p=Page include logic:server; f=Template folder:file; l=Other local file:file; m=Page allow-list:control?',
      assume: 'The runtime is a generic include-capable language. Details differ per platform.',
      attack: [
        ['setup', 'The microsite includes a template file chosen by the page parameter.', { hot: 'p f' }],
        ['precondition', 'The page parameter goes straight into the include path.', { hot: 'p', bad: 'p' }],
        ['action', 'The visitor sets page to a path outside the template folder.', { m: ['a>p:!page = [path to other local file]'], hot: 'a' }],
        ['flow', 'The runtime includes and processes that file.', { m: ['p>l:!include'] }],
        ['failure', 'The response contains processed content of a file never meant to be served.', { m: ['l>a:!file content in page'], bad: 'l', cia: 'C' }],
        ['impact', 'If an attacker could also write content to a local file, including it could run that content as code.', { bad: 'p', cia: 'CI' }],
        ['detect', 'Include warnings name files outside the template folder.', { log: 'PHP include(/var/log/...) from page param' }],
      ],
      defense: [
        ['control', 'Page names map to template files through a fixed allow-list.', { good: 'm' }],
        ['flow', 'Unknown page names return the 404 template.', { m: ['a>m:!page = [path] #x'] }],
        ['flow', 'Known pages include only their mapped file.', { m: ['m>f:include offers.tpl #ok'], good: 'p' }],
        ['outcome', 'No other local file can be reached.', { good: 'l', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'remote-file-inclusion',
    title: 'Remote File Inclusion',
    cat: 'web',
    group: G6,
    level: 'Intermediate',
    aka: ['RFI'],
    prereq: 'Understand local file inclusion.',
    needs: ['local-file-inclusion'],
    def: `Remote file inclusion (RFI) is file inclusion where the attacker can supply a URL, and the runtime fetches and executes code from a remote server.

RFI depends heavily on platform and configuration. In PHP, for example, it requires settings that allow include to fetch URLs, and these have been disabled by default for many years. Many modern stacks cannot include remote files at all.`,
    scenario:
      'A forgotten Corvid Couriers test server runs an old PHP configuration where remote URL inclusion was re-enabled. A plugin includes a file path built from a request parameter.',
    conditions: [
      'The application includes a file path built from input.',
      'The runtime is configured to allow including remote URLs. For PHP this means allow_url_include is enabled, which is off by default.',
      'The server can make outbound connections to the attacker’s host.',
    ],
    relations: [
      ['local-file-inclusion', 'RFI is the remote variant of the same flaw.'],
      ['security-misconfiguration', 'RFI typically needs an insecure runtime setting.'],
      ['remote-code-execution', 'Successful RFI usually means RCE.'],
    ],
    observe: [
      'Parameters containing full URLs.',
      'Web servers making outbound requests for script files.',
      'Runtime configuration that enables remote includes.',
    ],
    prevent: [
      'Keep remote inclusion disabled in runtime configuration.',
      'Never pass input to include functions. Use an allow-list.',
      'Block unneeded outbound traffic from web servers.',
      'Remove or patch forgotten test systems.',
    ],
    myth: [
      'Any include flaw can load remote code.',
      'Remote inclusion requires specific runtime support and settings. Where those are off, the same flaw is limited to local files.',
    ],
    quiz: [
      [
        'Which condition is required for RFI in PHP?',
        ['HTTPS enabled', 'allow_url_include enabled', 'A MySQL database'],
        1,
        'Without that setting, include will not fetch URLs.',
      ],
      [
        'Why mention egress filtering?',
        ['It speeds up pages', 'A server that cannot reach the attacker’s host cannot fetch the remote file', 'It is required by HTTP'],
        1,
        'Outbound restrictions break the fetch even if the code is flawed.',
      ],
    ],
    src: ['wstg-rfi', 'cwe-98', 'cs-input', 'top10-a02'],
    viz: {
      zones: '~Attacker host: a h | Test server: p | Outbound gateway: g',
      nodes: 'a=Attacker:attacker; h=Attacker file host:server; p=Plugin include:server; g=Egress gateway:network; s=Remote includes disabled:control?',
      assume: 'Assumes a runtime with remote includes explicitly enabled. Most modern defaults do not allow this.',
      attack: [
        ['setup', 'A plugin includes a file named in a request parameter.', { hot: 'p' }],
        ['precondition', 'The runtime allows including URLs, and the server can reach the internet.', { hot: 'p g', bad: 'p' }],
        ['action', 'The attacker sets the parameter to a URL on their own host.', { m: ['a>p:!file = remote URL'], hot: 'a' }],
        ['flow', 'The runtime fetches the remote file through the gateway.', { m: ['p>g:fetch URL', 'g>h:GET script'] }],
        ['failure', 'The fetched content is executed as part of the page.', { m: ['h>p:!script content'], bad: 'p', cia: 'CIA' }],
        ['detect', 'The gateway logs a web server downloading a script from an unknown host.', { log: 'EGRESS test-web -> 203.0.113.99 GET /x.txt' }],
      ],
      defense: [
        ['control', 'Remote includes are disabled, the include uses an allow-list, and egress is blocked.', { good: 's g' }],
        ['flow', 'The URL parameter is rejected before any fetch.', { m: ['a>s:!file = remote URL #x'] }],
        ['flow', 'Even a missed path could not reach the internet.', { m: ['p>g:outbound #x'] }],
        ['outcome', 'The forgotten server is retired, and no remote code runs.', { good: 'p', cia: 'CIA' }],
      ],
    },
  }),

  defineLesson({
    slug: 'unrestricted-file-upload',
    title: 'Unrestricted File Upload',
    cat: 'web',
    group: G6,
    level: 'Core',
    aka: ['malicious file upload', 'web shell upload'],
    prereq: 'Know how servers handle files.',
    needs: ['server-side-basics', 'path-traversal'],
    def: `An unrestricted file upload accepts files without properly controlling their type, name, size, or storage location. If an uploaded file can be served back and executed by the server, or opened by other users, it becomes a way to run code or attack others.

The danger depends on where the file lands and how it is later served.`,
    scenario:
      'Quillfeather Books lets authors upload a profile picture. The server checks only that the file name ends in .jpg, keeps the original name, and stores it in a web folder where script files would execute.',
    conditions: [
      'Type checks rely on file names or client-supplied content types.',
      'Files are stored inside a directory where the server executes scripts.',
      'Original file names are kept, allowing overwrites or traversal.',
      'Other users download files without scanning or safe content headers.',
    ],
    relations: [
      ['remote-code-execution', 'An executable upload can lead to RCE.'],
      ['stored-xss', 'Uploaded HTML or SVG served from the same origin can carry XSS.'],
      ['path-traversal', 'Unsanitised names can write files outside the upload folder.'],
    ],
    observe: [
      'Uploads whose content does not match the claimed type.',
      'Requests to files in upload folders with script extensions.',
      'New files appearing in web directories outside the upload process.',
    ],
    prevent: [
      'Allow-list types and verify content, for example by re-encoding images.',
      'Generate new file names and store outside the web root or on separate storage.',
      'Serve uploads from a separate domain with safe Content-Type and Content-Disposition headers.',
      'Limit size and scan for malware.',
    ],
    myth: [
      'Checking the file extension is enough.',
      'Extensions and declared types are easy to fake. Validate content and control where and how files are served.',
    ],
    quiz: [
      [
        'Where should uploads be stored?',
        ['In the main web folder', 'Outside the web root or on separate storage', 'In the database password table'],
        1,
        'Keeping them out of executable paths prevents server-side execution.',
      ],
      [
        'Which check is weakest?',
        ['Re-encoding images', 'Trusting the file extension', 'Serving from a separate domain'],
        1,
        'Extensions are attacker-controlled.',
      ],
    ],
    src: ['cs-upload', 'wstg-upload', 'cwe-434'],
    viz: {
      zones: '~Author account: a | Quillfeather web server: w u | Readers: r',
      nodes: 'a=Author upload:attacker; w=Upload handler:server; u=Web folder (executes scripts):file; r=Reader browser:browser; s=Separate storage, re-encode, rename:control?',
      assume: 'The uploaded script is a token. No web shell is shown.',
      attack: [
        ['setup', 'Authors upload profile pictures, which readers then view.', { hot: 'w' }],
        ['precondition', 'Only the extension is checked. Files keep their names and land in a folder that runs scripts.', { hot: 'w u', bad: 'u' }],
        ['action', 'An upload has a double extension and contains server script, not an image.', { m: ['a>w:!"photo.jpg" containing script'], hot: 'a' }],
        ['flow', 'The handler saves it in the web folder under the supplied name.', { m: ['w>u:!save as named'] }],
        ['failure', 'Requesting the file makes the server execute it.', { m: ['a>u:!GET uploaded file'], bad: 'w', cia: 'CIA' }],
        ['detect', 'A request to an upload path triggers script execution.', { log: 'WEB GET /uploads/photo.jpg.php 200 exec=interpreter' }],
      ],
      defense: [
        ['control', 'Images are re-encoded, renamed with random IDs, and stored on separate non-executing storage.', { good: 's' }],
        ['flow', 'The script fails to decode as an image and is rejected.', { m: ['a>s:!"photo.jpg" containing script #x'] }],
        ['flow', 'Real photos are served to readers from a separate domain.', { m: ['s>r:clean image #ok'], good: 'r' }],
        ['outcome', 'Nothing uploaded can run on the web server.', { good: 'w u', cia: 'CIA' }],
      ],
    },
  }),

  defineLesson({
    slug: 'insecure-deserialization',
    title: 'Insecure Deserialization',
    cat: 'web',
    group: G6,
    level: 'Advanced',
    aka: ['object injection', 'unsafe deserialization'],
    prereq: 'Know what objects and data formats are, and understand RCE.',
    needs: ['remote-code-execution'],
    def: `Serialization turns in-memory objects into bytes for storage or transfer. Deserialization rebuilds objects from those bytes. Some native formats can describe which classes to create and can trigger code during rebuilding.

If an application deserializes untrusted data with such a format, an attacker may craft bytes that create unexpected objects. Combined with existing classes in the application, sometimes called gadgets, this can lead to logic abuse or code execution.`,
    scenario:
      'Brightmoor Bank’s legacy Java application stores user preferences in a cookie as a serialized object and deserializes it on each request with the platform’s native mechanism.',
    conditions: [
      'Untrusted data is passed to a deserializer that can instantiate arbitrary types.',
      'Useful gadget classes are present on the classpath or in loaded libraries.',
      'No integrity check, such as a signature, protects the serialized data.',
      'Exploitability depends heavily on language, libraries, and versions.',
    ],
    relations: [
      ['remote-code-execution', 'A common impact when gadget chains exist.'],
      ['vulnerable-components', 'Gadgets often come from third-party libraries.'],
    ],
    observe: [
      'Serialized object signatures in cookies or request bodies.',
      'Deserialization exceptions naming unexpected classes.',
      'Process or network activity right after a request is parsed.',
    ],
    prevent: [
      'Do not deserialize untrusted data with native object formats. Use simple data formats like JSON with explicit schemas.',
      'If unavoidable, sign data and verify before deserializing, and allow-list permitted classes.',
      'Keep libraries patched and remove unused ones.',
      'Run with least privilege and monitor for unexpected child processes.',
    ],
    myth: [
      'Switching to JSON automatically makes deserialization safe.',
      'Some JSON libraries can also create arbitrary types if polymorphic typing is enabled. The rule is to avoid type-driven object creation from untrusted input.',
    ],
    quiz: [
      [
        'What are gadgets in deserialization attacks?',
        ['Hardware devices', 'Existing classes whose behaviour during object creation can be chained', 'Browser plugins'],
        1,
        'Attackers reuse code already in the application.',
      ],
      [
        'Which approach is safest?',
        ['Native deserialization with a blocklist', 'Plain data formats with explicit schemas and no type-driven object creation', 'Base64-encoding the object'],
        1,
        'Removing the type-instantiation feature removes the attack surface.',
      ],
    ],
    src: ['cs-deser', 'cwe-502', 'ps-deser', 'top10-a08'],
    viz: {
      zones: '~Customer browser: a | Legacy bank app: d g | Server OS: o',
      nodes: 'a=Edited preferences cookie:attacker; d=Native deserializer:service; g=Gadget library class:package; o=Server process:device; j=Signed JSON with schema:control?',
      assume: 'Gadget chains are described abstractly. Real chains depend on exact libraries.',
      attack: [
        ['setup', 'Preferences travel in a cookie as a serialized Java object.', { hot: 'd' }],
        ['precondition', 'The cookie is deserialized natively, unsigned, and a library with known gadgets is loaded.', { hot: 'd g', bad: 'd' }],
        ['action', 'The attacker replaces the cookie with bytes describing an unexpected object graph.', { m: ['a>d:!crafted serialized bytes'], hot: 'a' }],
        ['flow', 'Rebuilding the objects calls methods in the gadget class.', { m: ['d>g:!instantiate and invoke'] }],
        ['failure', 'The chain ends in a call that runs a system command.', { m: ['g>o:!command'], bad: 'o', cia: 'CIA' }],
        ['detect', 'The JVM spawns a shell during request parsing.', { log: 'EDR java -> /bin/sh during GET /home cookie=prefs' }],
      ],
      defense: [
        ['control', 'Preferences are stored as signed JSON with a fixed schema. No type information is read from the client.', { good: 'j' }],
        ['flow', 'A tampered cookie fails signature verification.', { m: ['a>j:!crafted bytes #x'] }],
        ['flow', 'Valid preferences are parsed into plain values only.', { m: ['j>d:plain values #ok'], good: 'd' }],
        ['outcome', 'No objects are created from client data, so gadgets are unreachable.', { good: 'o', cia: 'CIA' }],
      ],
    },
  }),
]
