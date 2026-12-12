import { defineLesson } from '../schema'

export const network = [
  defineLesson({
    slug: 'mitm',
    title: 'Man-in-the-Middle Attacks',
    cat: 'network',
    level: 'Core',
    aka: ['MITM', 'adversary-in-the-middle', 'AiTM', 'on-path attack', 'interception'],
    prereq: 'Know how packets are routed and what TLS protects.',
    needs: ['network-basics', 'identity-crypto-basics'],
    def: `In a man-in-the-middle attack, an attacker places themselves on the path between two parties so traffic passes through them. From that position they can read unprotected data, change it, or impersonate one side to the other.

Many current guides call this an on-path or adversary-in-the-middle attack. MITRE ATT&CK lists it as T1557. Getting on the path is a separate step, often achieved with techniques such as ARP spoofing, DNS spoofing, or a rogue access point.`,
    scenario:
      'A consultant at Fernhill Studio connects to an old internal invoicing tool that still uses plain HTTP. Someone on the same shared office network has positioned a laptop between the consultant and the gateway.',
    conditions: [
      'The attacker must first gain a position on the path, for example on the same local network or by controlling a router or access point.',
      'Plain-text protocols can be read and altered directly.',
      'Correctly validated TLS prevents reading and undetected changes. The attacker then depends on the victim ignoring certificate warnings or on a downgrade to an unprotected protocol.',
      'Phishing proxies are a related variant that sit between a user and a real login page to capture session cookies.',
    ],
    relations: [
      ['arp-spoofing', 'One common way to get on the path within a local network.'],
      ['dns-spoofing', 'Another way: send the victim to the attacker’s address instead.'],
      ['evil-twin', 'A wireless way to become the network itself.'],
      ['session-hijacking', 'A cookie captured in transit can be replayed.'],
    ],
    observe: [
      'Certificate warnings reported by users or blocked by the browser.',
      'Duplicate IP-to-MAC mappings or gateway address changes on a local network.',
      'Logins from a new location immediately after a user signs in.',
    ],
    prevent: [
      'Use TLS everywhere, including internal tools, and enable HSTS on websites.',
      'Never train users to click through certificate warnings.',
      'Use phishing-resistant MFA such as passkeys, which are bound to the real site origin.',
      'Protect local networks with switch features such as dynamic ARP inspection and use segmentation.',
    ],
    myth: [
      'Using any Wi-Fi with a password means nobody can intercept my traffic.',
      'A shared password protects the radio link from outsiders, not from others on the same network. End-to-end TLS is what protects the content.',
    ],
    quiz: [
      [
        'What must an attacker achieve before a man-in-the-middle attack works?',
        ['A position on the network path', 'Physical access to the server', 'The victim’s password'],
        0,
        'Interception requires being on the path. Techniques like ARP or DNS spoofing provide that.',
      ],
      [
        'Why does properly validated TLS defeat most interception?',
        ['It hides the IP address', 'The attacker cannot present a trusted certificate for the real site', 'It makes traffic faster'],
        1,
        'Without the site’s private key, the attacker cannot impersonate it without a warning.',
      ],
    ],
    src: ['att-t1557', 'cs-tls', 'rfc8446', 'rfc6797'],
    viz: {
      zones: '~Shared office network: a | Consultant: u | Invoicing server: s',
      nodes: 'u=Consultant laptop:browser; a=On-path laptop:attacker; s=Invoicing tool (HTTP):server; t=TLS with valid certificate:control?',
      assume: 'How the attacker got on the path is covered in the ARP and DNS lessons.',
      attack: [
        ['setup', 'The consultant and the invoicing tool talk across a shared office network.', { hot: 'u s' }],
        ['precondition', 'The tool uses plain HTTP, and an attacker already sits on the path.', { bad: 's', hot: 'a' }],
        ['action', 'The consultant signs in. The request travels through the attacker’s laptop.', { m: ['u>a:login over HTTP'], hot: 'a' }],
        ['flow', 'The attacker reads the request and forwards it so nothing looks wrong.', { m: ['a>s:!forwarded copy'] }],
        ['failure', 'The password and the session cookie are visible in clear text.', { bad: 'u', cia: 'C' }],
        ['impact', 'The attacker could also alter an invoice’s bank details on the way back.', { m: ['s>a:invoice page', 'a>u:!altered bank details'], cia: 'CI', bad: 'u' }],
        ['detect', 'Network monitoring sees a new device answering for the gateway.', { log: 'IDS gateway 10.0.0.1 now at unexpected hardware address' }],
      ],
      defense: [
        ['control', 'The tool moves to HTTPS with a valid certificate and HSTS.', { good: 't s' }],
        ['flow', 'The attacker can relay encrypted bytes but cannot read or change them.', { m: ['u>a:encrypted login', 'a>s:!relayed ciphertext #ok'], good: 't' }],
        ['outcome', 'Any attempt to substitute a certificate triggers a hard browser error.', { good: 'u', cia: 'CI', log: 'Browser blocked page: certificate not trusted' }],
      ],
    },
  }),

  defineLesson({
    slug: 'arp-spoofing',
    title: 'ARP Spoofing',
    cat: 'network',
    level: 'Intermediate',
    aka: ['ARP cache poisoning', 'ARP poisoning', 'layer 2 spoofing'],
    prereq: 'Know IP addresses and that local networks also use hardware (MAC) addresses.',
    needs: ['network-basics', 'mitm'],
    def: `On a local network, devices use the Address Resolution Protocol (ARP) to learn which hardware address (MAC address) owns an IP address. ARP has no authentication: a device generally accepts replies it receives and updates its cache.

In ARP spoofing, a device on the same local network sends false ARP messages so others map the gateway’s IP address to the attacker’s hardware address. Traffic then flows through the attacker. ATT&CK lists this as T1557.002.`,
    scenario:
      'At Harbourlight Clinic, the front desk computers and a guest kiosk share one flat network segment. A compromised kiosk announces that it is the router.',
    conditions: [
      'The attacker must be on the same local network segment (same broadcast domain). ARP does not cross routers.',
      'The switch does not validate ARP messages.',
      'Effects are local. Traffic to other segments is affected only via the gateway mapping.',
      'TLS still protects content even when ARP is poisoned.',
    ],
    relations: [
      ['mitm', 'ARP spoofing is a way to achieve an on-path position.'],
      ['network-basics', 'Builds on IP addressing and local delivery.'],
      ['dns-spoofing', 'Works at a different layer: names instead of hardware addresses.'],
    ],
    observe: [
      'Two IP addresses claiming the same MAC address, or the gateway MAC changing.',
      'A surge of unsolicited ARP replies from one port.',
      'Switch logs from dynamic ARP inspection dropping packets.',
    ],
    prevent: [
      'Segment networks so guest and kiosk devices are isolated from staff devices.',
      'Enable dynamic ARP inspection and DHCP snooping on managed switches.',
      'Use TLS so interception does not reveal content.',
      'Monitor for ARP anomalies.',
    ],
    myth: [
      'ARP spoofing lets an attacker intercept traffic anywhere on the internet.',
      'It only works within a local network segment, which is why segmentation is such an effective control.',
    ],
    quiz: [
      [
        'Why is ARP easy to spoof?',
        ['It uses weak encryption', 'Replies are not authenticated', 'It only runs at night'],
        1,
        'Devices typically trust ARP replies without checking who sent them.',
      ],
      [
        'Which control most directly blocks spoofed ARP replies on a switch?',
        ['Dynamic ARP inspection', 'A longer Wi-Fi password', 'Disabling DNS'],
        0,
        'DAI checks ARP messages against trusted DHCP bindings.',
      ],
    ],
    src: ['att-t1557-002', 'rfc826', 'cs-segment', 'nist-glossary'],
    viz: {
      zones: '~Guest segment: k | Clinic LAN: d g | Internet: i',
      nodes: 'd=Front desk PC:device; k=Compromised kiosk:attacker; g=Gateway router:network; i=Booking service:server; s=Switch with ARP inspection:control?',
      assume: 'The kiosk is on the same flat segment in the attack. The mechanics are shown conceptually.',
      attack: [
        ['setup', 'The front desk PC sends internet traffic to the gateway router.', { m: ['d>g:to booking service'], hot: 'd g' }],
        ['precondition', 'The kiosk shares the same flat segment and ARP is unauthenticated.', { hot: 'k', bad: 'g' }],
        ['action', 'The kiosk repeatedly announces that it owns the gateway’s IP address.', { m: ['k>d:!I am the gateway'], hot: 'k' }],
        ['flow', 'The PC updates its ARP cache and now sends traffic to the kiosk.', { m: ['d>k:traffic meant for gateway', 'k>g:!forwarded'] }],
        ['failure', 'The kiosk sits on the path for every unencrypted request.', { bad: 'd', cia: 'C' }],
        ['impact', 'Plain-text traffic can be read. Dropping packets causes an outage.', { cia: 'CA', bad: 'd' }],
        ['detect', 'A monitor sees the gateway IP move to a new hardware address.', { log: 'ARPWATCH flip-flop 10.1.0.1 aa:..:01 -> bb:..:7c' }],
      ],
      defense: [
        ['control', 'The kiosk moves to an isolated guest segment and the switch inspects ARP.', { good: 's' }],
        ['flow', 'False ARP replies are dropped because they do not match DHCP bindings.', { m: ['k>s:!I am the gateway #x'], good: 's' }],
        ['outcome', 'The PC keeps the real gateway mapping. Traffic is also protected by TLS.', { m: ['d>g:to booking service #ok'], good: 'd g', cia: 'CA', log: 'SWITCH DAI dropped invalid ARP on port 14' }],
      ],
    },
  }),

  defineLesson({
    slug: 'dns-spoofing',
    title: 'DNS Spoofing and Cache Poisoning',
    cat: 'network',
    level: 'Intermediate',
    aka: ['DNS cache poisoning', 'DNS hijacking', 'forged DNS responses'],
    prereq: 'Know how DNS resolves names to IP addresses.',
    needs: ['network-basics'],
    def: `DNS spoofing makes a name resolve to the wrong address. A user types the right domain but connects to a system the attacker chose.

Cache poisoning is a form of spoofing where a forged answer is accepted by a recursive resolver and stored. Every user of that resolver then receives the false answer until it expires. Other forms include changing a router’s DNS settings or taking over a domain’s registration.`,
    scenario:
      'Maple Row Credit Union’s branch resolver runs old software that does not randomise query details. Members who look up the online banking site could be sent elsewhere.',
    conditions: [
      'For cache poisoning, the resolver must accept a forged response. Modern resolvers randomise ports and query IDs, which makes blind forgery much harder.',
      'DNSSEC validation lets resolvers detect forged answers for signed zones, but only when both the zone is signed and the resolver validates.',
      'An attacker on the path, or controlling the router’s settings, does not need to win a race.',
      'TLS with certificate checks stops users from silently trusting the wrong server.',
    ],
    relations: [
      ['mitm', 'Wrong name resolution is a way to put the attacker on the path.'],
      ['subdomain-takeover', 'A different DNS failure: stale records pointing at unclaimed resources.'],
      ['network-basics', 'Builds on how DNS answers are cached.'],
    ],
    observe: [
      'Resolver answers for a domain that differ from the authoritative servers.',
      'Unexpected spikes in responses for one name with mismatched transaction IDs.',
      'DNSSEC validation failures logged by the resolver.',
    ],
    prevent: [
      'Run maintained resolver software with source port and query ID randomisation.',
      'Sign your zones with DNSSEC and enable validation on resolvers.',
      'Use TLS and HSTS so a wrong destination cannot impersonate the site.',
      'Lock registrar accounts with MFA and registry lock.',
    ],
    myth: [
      'If a website uses HTTPS, DNS attacks cannot affect it.',
      'HTTPS will warn the user, but DNS attacks can still cause outages or work against users who ignore warnings. Both layers need protection.',
    ],
    quiz: [
      [
        'What makes cache poisoning more damaging than spoofing one user?',
        ['It affects every user of the poisoned resolver', 'It deletes the website', 'It changes the domain registration'],
        0,
        'A stored false answer is served to many users until it expires.',
      ],
      [
        'What does DNSSEC add?',
        ['Encryption of web pages', 'Signatures so resolvers can verify DNS answers', 'Faster lookups'],
        1,
        'DNSSEC provides origin authentication and integrity for DNS data.',
      ],
    ],
    src: ['rfc5452', 'rfc4033', 'nist-800-81', 'rfc1035'],
    viz: {
      zones: '~Attacker: a | Member: u | Branch resolver: r | Authoritative DNS: n o',
      nodes: 'u=Member laptop:browser; r=Branch resolver:service; a=Forger:attacker; n=Bank nameserver:directory; o=Online banking:server; v=DNSSEC validation:control?',
      assume: 'The race to forge an answer is shown as a single step. Real conditions vary by resolver.',
      attack: [
        ['setup', 'Members ask the branch resolver for the online banking address.', { m: ['u>r:where is the banking site?'], hot: 'r' }],
        ['precondition', 'The resolver uses predictable query details and does not validate signatures.', { bad: 'r' }],
        ['action', 'The forger floods the resolver with answers that claim to come from the bank.', { m: ['a>r:!forged answer'], hot: 'a' }],
        ['flow', 'One forged answer matches and is stored in the cache.', { bad: 'r', m: ['r>n:real query'] }],
        ['failure', 'Members now receive the attacker’s address for the banking name.', { m: ['r>u:!wrong address'], cia: 'I', bad: 'u' }],
        ['impact', 'Members may reach a look-alike page. Real banking becomes unreachable.', { cia: 'CIA', bad: 'o' }],
        ['detect', 'The resolver answer differs from the authoritative record.', { log: 'DNS monitor bank.example A mismatch: cache 203.0.113.9 vs auth 198.51.100.4' }],
      ],
      defense: [
        ['control', 'The resolver is upgraded, randomises queries, and validates DNSSEC.', { good: 'v r' }],
        ['flow', 'Forged answers fail the signature check and are discarded.', { m: ['a>r:!forged answer #x', 'n>r:signed answer #ok'], good: 'v' }],
        ['outcome', 'Members get the correct address, and TLS confirms the site identity.', { m: ['r>u:correct address #ok'], good: 'u o', cia: 'IA', log: 'RESOLVER validation failed for forged reply, dropped' }],
      ],
    },
  }),

  defineLesson({
    slug: 'replay-attacks',
    title: 'Replay Attacks',
    cat: 'network',
    level: 'Intermediate',
    aka: ['capture-replay', 'message replay'],
    prereq: 'Know how authentication and message signing work.',
    needs: ['identity-crypto-basics'],
    def: `A replay attack reuses a valid message that was captured earlier. The attacker does not need to understand or change the message. Sending it again is enough if the receiver cannot tell old from new.

Encryption and signatures alone do not stop replay. A signed message is still valid the second time. Receivers need freshness checks such as nonces (numbers used once), timestamps, counters, or short-lived tokens.`,
    scenario:
      'Oakfield Storage’s smart gate opens when it receives a signed "open" command from the staff app. The command contains no timestamp or counter.',
    conditions: [
      'The attacker can capture a valid message, for example on the network or from logs.',
      'The receiver accepts the same message more than once.',
      'The message’s effect is useful to repeat, such as opening a door or transferring funds.',
      'Rolling codes, nonces, and challenge-response designs defeat simple replay.',
    ],
    relations: [
      ['session-hijacking', 'Reusing a stolen session token is a form of replay.'],
      ['mitm', 'An on-path position makes capture easier.'],
      ['race-conditions', 'Repeating a request quickly can also abuse missing idempotency.'],
    ],
    observe: [
      'The same message identifier or signature seen more than once.',
      'Commands arriving outside the user’s normal pattern.',
      'Timestamps older than the allowed window.',
    ],
    prevent: [
      'Include a nonce, counter, or timestamp in every signed message and reject repeats.',
      'Use challenge-response so each exchange is unique.',
      'Use short-lived tokens and bind them to the session or device.',
      'Make sensitive operations idempotent with unique request IDs.',
    ],
    myth: [
      'If a message is encrypted and signed, it cannot be abused.',
      'Signatures prove who created a message, not that it is new. Freshness checks are a separate requirement.',
    ],
    quiz: [
      [
        'What stops a replayed signed command?',
        ['A stronger signature algorithm', 'A nonce or counter that the receiver checks for reuse', 'A longer message'],
        1,
        'Freshness checks reject messages seen before.',
      ],
      [
        'Does the attacker need to decrypt a message to replay it?',
        ['Yes, always', 'No, resending the captured message can be enough', 'Only for wireless'],
        1,
        'Replay reuses the message as is.',
      ],
    ],
    src: ['cwe-294', 'nist-glossary', 'cs-authn', 'rfc6238'],
    viz: {
      zones: '~Car park: a | Staff app: u | Gate system: g d',
      nodes: 'u=Staff app:phone; a=Eavesdropper:attacker; g=Gate controller:door; d=Access log:log; n=Nonce and expiry check:control?',
      assume: 'The capture method is not shown. The message content is fictional.',
      attack: [
        ['setup', 'Staff open the gate by sending a signed command from the app.', { m: ['u>g:signed OPEN'], hot: 'g' }],
        ['precondition', 'The command has no timestamp, counter, or nonce.', { bad: 'g' }],
        ['action', 'An eavesdropper records one valid signed command.', { m: ['u>a:!copy captured'], hot: 'a' }],
        ['flow', 'Hours later, the eavesdropper sends the recorded command again.', { m: ['a>g:!same signed OPEN'] }],
        ['failure', 'The signature still verifies, so the gate opens.', { bad: 'g', cia: 'I' }],
        ['impact', 'An unauthorised person enters the storage site after hours.', { cia: 'CI', bad: 'g' }],
        ['detect', 'The log shows an identical command signature reused at 02:10.', { m: ['g>d:duplicate signature'], log: 'GATE open sig=9c1e.. seen before at 17:42' }],
      ],
      defense: [
        ['control', 'Each command now includes a server nonce and a 30 second expiry.', { good: 'n' }],
        ['flow', 'The replayed command carries a used nonce and is rejected.', { m: ['a>g:!old signed OPEN #x'], good: 'g' }],
        ['outcome', 'Only fresh commands from the real app open the gate.', { m: ['u>g:fresh signed OPEN #ok'], good: 'g', cia: 'I', log: 'GATE rejected stale nonce' }],
      ],
    },
  }),

  defineLesson({
    slug: 'network-dos',
    title: 'Network Denial of Service',
    cat: 'network',
    level: 'Core',
    aka: ['DoS', 'flooding', 'SYN flood', 'resource exhaustion'],
    prereq: 'Know TCP connections and that every server has limited capacity.',
    needs: ['network-basics', 'cia-triad'],
    def: `A network denial of service attack makes a system unavailable by exhausting a limited resource: bandwidth, connection tables, or processing power. A single source can be enough when the target has a small capacity or a protocol-level weakness.

A classic example is a SYN flood, which fills a server’s table of half-open TCP connections. RFC 4987 describes this attack and common mitigations such as SYN cookies.`,
    scenario:
      'Brookline Radio streams from a single small server. Someone repeatedly opens TCP connections without completing them, and listeners lose the stream.',
    conditions: [
      'The attacker can send more of a resource than the target can absorb.',
      'Protocol details matter: some attacks exploit state the server keeps for unfinished connections.',
      'A single source is easy to block. Many sources are covered in the DDoS lesson.',
      'Only test availability of systems you own or are authorised to test.',
    ],
    relations: [
      ['denial-of-service', 'The application-layer version of the same goal.'],
      ['ddos', 'The distributed version, which is much harder to filter.'],
      ['cia-triad', 'Directly targets availability.'],
    ],
    observe: [
      'A spike in half-open connections or incoming packets per second.',
      'Most traffic coming from one source or one network.',
      'Service health checks failing while the host itself is still running.',
    ],
    prevent: [
      'Enable kernel protections such as SYN cookies and tune connection limits.',
      'Rate-limit and filter at the network edge.',
      'Use upstream filtering or a content delivery network for public services.',
      'Prepare a response plan with your hosting provider.',
    ],
    myth: [
      'Only huge botnets can cause a denial of service.',
      'A single source can be enough against a small service or a protocol weakness. Capacity and design both matter.',
    ],
    quiz: [
      [
        'What does a SYN flood exhaust?',
        ['The disk', 'The table of half-open TCP connections', 'The DNS cache'],
        1,
        'Each unfinished handshake holds a slot until it times out.',
      ],
      [
        'Which CIA property does denial of service target?',
        ['Confidentiality', 'Integrity', 'Availability'],
        2,
        'The goal is to stop legitimate use.',
      ],
    ],
    src: ['rfc4987', 'att-t1499', 'ncsc-ddos', 'cs-dos'],
    viz: {
      zones: '~Internet: a | Listeners: u | Radio host: s',
      nodes: 'u=Listeners:user; a=Single flooding host:attacker; s=Streaming server:server; c=SYN cookies and edge limits:control?',
      assume: 'Packet counts are illustrative. Traffic is fictional.',
      attack: [
        ['setup', 'Listeners connect to the streaming server over TCP.', { m: ['u>s:TCP handshake'], hot: 's' }],
        ['precondition', 'The server keeps state for each unfinished connection, and the table is small.', { bad: 's' }],
        ['action', 'One host sends many connection openings and never completes them.', { m: ['a>s:!half-open x many'], hot: 'a' }],
        ['flow', 'The connection table fills with entries waiting to time out.', { bad: 's' }],
        ['failure', 'New listeners cannot complete a connection.', { m: ['u>s:TCP handshake #x'], cia: 'A', bad: 's' }],
        ['impact', 'The stream drops for every listener during the attack.', { cia: 'A', bad: 'u' }],
        ['detect', 'Monitoring shows half-open connections climbing from one address.', { log: 'NET SYN_RECV=4096 (max) top source 192.0.2.77' }],
      ],
      defense: [
        ['control', 'SYN cookies remove per-connection state, and the edge limits each source.', { good: 'c' }],
        ['flow', 'The flood is filtered while real handshakes complete normally.', { m: ['a>s:!half-open x many #x', 'u>s:TCP handshake #ok'], good: 's' }],
        ['outcome', 'The stream stays online, and the source is reported to the provider.', { good: 'u s', cia: 'A', log: 'EDGE rate limit applied to 192.0.2.77' }],
      ],
    },
  }),

  defineLesson({
    slug: 'ddos',
    title: 'Distributed Denial of Service',
    cat: 'network',
    level: 'Core',
    aka: ['DDoS', 'botnet attack', 'volumetric attack', 'reflection amplification'],
    prereq: 'Understand network denial of service first.',
    needs: ['network-dos'],
    def: `A distributed denial of service (DDoS) attack uses many sources at once, often compromised devices in a botnet, to overwhelm a target. Because traffic comes from many addresses, blocking one source does not help.

Some DDoS attacks use reflection: they send small requests with a forged source address to third-party services, which send larger replies to the victim. Spoofed source addresses work only where networks do not filter them, which is what BCP 38 ingress filtering addresses.`,
    scenario:
      'Tidewater Council’s public payments site faces a flood of traffic from thousands of addresses during a tax deadline week.',
    conditions: [
      'The attacker controls or can rent many sources, or can abuse reflectors.',
      'The target’s upstream link or application cannot absorb the combined volume.',
      'Reflection attacks require networks that allow spoofed source addresses and exposed services that reply with more data than they receive.',
      'Application-layer DDoS can look like real users, which makes filtering harder.',
    ],
    relations: [
      ['network-dos', 'The single-source version of the same goal.'],
      ['worms', 'Worm infections have historically built botnets.'],
      ['denial-of-service', 'Application-layer resource exhaustion.'],
    ],
    observe: [
      'Traffic volume far above normal from many sources and networks.',
      'Upstream link saturation even when servers are idle.',
      'Large inbound responses to requests you never sent (reflection).',
    ],
    prevent: [
      'Use a DDoS protection or scrubbing service with enough capacity.',
      'Design for scale: content delivery networks and autoscaling for public sites.',
      'Agree an incident plan and contacts with your provider before you need it.',
      'Do not run open reflectors, and filter spoofed traffic leaving your network (BCP 38).',
    ],
    myth: [
      'Adding a firewall rule for the attacker’s IP address will stop a DDoS.',
      'Traffic arrives from thousands of addresses, and volumetric floods can saturate the link before your firewall sees them. Upstream capacity is needed.',
    ],
    quiz: [
      [
        'Why are DDoS attacks hard to block with simple IP rules?',
        ['They use encryption', 'Traffic comes from many sources at once', 'They only last a second'],
        1,
        'Distributed sources make per-address blocking ineffective.',
      ],
      [
        'Where is volumetric DDoS usually best absorbed?',
        ['On the web server', 'Upstream at a provider or scrubbing service', 'In the database'],
        1,
        'The flood must be filtered before it saturates your link.',
      ],
    ],
    src: ['cisa-ddos', 'att-t1498', 'ncsc-ddos', 'rfc2827'],
    viz: {
      zones: '~Internet: b r | Residents: u | Council network: s',
      nodes: 'u=Residents paying bills:user; b=Botnet devices:attacker; r=Open reflectors:service; s=Payments site:server; p=Upstream scrubbing service:control?',
      assume: 'Volumes are illustrative. Reflection is shown conceptually without protocol details.',
      attack: [
        ['setup', 'Residents use the payments site during a busy deadline week.', { m: ['u>s:payment pages'], hot: 's' }],
        ['precondition', 'The site sits behind one link with no upstream protection.', { bad: 's' }],
        ['action', 'Thousands of botnet devices send requests at the same moment.', { m: ['b>s:!flood from many sources'], hot: 'b' }],
        ['flow', 'Reflectors add large replies aimed at the council.', { m: ['b>r:!small spoofed requests', 'r>s:!large replies'] }],
        ['failure', 'The link saturates before traffic reaches any firewall rule.', { bad: 's', cia: 'A' }],
        ['impact', 'Residents cannot pay bills before the deadline.', { m: ['u>s:payment pages #x'], cia: 'A', bad: 'u' }],
        ['detect', 'Link utilisation hits 100 percent with traffic from many networks.', { log: 'NETFLOW 38k sources, inbound 98% of link, many replies never requested' }],
      ],
      defense: [
        ['control', 'Traffic is routed through an upstream scrubbing service with large capacity.', { good: 'p' }],
        ['flow', 'Flood and reflected traffic are filtered upstream. Clean requests pass.', { m: ['b>p:!flood #x', 'u>p:payment pages #ok'], good: 'p' }],
        ['outcome', 'Residents complete payments while the attack continues against the provider.', { good: 'u s', cia: 'A', log: 'SCRUBBING mitigation active, clean traffic forwarded' }],
      ],
    },
  }),
]
