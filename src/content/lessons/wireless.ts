import { defineLesson } from '../schema'

export const wireless = [
  defineLesson({
    slug: 'rogue-access-points',
    title: 'Rogue Access Points',
    cat: 'wireless',
    level: 'Core',
    aka: ['rogue AP', 'unauthorised wireless access point', 'shadow Wi-Fi'],
    prereq: 'Know what a network segment is and why the internal network is trusted more than the internet.',
    needs: ['network-basics', 'trust-boundaries'],
    def: `A rogue access point is a wireless access point connected to an organisation’s network without approval. It may be plugged in by a well-meaning employee who wants better coverage, or by an attacker who wants a way in from the car park.

Either way, it creates a new, unmanaged entry point that bypasses the controls on the official wireless network. NIST SP 800-153 recommends regular monitoring to detect them.`,
    scenario:
      'At Copperleaf Logistics, a warehouse supervisor plugs a cheap consumer router into a wall port so handheld scanners get a better signal. It has no password and bridges straight to the internal network.',
    conditions: [
      'A network port accepts any device without authentication.',
      'The rogue device has weak or no wireless security.',
      'The signal reaches places outside the building, such as a car park.',
      'No one scans for unknown wireless networks or new devices on the wired side.',
    ],
    relations: [
      ['evil-twin', 'A different attack: a fake network that imitates a real one to lure users.'],
      ['physical-access', 'Installing the device usually requires access to a network port.'],
      ['lateral-movement', 'A rogue entry point leads straight into internal systems.'],
    ],
    observe: [
      'Wireless intrusion detection reporting an unknown network name or transmitter.',
      'A new hardware address appearing on a switch port.',
      'Internal traffic originating from an unmanaged network address translation device.',
    ],
    prevent: [
      'Require device authentication on wired ports (for example 802.1X network access control).',
      'Provide good official coverage so staff do not need workarounds.',
      'Run regular wireless surveys or continuous wireless intrusion detection.',
      'Disable unused network ports.',
    ],
    myth: [
      'Rogue access points are always installed by attackers.',
      'Many are set up by staff trying to solve a coverage problem. The risk is the same, so policy and good official Wi-Fi both matter.',
    ],
    quiz: [
      [
        'Why is a rogue access point dangerous even if installed with good intentions?',
        ['It slows the internet', 'It creates an unmanaged entry into the internal network', 'It changes passwords'],
        1,
        'It bypasses the controls on the official network.',
      ],
      [
        'Which control stops an unknown device from joining through a wall port?',
        ['Port-based network access control', 'A longer Wi-Fi name', 'Antivirus on laptops'],
        0,
        'Port authentication refuses devices that cannot prove who they are.',
      ],
    ],
    src: ['nist-800-153', 'att-t1200', 'cs-segment', 'nist-800-53'],
    viz: {
      zones: '~Car park: a | Warehouse floor: r | Internal network: s d',
      nodes: 'a=Outsider in car park:attacker; r=Unapproved router:wifi; s=Inventory server:server; d=Network monitoring:log; n=Port authentication:control?',
      assume: 'The router is installed with good intentions. The outsider is fictional.',
      attack: [
        ['setup', 'The warehouse has an official, managed Wi-Fi network and a wired internal network.', { hot: 's' }],
        ['precondition', 'Wall ports accept any device. A supervisor plugs in an open consumer router.', { bad: 'r' }],
        ['action', 'An outsider in the car park notices an open network and joins it.', { m: ['a>r:!join open Wi-Fi'], hot: 'a' }],
        ['flow', 'The router bridges the outsider straight onto the internal network.', { m: ['r>s:!internal traffic'] }],
        ['failure', 'The outsider is now inside the trust boundary without any login.', { bad: 's', cia: 'C' }],
        ['impact', 'Internal services are exposed to anyone within radio range.', { cia: 'CI', bad: 's' }],
        ['detect', 'Monitoring sees an unknown device on port 22 and an unknown network name.', { m: ['r>d:new hardware address'], log: 'WIDS unknown SSID "Linksys-4F" on-site, switch port 22 new MAC' }],
      ],
      defense: [
        ['control', 'Wall ports require device authentication. Official Wi-Fi coverage is improved.', { good: 'n' }],
        ['flow', 'The unapproved router cannot authenticate, so the port stays closed.', { m: ['r>s:!bridge attempt #x'], good: 'n' }],
        ['outcome', 'Wireless scans alert on any unknown network, and staff use the managed Wi-Fi.', { good: 's d', cia: 'CI', log: 'NAC port 22 auth failed, access denied' }],
      ],
    },
  }),

  defineLesson({
    slug: 'evil-twin',
    title: 'Evil Twin Wi-Fi',
    cat: 'wireless',
    level: 'Core',
    aka: ['evil twin access point', 'fake hotspot', 'Wi-Fi impersonation'],
    prereq: 'Understand man-in-the-middle attacks and rogue access points.',
    needs: ['mitm', 'rogue-access-points'],
    def: `An evil twin is a wireless network set up to look like a legitimate one, usually with the same name. Devices and people may connect to it because they cannot easily tell the two apart.

Once a victim is connected, the attacker controls their network path. That can be used to show a fake sign-in page (a captive portal) or to intercept unprotected traffic.`,
    scenario:
      'At the Larchwood Conference Centre, attendees connect to "Larchwood-Guest". Someone in the lobby broadcasts an open network with the same name and a fake "Sign in with your work account" page.',
    conditions: [
      'The legitimate network is open or uses a shared password that the attacker also knows.',
      'Devices auto-join networks by name.',
      'Users enter credentials into captive portals without checking the address.',
      'Enterprise Wi-Fi with server certificate validation, and end-to-end TLS, make this much harder.',
    ],
    relations: [
      ['rogue-access-points', 'An unapproved device on your network. An evil twin imitates your network.'],
      ['mitm', 'Connecting to the twin puts the attacker on the path.'],
      ['phishing', 'The fake sign-in page is a phishing technique.'],
    ],
    observe: [
      'Wireless monitoring reporting two transmitters with the same network name.',
      'Users reporting an unexpected sign-in page on guest Wi-Fi.',
      'Sign-ins from an unusual network shortly after users join Wi-Fi.',
    ],
    prevent: [
      'Use WPA3-Enterprise or WPA2-Enterprise with server certificate validation for staff.',
      'Use TLS everywhere and phishing-resistant MFA bound to the real site.',
      'Teach users never to enter work credentials into Wi-Fi portals.',
      'Turn off auto-join for open networks on managed devices.',
    ],
    myth: [
      'If the network name is exactly right, it is the real network.',
      'Network names can be copied by anyone. Only authenticated enterprise Wi-Fi proves the network’s identity.',
    ],
    quiz: [
      [
        'What makes an evil twin convincing?',
        ['It uses the same network name as a trusted network', 'It is faster', 'It needs no power'],
        0,
        'Devices and people often recognise networks only by name.',
      ],
      [
        'Which defense stops credential theft even if a user joins the twin?',
        ['Phishing-resistant MFA bound to the real site', 'A strong guest Wi-Fi password', 'Turning up screen brightness'],
        0,
        'Passkeys and similar methods will not sign in to a fake origin.',
      ],
    ],
    src: ['nist-800-153', 'att-t1557', 'cisa-phishing', 'cs-mfa'],
    viz: {
      zones: '~Lobby: e | Attendee: u | Venue network: w s',
      nodes: 'u=Attendee phone:phone; e=Lookalike network:attacker; w=Real guest Wi-Fi:wifi; s=Work sign-in service:server; k=Enterprise Wi-Fi and passkeys:control?',
      assume: 'The fake portal is shown as a labelled token, not a working page.',
      attack: [
        ['setup', 'Attendees join the venue’s open guest Wi-Fi by name.', { m: ['u>w:join "Larchwood-Guest"'], hot: 'w' }],
        ['precondition', 'The guest network is open, and phones auto-join any network with that name.', { bad: 'w' }],
        ['action', 'A device in the lobby broadcasts the same name with a stronger signal.', { m: ['e>u:!"Larchwood-Guest" beacon'], hot: 'e' }],
        ['flow', 'The phone joins the twin and is shown a fake work sign-in page.', { m: ['u>e:join', 'e>u:!fake sign-in page'] }],
        ['failure', 'The attendee types a work password into the attacker’s page.', { m: ['u>e:password'], bad: 'u', cia: 'C' }],
        ['impact', 'The attacker can try that password against the real service.', { m: ['e>s:!sign in as attendee'], cia: 'CI', bad: 's' }],
        ['detect', 'Wireless monitoring sees a duplicate network name from an unknown transmitter.', { log: 'WIDS duplicate SSID "Larchwood-Guest" from unknown BSSID' }],
      ],
      defense: [
        ['control', 'Staff use enterprise Wi-Fi that proves the network’s identity, and sign in with passkeys.', { good: 'k' }],
        ['flow', 'A passkey will not sign in to a fake origin, so there is nothing to type.', { m: ['e>u:!fake sign-in page #x'], good: 'u' }],
        ['outcome', 'The twin gains no credentials, and security staff locate the transmitter.', { m: ['u>s:passkey sign-in #ok'], good: 's', cia: 'C', log: 'SOC rogue transmitter located in lobby, removed' }],
      ],
    },
  }),

  defineLesson({
    slug: 'insecure-mobile-storage',
    title: 'Insecure Mobile Data Storage',
    cat: 'wireless',
    level: 'Core',
    aka: ['insecure data storage', 'mobile data leakage', 'plaintext tokens on device'],
    prereq: 'Know what a session token is and why devices get lost.',
    needs: ['web-basics', 'lost-devices'],
    def: `Insecure mobile data storage means an app keeps sensitive data, such as tokens, passwords, or personal records, in places on the device that are not protected well enough. Examples include plain preference files, shared storage, logs, or backups.

Mobile platforms provide secure storage for secrets, such as the iOS Keychain and the Android Keystore. OWASP MASVS lists secure storage as a core requirement for mobile apps.`,
    scenario:
      'The Pebblebrook Pharmacy app stores the user’s long-lived session token and prescription history in a plain text file. The file is included in unencrypted device backups.',
    conditions: [
      'Sensitive data is written to storage without platform protection.',
      'Another party can reach that storage: a lost unlocked device, a malicious app with broad access, a rooted device, or an exposed backup.',
      'Tokens stored are long-lived and not bound to the device.',
      'Modern platforms isolate app data by default, so exposure usually needs one of the conditions above.',
    ],
    relations: [
      ['lost-devices', 'A lost device is one way stored data is exposed.'],
      ['sensitive-data-exposure', 'The same outcome, from a mobile storage cause.'],
      ['malicious-app-permissions', 'Broad permissions can let other apps reach shared storage.'],
    ],
    observe: [
      'Mobile security testing finds secrets in preferences, logs, or caches.',
      'Session tokens used from a new device without a fresh sign-in.',
      'Backups that include app data containing personal information.',
    ],
    prevent: [
      'Store secrets only in the platform Keychain or Keystore.',
      'Avoid storing sensitive data at all when the server can provide it on demand.',
      'Use short-lived tokens bound to the device, and exclude sensitive files from backups.',
      'Keep sensitive data out of logs and screenshots.',
    ],
    myth: [
      'Data inside an app is private because other apps cannot see it.',
      'Sandboxing helps, but backups, shared storage, logs, and rooted or lost devices can still expose it.',
    ],
    quiz: [
      [
        'Where should a mobile app store a session token?',
        ['A plain preferences file', 'The platform Keychain or Keystore', 'The photo gallery'],
        1,
        'Platform secure storage uses hardware-backed protection where available.',
      ],
      [
        'What reduces damage if a stored token leaks?',
        ['Long expiry', 'Short lifetime and device binding', 'Larger token size'],
        1,
        'A short-lived, bound token is less useful elsewhere.',
      ],
    ],
    src: ['owasp-masvs', 'cs-mobile', 'android-storage', 'apple-security'],
    viz: {
      zones: '~Backup or lost device: a | Phone: p f | Pharmacy cloud: s',
      nodes: 'p=Pharmacy app:phone; f=Plain text file:file; a=Person with backup copy:attacker; s=Pharmacy API:api; k=Keychain or Keystore:key?',
      assume: 'How the backup was obtained is not shown. Data is fictional.',
      attack: [
        ['setup', 'The app signs in once and keeps the user signed in for months.', { m: ['s>p:long-lived token'], hot: 'p' }],
        ['precondition', 'The token and prescription list are written to a plain text file.', { m: ['p>f:token + history'], bad: 'f' }],
        ['action', 'Someone obtains an unencrypted backup of the phone.', { m: ['f>a:!backup copy'], hot: 'a' }],
        ['flow', 'They read the file and copy the token.', { bad: 'f' }],
        ['failure', 'The token works from any device because it is not bound to the phone.', { m: ['a>s:!request with copied token'], cia: 'C', bad: 's' }],
        ['impact', 'Prescription history and saved address are exposed.', { m: ['s>a:!patient records'], cia: 'C', bad: 'p' }],
        ['detect', 'The API sees the same token used from a new device and country.', { log: 'API token t-55 used from unknown device, prior device id mismatch' }],
      ],
      defense: [
        ['control', 'Secrets move to the Keychain or Keystore, and records are fetched on demand.', { good: 'k p' }],
        ['flow', 'The backup no longer contains the token, and tokens are device-bound.', { m: ['k>a:!nothing readable #x'], good: 'k' }],
        ['outcome', 'A copied token from elsewhere is refused.', { m: ['p>s:bound short-lived token #ok'], good: 's', cia: 'C', log: 'API device binding check failed, token rejected' }],
      ],
    },
  }),

  defineLesson({
    slug: 'malicious-app-permissions',
    title: 'Malicious App Permissions',
    cat: 'wireless',
    level: 'Core',
    aka: ['permission abuse', 'over-privileged apps', 'accessibility abuse'],
    prereq: 'Understand authorization and least privilege.',
    needs: ['identity-crypto-basics'],
    def: `Mobile apps must ask for permissions to reach sensitive features: contacts, location, microphone, SMS, notifications, or accessibility services. A malicious or over-reaching app asks for more than it needs and uses those permissions against the user.

Some permissions are especially powerful. Accessibility services, for example, can read the screen and act on the user’s behalf. Platforms show prompts, but users often accept them without reading.`,
    scenario:
      'A free "Flashlight Plus" app on an unofficial store asks for SMS, contacts, and accessibility access. A Quillmoor Bank customer installs it and taps Allow on every prompt.',
    conditions: [
      'The user installs an app, often from outside the official store.',
      'The user grants permissions the app does not need for its stated purpose.',
      'The permission gives access to data or actions with value, such as SMS codes or screen content.',
      'Platform review, runtime prompts, and enterprise policies reduce but do not remove the risk.',
    ],
    relations: [
      ['spyware', 'Permission abuse is a common way mobile spyware collects data.'],
      ['mobile-phishing', 'A link in a message often leads to the malicious app.'],
      ['account-takeover', 'Intercepted codes can lead to account takeover.'],
    ],
    observe: [
      'Apps requesting permissions unrelated to their function.',
      'Mobile device management reporting sideloaded apps or accessibility services enabled.',
      'Bank sign-ins with one-time codes from an unfamiliar device.',
    ],
    prevent: [
      'Install apps only from official stores and review requested permissions.',
      'Use mobile device management to block sideloading on work devices.',
      'Prefer authentication factors that cannot be read from SMS, such as passkeys.',
      'Review and revoke permissions periodically.',
    ],
    myth: [
      'If an app is popular or free, its permissions must be safe.',
      'Permissions should match the feature. A flashlight has no reason to read your messages.',
    ],
    quiz: [
      [
        'Which permission request is a warning sign for a flashlight app?',
        ['Camera flash control', 'Reading SMS messages', 'Vibrate'],
        1,
        'Reading SMS is unrelated and can expose one-time codes.',
      ],
      [
        'Why are accessibility services sensitive?',
        ['They change the font size only', 'They can read the screen and act for the user', 'They use more battery'],
        1,
        'That power helps people with disabilities and can be abused by malware.',
      ],
    ],
    src: ['android-perms', 'att-mobile', 'owasp-masvs', 'nist-800-124'],
    viz: {
      zones: '~Unofficial store: a | Phone: u m | Bank: b',
      nodes: 'u=Customer:user; m=Flashlight app:phone; a=App author:attacker; b=Bank sign-in:server; p=Permission review and MDM:control?',
      assume: 'App behaviour is described, not implemented. Names are fictional.',
      attack: [
        ['setup', 'The customer looks for a flashlight app outside the official store.', { hot: 'u' }],
        ['precondition', 'The phone allows sideloading, and the customer accepts every prompt.', { bad: 'u' }],
        ['action', 'The app requests SMS, contacts, and accessibility access.', { m: ['a>m:!install with broad permissions'], hot: 'm' }],
        ['flow', 'The customer taps Allow, and the app reads incoming SMS codes.', { m: ['u>m:Allow all', 'b>m:SMS one-time code'], bad: 'm' }],
        ['failure', 'The app forwards the code to its author.', { m: ['m>a:!copied code'], cia: 'C', bad: 'm' }],
        ['impact', 'With a stolen password and the code, the author signs in to the bank.', { m: ['a>b:!sign in with code'], cia: 'CI', bad: 'b' }],
        ['detect', 'The bank sees a sign-in from a new device seconds after an SMS code was sent.', { log: 'BANK OTP used from new device 8s after delivery, risk high' }],
      ],
      defense: [
        ['control', 'The device blocks sideloading, and the bank offers passkeys instead of SMS codes.', { good: 'p' }],
        ['flow', 'The app cannot be installed, and there is no SMS code to steal.', { m: ['a>m:!install request #x'], good: 'p' }],
        ['outcome', 'The customer signs in with a passkey that apps cannot read.', { m: ['u>b:passkey sign-in #ok'], good: 'b u', cia: 'CI', log: 'MDM sideload blocked by policy' }],
      ],
    },
  }),

  defineLesson({
    slug: 'mobile-phishing',
    title: 'Mobile Phishing',
    cat: 'wireless',
    level: 'Core',
    aka: ['mobile phishing', 'app-based phishing', 'QR code phishing', 'quishing'],
    prereq: 'Understand phishing and smishing first.',
    needs: ['phishing', 'smishing'],
    def: `Mobile phishing is phishing aimed at phones through any channel: SMS, messaging apps, social media, email apps, or QR codes. Small screens hide full addresses, and people often act quickly on their phones.

It overlaps with smishing, which is specifically SMS. This lesson focuses on what makes the mobile setting different: shortened addresses, QR codes that hide the destination, and lures to install apps.`,
    scenario:
      'At Fairgate Car Park, a sticker on the pay machine shows a QR code that says "Pay faster here". Scanning it opens a page that asks for card details.',
    conditions: [
      'The user cannot easily see or check the full destination before acting.',
      'The lure fits a real situation, such as paying for parking or tracking a parcel.',
      'The page asks for data or an app install that the real service would not need.',
      'Browser and carrier filters catch some, but new pages appear quickly.',
    ],
    relations: [
      ['smishing', 'The SMS-specific form of mobile phishing.'],
      ['malicious-app-permissions', 'Some lures lead to installing a malicious app.'],
      ['phishing', 'The general technique across all channels.'],
    ],
    observe: [
      'Reports of stickers or posters with QR codes that differ from official signage.',
      'Payment disputes linked to a single unofficial domain.',
      'Messaging app reports of the same link sent to many users.',
    ],
    prevent: [
      'Preview the full address before opening a QR code or link.',
      'Pay through the official app or by typing the known address.',
      'Use passkeys and card controls so captured details are less useful.',
      'Organisations should inspect public signage and publish their official payment methods.',
    ],
    myth: [
      'A QR code on an official machine must be official.',
      'Anyone can place a sticker over or beside a real code. Check the destination before trusting it.',
    ],
    quiz: [
      [
        'Why is phishing harder to spot on a phone?',
        ['Phones cannot show links', 'Small screens and QR codes hide the full destination', 'Phones block all scams'],
        1,
        'Hidden or shortened destinations make checks harder.',
      ],
      [
        'What is the safest way to pay for parking from a sign?',
        ['Scan any QR code', 'Use the official app or type the known address', 'Reply to a text'],
        1,
        'Going to a known destination avoids the lure entirely.',
      ],
    ],
    src: ['ftc-phishing', 'cisa-phishing', 'att-mobile', 'cisa-mobile'],
    viz: {
      zones: '~Lookalike site: a | Driver: u | Car park operator: s',
      nodes: 'u=Driver phone:phone; a=Sticker author:attacker; s=Official payment page:server; c=Preview and official app:control?',
      assume: 'The page is shown as a labelled token. No real QR code or address is used.',
      attack: [
        ['setup', 'Drivers pay for parking at a machine or through the official website.', { hot: 's' }],
        ['precondition', 'A sticker with a lookalike QR code is placed on the machine.', { m: ['a>u:!sticker QR code'], bad: 'u' }],
        ['action', 'The driver scans the code and a payment page opens.', { m: ['u>a:open page'], hot: 'a' }],
        ['flow', 'The small screen shows a short address that looks plausible.', { bad: 'u' }],
        ['failure', 'The driver enters card details on the lookalike page.', { m: ['u>a:card details'], cia: 'C', bad: 'u' }],
        ['impact', 'The card is used for fraud, and the driver still gets a parking fine.', { cia: 'CI', bad: 'u' }],
        ['detect', 'Several drivers dispute charges to the same unknown merchant.', { log: 'CARD ISSUER cluster of disputes, merchant "fairgate-pay" unregistered' }],
      ],
      defense: [
        ['control', 'The driver previews the destination and uses the operator’s app.', { good: 'c' }],
        ['flow', 'The preview shows an unfamiliar domain, so the driver stops.', { m: ['u>a:open page #x'], good: 'u' }],
        ['outcome', 'Payment goes through the official channel, and the sticker is reported and removed.', { m: ['u>s:payment #ok'], good: 's', cia: 'C', log: 'OPERATOR sticker removed from machine 4' }],
      ],
    },
  }),
]
