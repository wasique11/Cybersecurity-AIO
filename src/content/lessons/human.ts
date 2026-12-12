import { defineLesson } from '../schema'

export const human = [
  defineLesson({
    slug: 'insider-threats',
    title: 'Insider Threats',
    cat: 'human',
    level: 'Core',
    aka: ['malicious insider', 'negligent insider', 'data theft by employees'],
    prereq: 'Know authorization and least privilege.',
    needs: ['identity-crypto-basics'],
    def: `An insider threat is harm caused by someone with legitimate access: an employee, contractor, or partner. It can be malicious, such as stealing data before leaving, or unintentional, such as emailing a file to the wrong person.

Insiders are hard to spot because their activity uses real accounts and normal tools.`,
    scenario:
      'A sales manager at Marigold Market accepts a job at a competitor. In their final two weeks they download the full customer list, which their role technically allows, and copy it to a personal cloud drive.',
    conditions: [
      'Access is broader than the role needs, such as full exports for every salesperson.',
      'There is no monitoring of unusual data volume or destinations.',
      'Offboarding does not review recent activity or remove access promptly.',
    ],
    relations: [
      ['data-exfiltration', 'Insiders often exfiltrate data through ordinary channels.'],
      ['what-is-cybersecurity', 'Having access is not the same as being authorized for every use.'],
    ],
    observe: [
      'Large exports or downloads unusual for the person\u2019s history.',
      'Uploads to personal cloud storage or webmail.',
      'Activity spikes around resignation or performance events, which HR and security should handle with care and fairness.',
    ],
    prevent: [
      'Apply least privilege and separate duties for sensitive actions.',
      'Use data loss prevention controls on exports and uploads.',
      'Coordinate HR and security on joiner, mover, and leaver processes.',
      'Build a culture where staff can raise concerns safely.',
    ],
    respond: ['Preserve evidence and involve HR and legal before confronting anyone.', 'Remove access and recover data under legal guidance.'],
    myth: [
      'Insider threats are always malicious people.',
      'Many insider incidents are accidents or are caused by pressure and poor processes. Controls should reduce both.',
    ],
    quiz: [
      [
        'Which control limits what a departing insider can take?',
        ['Longer passwords', 'Least privilege on exports plus alerts for unusual volume', 'A firewall at the internet edge'],
        1,
        'Insiders are already inside. Limiting and watching data access matters most.',
      ],
      [
        'Why are insider threats hard to detect?',
        ['They use legitimate accounts and normal tools', 'They always use malware', 'They only work at night'],
        0,
        'Their actions blend in with normal work.',
      ],
    ],
    src: ['cisa-insider', 'nist-800-53', 'att-ta0010', 'cs-authz'],
    viz: {
      zones: '~Personal accounts: p | Marigold network: m c | Data: d',
      nodes: 'p=Personal cloud drive:cloud; m=Departing manager:insider; c=CRM export:service; d=Customer list:db; l=Least privilege and DLP:control?',
      assume: 'Monitoring of staff must follow law and policy. Only the security pattern is shown.',
      attack: [
        ['setup', 'Sales staff use the CRM to view their own accounts.', { hot: 'c d' }],
        ['precondition', 'Every salesperson can export the whole customer list, and exports are not monitored.', { hot: 'c', bad: 'c' }],
        ['action', 'The departing manager exports all 48,000 customers.', { m: ['m>c:!export all'], hot: 'm' }],
        ['flow', 'The CRM produces the file without question.', { m: ['d>m:customer_list.csv'] }],
        ['impact', 'The file is uploaded to a personal drive.', { m: ['m>p:!upload'], bad: 'd', cia: 'C' }],
        ['detect', 'Proxy logs show a large upload to a consumer cloud service the next day.', { log: 'PROXY user=s.lee upload 212MB to personal storage' }],
      ],
      defense: [
        ['control', 'Exports are limited to the person\u2019s own accounts. Bulk exports need approval. DLP watches uploads.', { good: 'l' }],
        ['flow', 'The bulk export request goes to a manager for approval and is declined.', { m: ['m>l:!export all #x'] }],
        ['flow', 'An attempted upload of customer data to personal storage is blocked.', { m: ['m>p:!upload #x'], log: 'DLP blocked customer data to personal cloud' }],
        ['outcome', 'The data stays inside. HR and security follow the leaver process.', { good: 'd', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'lost-devices',
    title: 'Lost and Stolen Devices',
    cat: 'human',
    level: 'Core',
    aka: ['laptop theft', 'device loss', 'full-disk encryption'],
    prereq: 'Know encryption and authentication basics.',
    needs: ['identity-crypto-basics'],
    def: `Laptops, phones, and tablets get lost or stolen every day. The device is replaceable. The data and the signed-in sessions on it are the real risk.

Full-disk encryption makes stored data unreadable without the unlock secret. Remote management lets an organisation lock or wipe a device and revoke its access.`,
    scenario:
      'A Juniper Health nurse leaves a work tablet on a train. It has a weak four-digit PIN, no disk encryption, and an email app that stays signed in.',
    conditions: [
      'Data is stored unencrypted, or the encryption key is protected by a weak unlock.',
      'Apps remain signed in with long-lived tokens.',
      'The device is not enrolled in management, so it cannot be wiped remotely.',
    ],
    relations: [
      ['insecure-mobile-storage', 'Apps that store secrets carelessly increase the damage of a lost phone.'],
      ['physical-access', 'Device loss is one form of physical exposure.'],
    ],
    observe: [
      'Loss reports from staff.',
      'Sign-ins from the lost device after the reported time.',
      'Management console showing the device last seen location and state.',
    ],
    prevent: [
      'Turn on full-disk encryption on all devices.',
      'Require a strong screen lock and auto-lock.',
      'Enroll devices in management with remote lock and wipe.',
      'Make it easy and blame-free to report losses quickly.',
    ],
    respond: ['Remote lock and wipe the device.', 'Revoke the device\u2019s sessions and certificates.', 'Assess whether a breach notification is required.'],
    myth: [
      'A password on the user account protects the data on a stolen laptop.',
      'Without disk encryption, the drive can be removed and read in another computer, bypassing the login screen.',
    ],
    quiz: [
      [
        'What protects data on a stolen laptop whose drive is removed?',
        ['The Windows login password', 'Full-disk encryption', 'Antivirus'],
        1,
        'Encryption keeps data unreadable even outside the original computer.',
      ],
      [
        'Why report a lost device quickly?',
        ['To get a replacement sooner', 'So it can be locked, wiped, and its sessions revoked before misuse', 'It is only a formality'],
        1,
        'Fast response limits what a finder can do.',
      ],
    ],
    src: ['nist-800-111', 'nist-800-124', 'att-t1200', 'nist-800-88'],
    viz: {
      zones: '~Public place: f | Lost tablet: t | Juniper services: s',
      nodes: 'f=Finder:attacker; t=Tablet storage:phone; s=Email and records:service; m=Encryption and remote wipe:control?',
      assume: 'The finder is assumed to have basic tools, not special forensic capability.',
      attack: [
        ['setup', 'The tablet holds patient messages and stays signed in to email.', { hot: 't s' }],
        ['precondition', 'No disk encryption, a four-digit PIN, and no device management.', { hot: 't', bad: 't' }],
        ['action', 'The finder tries common PINs and reads the storage directly.', { m: ['f>t:!common PINs, direct read'], hot: 'f' }],
        ['flow', 'The signed-in email app opens without any further check.', { m: ['t>s:existing token'] }],
        ['impact', 'Patient messages and records are exposed.', { m: ['s>f:!messages and attachments'], bad: 's', cia: 'C' }],
        ['detect', 'Email sign-in activity continues from the tablet after the loss time.', { log: 'MAIL device=tab-0412 active 3h after loss report' }],
      ],
      defense: [
        ['control', 'The tablet is encrypted, enrolled in management, and needs a strong passcode.', { good: 'm t' }],
        ['flow', 'The nurse reports the loss. IT sends a remote wipe and revokes the device token.', { m: ['m>t:remote wipe #ok', 'm>s:revoke device token #ok'] }],
        ['flow', 'Direct reads of storage return only encrypted data.', { m: ['f>t:!direct read #x'] }],
        ['outcome', 'No patient data is exposed.', { good: 's', cia: 'C' }],
      ],
    },
  }),

  defineLesson({
    slug: 'removable-media',
    title: 'Removable Media Risks',
    cat: 'human',
    level: 'Core',
    aka: ['USB drop', 'USB malware', 'removable storage'],
    prereq: 'Know processes and malware basics.',
    needs: ['devices-os-processes'],
    def: `Removable media means USB drives, memory cards, and external disks. They carry two risks: data leaving on them, and malicious files arriving on them.

Some devices that look like storage can instead act as keyboards and type commands. Removable media can also reach networks that are otherwise isolated from the internet.`,
    scenario:
      'A USB drive labelled "Salary review 2026" is found in the Fernhill School car park. A staff member plugs it into an office PC to find the owner. A file on it looks like a spreadsheet but is a program.',
    conditions: [
      'Computers allow unknown USB devices and run files from them.',
      'Users are curious or want to be helpful.',
      'Isolated networks rely on removable media to move files, creating a path in.',
    ],
    relations: [
      ['worms', 'Some worms have spread through removable media.'],
      ['ot-ics-risks', 'Isolated industrial networks often depend on USB transfers.'],
      ['data-exfiltration', 'Data can leave on a drive as easily as it arrives.'],
    ],
    observe: [
      'Device control logs showing new USB devices.',
      'Programs launched from removable drives.',
      'Unusual keyboard devices appearing.',
    ],
    prevent: [
      'Use device control to allow only approved, encrypted drives.',
      'Disable autorun and block execution from removable media.',
      'Scan media at a dedicated kiosk before use on sensitive networks.',
      'Teach staff to hand found devices to IT instead of plugging them in.',
    ],
    myth: [
      'A USB stick is just storage, so it cannot do anything until I open a file.',
      'Some devices pretend to be keyboards and act immediately. Device control and policies matter.',
    ],
    quiz: [
      [
        'What should staff do with a found USB drive?',
        ['Plug it in to identify the owner', 'Hand it to IT without connecting it', 'Throw it away'],
        1,
        'IT can examine it safely, and it may be evidence.',
      ],
      [
        'How can a USB device run commands without a file being opened?',
        ['It cannot', 'It can identify itself as a keyboard and type', 'Only through Bluetooth'],
        1,
        'Keyboard-emulating devices type keystrokes as if a person were there.',
      ],
    ],
    src: ['att-t1091', 'att-t1200', 'nist-800-53', 'nist-800-82'],
    viz: {
      zones: '~Car park: u | Office PC: p | School network: n',
      nodes: 'u=Found USB drive:file; p=Staff PC:device; n=File server:server; d=Device control:control?',
      assume: 'The device contents are represented only as tokens.',
      attack: [
        ['setup', 'Office PCs connect to the school file server.', { hot: 'p n' }],
        ['precondition', 'PCs accept any USB device and allow programs to run from it.', { hot: 'p', bad: 'p' }],
        ['action', 'A drive with a tempting label is left where staff will find it.', { m: ['u>p:!plugged in'], hot: 'u' }],
        ['flow', 'A file disguised as a spreadsheet runs when opened.', { m: ['u>p:!"Salary review" program'] }],
        ['impact', 'The program reaches out to the file server with the staff member\u2019s access.', { m: ['p>n:!read shares'], bad: 'n', cia: 'CI' }],
        ['detect', 'Endpoint logs show a program executed from drive E:.', { log: 'EDR exec E:\\Salary_review.xlsx.exe user=k.ito' }],
      ],
      defense: [
        ['control', 'Device control allows only approved, encrypted drives. Execution from removable media is blocked.', { good: 'd' }],
        ['flow', 'The unknown drive is refused when connected.', { m: ['u>d:!unknown device #x'], good: 'p' }],
        ['detect', 'The blocked connection is logged, and the drive is handed to IT.', { log: 'DEVICE blocked usb vid=0x1A2B serial unknown' }],
        ['outcome', 'Nothing runs and the network is unaffected.', { good: 'n', cia: 'CI' }],
      ],
    },
  }),

  defineLesson({
    slug: 'physical-access',
    title: 'Physical Access Failures',
    cat: 'human',
    level: 'Core',
    aka: ['tailgating', 'piggybacking', 'badge cloning', 'physical security'],
    prereq: 'Know trust boundaries.',
    needs: ['trust-boundaries'],
    def: `Physical security protects buildings, rooms, and equipment. If someone can walk to a server, a network port, or an unlocked computer, many digital controls can be bypassed.

Tailgating means following an authorised person through a secure door. It works because holding the door is polite.`,
    scenario:
      'A visitor in a delivery uniform follows an employee into Brightmoor Bank\u2019s back office while carrying boxes. Inside, they find an unlocked computer and an active network port in a meeting room.',
    conditions: [
      'Doors that let one badge admit several people.',
      'Staff who feel awkward challenging strangers.',
      'Unlocked screens and live network ports in open areas.',
    ],
    relations: [
      ['removable-media', 'Physical access lets an intruder plug in devices.'],
      ['lost-devices', 'Both are about what happens when hardware is in the wrong hands.'],
      ['trust-boundaries', 'A door is a physical trust boundary.'],
    ],
    observe: [
      'Door sensors reporting more entries than badge reads.',
      'People without visible badges in secure areas.',
      'New devices appearing on network ports.',
    ],
    prevent: [
      'Use turnstiles or mantraps where risk warrants it.',
      'Require visible badges and escorted visitors.',
      'Lock screens automatically and disable unused network ports or use port authentication.',
      'Train and support staff to challenge or report politely.',
    ],
    myth: [
      'Our data is in the cloud, so office security does not matter.',
      'An intruder at an unlocked laptop can use the same cloud sessions as the employee.',
    ],
    quiz: [
      [
        'What is tailgating?',
        ['Following someone through a secured door without badging', 'Reading emails over someone\u2019s shoulder', 'Copying files to USB'],
        0,
        'It defeats access control by exploiting courtesy.',
      ],
      [
        'Which control limits the damage once an intruder is inside?',
        ['Automatic screen lock and port authentication', 'A bigger reception desk', 'Longer passwords'],
        0,
        'They protect devices and networks from walk-up use.',
      ],
    ],
    src: ['cisa-physical', 'att-t1200', 'nist-800-53', 'cisa-insider'],
    viz: {
      zones: '~Street: v | Back office: d c | Network: n',
      nodes: 'v=Visitor in uniform:attacker; d=Badge door:door; c=Unlocked PC:device; n=Network port:network; t=Turnstile and port authentication:control?',
      assume: 'Physical testing must also be authorised in writing.',
      attack: [
        ['setup', 'The back office is protected by a badge door.', { hot: 'd' }],
        ['precondition', 'The door stays open long enough for two people. Screens do not auto-lock.', { hot: 'd c', bad: 'd' }],
        ['action', 'The visitor follows an employee in while carrying boxes.', { m: ['v>d:!follows through'], hot: 'v' }],
        ['flow', 'Inside, they sit at an unlocked computer.', { m: ['v>c:!uses session'] }],
        ['impact', 'They plug a small device into a meeting room port.', { m: ['v>n:!network implant'], bad: 'c n', cia: 'CI' }],
        ['detect', 'The door counted two people for one badge read.', { log: 'DOOR B2 entries=2 badge_reads=1 09:41' }],
      ],
      defense: [
        ['control', 'A turnstile admits one person per badge. Ports require device authentication. Screens auto-lock.', { good: 't' }],
        ['flow', 'The visitor cannot pass without a badge and is directed to reception.', { m: ['v>t:!follow through #x'], good: 'd' }],
        ['flow', 'Even if inside, an unknown device on a port gets no network access.', { m: ['v>n:!unknown device #x'] }],
        ['outcome', 'Office systems stay out of reach.', { good: 'c n', cia: 'CI' }],
      ],
    },
  }),
]
