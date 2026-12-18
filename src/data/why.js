// Shown only after a miss or "I don't know". Quiz choices stay on the short def.
const why = {
  "laptop-parts/lithium-ion-battery":
    "This chemistry is what almost every laptop ships with today. It does not need to be fully drained before charging, the way old nickel batteries did. It slowly holds less charge as the cycle count climbs, which is why a swollen or short-lived pack gets replaced rather than reconditioned.",

  "laptop-parts/keycap":
    "Only the plastic top of one key comes off. The switch or scissor mechanism underneath usually stays. If several keys are dead, or the whole typing surface is, you are looking at the keyboard assembly, not a pile of caps.",

  "laptop-parts/laptop-keyboard":
    "On most laptops the keys are one glued or clipped assembly, not a desktop-style board you swap key by key. A wide ribbon plugs into the motherboard under the palm rest. A single loose cap is a different, smaller repair.",

  "laptop-parts/laptop-ram-upgrade":
    "Laptop memory is a SO-DIMM (Small Outline DIMM), the short stick, and it lives under a door or the keyboard. Some thin models solder the chips down, so there is nothing to add. A desktop DIMM will not fit the slot.",

  "laptop-parts/hdd-to-ssd-migration":
    "The point of this job is keeping the user's files and the installed system. You copy the old disk onto the new one first, then physically swap. Formatting the new drive and reinstalling from scratch is a different project and wipes what was there.",

  "laptop-parts/wireless-card":
    "This is the little M.2 board that does Wi-Fi and usually Bluetooth. The antenna leads do not live on the card. They are thin wires that run up into the screen and snap onto the card's round posts. Pulling the card without unsnapping those wires rips the leads.",

  "laptop-parts/wi-fi-antenna-wires":
    "These are the coax pigtails, not the radio itself. They start at the wireless card's antenna posts and run up the hinge into the display housing, where the actual antennas sit. A missing snap-on lead is why a new card shows terrible range.",

  "laptop-parts/dc-jack":
    "This is the round socket the power brick plugs into, on the side of the chassis. It feeds the charging circuit. A loose jack can look like a bad battery or a dead brick, but wiggling the plug makes the charge light flicker because the socket itself is cracked off the board.",

  "laptop-parts/laptop-speakers":
    "These are the tiny drivers screwed into the base or the screen bezel, with their own wire harness. No sound after a drop is often a torn speaker or a disconnected harness, not the audio chip. An external headset uses a different path and can still work.",

  "laptop-parts/smart-card-reader":
    "A chip card slides into this slot so the machine can prove who is logging in. It is not a fingerprint reader and not a SIM tray. Companies use it for badge-style login. If the slot is dead, the card and the reader cable are the first things to check.",

  "laptop-parts/biometric-login":
    "The laptop is matching a fingerprint or a face, not a password and not a chip card. The sensor is a separate part in the palm rest or the bezel. If the sensor fails, the account should still have a PIN or password fallback. A smart card reader is the chip-card version of the same idea.",

  "laptop-parts/laptop-webcam":
    "The camera is built into the top of the screen bezel, often with a sliding shutter so the lens is physically blocked. A black image with the shutter open is a camera or cable problem. A microphone mute is separate: you can have video and no sound, or the reverse.",

  "laptop-parts/laptop-microphone":
    "The mic is a tiny hole in the bezel, not the camera next to it. Many laptops have a mute key that kills only the mic. If a call has video but the other person hears nothing, this is the part to check, not the webcam.",

  "laptop-parts/privacy-screen":
    "This is a film on the panel that blacks out the picture unless you are straight in front of it. People beside you see a dark display. It does not turn the camera off and it is not a shutter. Shoulder-surfing is the problem it solves.",

  "mobile-connections/tethering":
    "The phone's cellular data is shared with one computer through a cable or a Bluetooth link. The computer is not joining a Wi-Fi network the phone created. That Wi-Fi version is a mobile hotspot. Tethering is the wired or paired, one-device version.",

  "mobile-connections/mobile-hotspot":
    "The phone becomes a small Wi-Fi access point and other devices join it, using the phone's cellular plan for internet. A USB or Bluetooth share to a single computer is tethering. A hotspot can serve several devices at once and shows up in their Wi-Fi lists.",

  "mobile-connections/bluetooth-pairing":
    "Pairing is the one-time handshake: the devices discover each other and you confirm a code so they trust each other later. After that they reconnect without the code. Standing close enough to tap is NFC (Near-Field Communication), a different radio used for payments and quick setup.",

  "mobile-connections/lightning":
    "This is Apple's older reversible 8-pin plug, on iPhones and iPads before they moved to USB-C. It is not USB-C, even though both flip over. Cables and docks for one will not seat in the other without an adapter.",

  "mobile-connections/usb-c-phone-charging":
    "The oval reversible port on current Android phones and newer iPhones carries both charge and data. Lightning is the older Apple 8-pin shape. A phone that will not charge is often lint packed in this port, not a dead battery.",

  "mobile-connections/serial-connection":
    "This is an old RS-232 (Recommended Standard 232) link, the kind a console cable uses. Phones almost never have it. You still see it on industrial gear and on switch or router consoles. It is not USB and not Bluetooth.",

  "mobile-connections/nfc-connection":
    "The radios only work when the devices are almost touching, a few centimeters. That tap is how a phone pays or how two phones bump to start pairing. Bluetooth still works across a room after the devices have been paired, so range is how you tell them apart.",

  "mobile-accessories/stylus":
    "A pen for the glass: precise taps, drawing, and handwriting. It is an input tool, not a pointing pad you rest your fingers on. A drawing pad is the separate tablet surface on the desk. The stylus talks to the screen's digitizer layer.",

  "mobile-accessories/headset":
    "You get speakers and a microphone in one, so a call works without holding the phone. Speakers alone do not pick up your voice. It can be a 3.5 mm plug, USB, or a Bluetooth pair.",

  "mobile-accessories/external-speakers":
    "These only play sound louder than the built-in drivers. There is no microphone, so they do not replace a headset on a call. Connection is Bluetooth, USB, or the headphone jack.",

  "mobile-accessories/external-webcam":
    "A clip-on or USB camera you add when the built-in one is poor, covered, or missing, common on a desktop. It is not the laptop's bezel camera. Video calls are the usual job.",

  "mobile-accessories/docking-station":
    "One connection turns the laptop into a desk setup: monitors, network, USB devices, and power. A real dock can also add expansion the laptop did not have, such as extra slots. A port replicator only copies ports that already exist and does not add slots.",

  "mobile-accessories/port-replicator":
    "It duplicates the laptop's existing ports onto one plug so you connect the desk gear once. It does not add new kinds of expansion, like extra card slots. That extra capability is what makes something a dock instead.",

  "mobile-accessories/trackpad":
    "Your finger slides on a surface to move the pointer. Built in, it sits in the palm rest. An external one is just a USB or Bluetooth version of the same surface. A drawing pad is pressure-sensitive and meant for a pen, not general pointing.",

  "mobile-accessories/drawing-pad":
    "The surface reads how hard the pen presses, so line thickness changes. That is for art. A trackpad only reports where the finger is, for moving a cursor. A stylus on the laptop screen is using the screen's own digitizer, not a separate pad.",

  "cellular/3g":
    "This generation was the first widely used mobile broadband, only a few megabits per second, and carriers have shut most of it down. 4G LTE (Long Term Evolution) replaced it at roughly 150 Mbps. If a phone only shows this, it is on a leftover or roaming network, not a modern plan.",

  "cellular/4g-lte":
    "LTE (Long Term Evolution) is the generation still carrying a lot of phone traffic, on the order of 150 Mbps, with LTE Advanced roughly doubling that. 3G was the slow generation before it. 5G is the one after, with much lower delay and multi-gigabit peaks. The name to memorize is the generation, not a Wi-Fi standard.",

  "cellular/5g":
    "This is the current cellular generation, with peaks up toward 10 Gbps and very little delay. It is not a Wi-Fi standard. Wi-Fi 5 and Wi-Fi 6 are local wireless. A phone uses this radio to reach the carrier's towers.",

  "cellular/sim-card":
    "The small removable chip is what ties the phone to a carrier account. The phone's own hardware ID is the IMEI (International Mobile Equipment Identity), which stays even if you swap this chip. An eSIM (Embedded SIM) is the same idea built into the phone so there is no card to move.",

  "cellular/esim":
    "The subscriber identity is a rewritable chip soldered inside the phone. You change carriers by downloading a profile, not by popping a tray. A physical SIM is the removable card version. The phone hardware ID, the IMEI, is a different number and does not move when the profile changes.",

  "cellular/gps":
    "The phone listens to satellites and needs about four of them in view to compute a position. Wi-Fi networks and cell towers are not part of this fix. Those get added by location services when you are indoors and the sky is blocked.",

  "cellular/location-services":
    "The phone blends satellite fixes with nearby Wi-Fi names and cell towers, so it can still place you inside a building. GPS (Global Positioning System) alone is only the satellite part and fails under a roof. Turning this off is a privacy toggle, not an airplane-mode radio kill.",

  "cellular/prl":
    "A PRL (Preferred Roaming List) is the carrier's list of towers the phone should try, in order. Update it when the phone has signal bars nearby but will not register, especially after a carrier merger or a long time roaming. A PRI (Product Release Instructions) update is the radio's configuration and IDs, a different download.",

  "cellular/pri":
    "A PRI (Product Release Instructions) load is the carrier's radio setup: network codes and identifiers the phone needs to talk to that carrier. It is not the tower preference list. That list is the PRL (Preferred Roaming List). You push a PRI when the phone is activated on a carrier or the radio config is wrong.",

  "cellular/imei":
    "The IMEI (International Mobile Equipment Identity) is burned into the phone hardware, usually 15 digits. Carriers block a stolen phone by this number, and it stays if you move the SIM. The IMSI (International Mobile Subscriber Identity) lives on the SIM and identifies the account, not the handset.",

  "cellular/imsi":
    "The IMSI (International Mobile Subscriber Identity) sits on the SIM and tells the carrier which account this line is. Swap the SIM and this identity moves with it. The IMEI stays with the phone hardware and is what a carrier uses to blacklist a stolen device.",

  "cellular/airplane-mode":
    "One switch turns the cellular radio, Wi-Fi, and Bluetooth off together so the phone stops transmitting. You can often turn Wi-Fi back on afterward and stay off the cell network. This is not the same as a dead SIM or a bad PRL. Those still show a radio that is on but unregistered.",

  "mdm/mdm":
    "MDM (Mobile Device Management) is the company console that pushes settings, required apps, and a remote wipe to enrolled phones. It is the tool. BYOD (Bring Your Own Device) and COPE (Corporate Owned, Personally Enabled) are ownership models that decide whose phone gets enrolled.",

  "mdm/byod":
    "The employee bought the phone and still owns it, but company mail and files are allowed on it. The company usually enrolls it in MDM so it can wipe the work data. COPE is the opposite ownership: the company bought the phone and lets you use it personally.",

  "mdm/cope":
    "The company paid for the phone and owns it, then allows personal apps and photos on the side. IT can take the whole device back. BYOD is the employee's own phone with company data added. Containerization is how those two worlds are kept apart on either model.",

  "mdm/mobile-containerization":
    "Work apps and their files live in a sealed area on the phone, separate from personal photos and apps. A remote wipe can erase just that area. It is not a second phone and not a virtual machine. MDM is what usually creates and polices the container.",

  "mdm/data-synchronization":
    "Contacts, calendar, mail, and files are kept matching on the phone and on the server, so a change in one place shows up on the others. Exchange ActiveSync is one protocol that does this for Microsoft accounts. A remote wipe deletes data. It does not keep copies in step.",

  "mdm/application-management":
    "The company pushes an approved app, updates it, or pulls it off enrolled phones from the console. The user does not go to the public store for that app. This is not the same as syncing contacts. That is data synchronization.",

  "mdm/remote-wipe":
    "A lost phone gets an erase command over the network from the company console or the user's account. It does not require someone to hold the device. On a personal phone the wipe may cover only the work container, leaving personal photos. Airplane mode can delay the command until the phone is online again.",

  "mdm/exchange-activesync":
    "This is Microsoft's method for keeping mail, contacts, and calendar in step between a phone and an Exchange or Microsoft 365 mailbox. IMAP only does mail and leaves it on the server. POP3 downloads mail and usually removes it. ActiveSync is the one that also carries the calendar and contacts.",

  "tcp-ip/ip":
    "IP (Internet Protocol) is the addressing and routing layer. It gets a packet from one network to another. It does not promise the packet arrives, stays in order, or is not duplicated. TCP (Transmission Control Protocol) adds that reliability on top. UDP (User Datagram Protocol) does not.",

  "tcp-ip/tcp":
    "TCP (Transmission Control Protocol) calls ahead, numbers the bytes, and waits for acknowledgments, so the receiver can put data back in order and ask for anything missing. That setup is the three-way handshake. UDP (User Datagram Protocol) just sends and hopes, which is why games and video often use it instead.",

  "tcp-ip/udp":
    "UDP (User Datagram Protocol) sends the packet and moves on. There is no handshake and no retry if it vanishes. That is why DNS (Domain Name System) lookups and live video use it: a late retry is worse than a small gap. TCP (Transmission Control Protocol) is the one that waits for acknowledgments.",

  "tcp-ip/port-number":
    "The IP address finds the computer. The port, a number from 0 to 65535, finds the program on that computer. Web traffic and mail can hit the same address and land in different apps because they use different ports. It is not a physical plug.",

  "tcp-ip/well-known-ports":
    "Ports 0 through 1023 are reserved for standard servers: 80 for the web, 25 for mail transfer, 22 for secure shell. A client does not listen on these. The temporary port the client uses to call out sits up in the ephemeral range, usually 1024 and above.",

  "tcp-ip/ephemeral-ports":
    "When your computer calls a server, it picks a temporary source port, typically from 1024 up, and throws it away when the conversation ends. The server keeps using its well-known port, such as 443. Seeing a high port is normal for a client. It does not mean a strange service is running.",

  "tcp-ip/three-way-handshake":
    "A TCP (Transmission Control Protocol) connection opens in three steps: SYN, SYN-ACK, then ACK. Until that finishes, no application data is supposed to flow. UDP never does this. A firewall that allows the first packet but drops the reply is why a connection hangs during the handshake.",

  "ports/ftp":
    "FTP (File Transfer Protocol) is an old file copy that sends passwords and files in the clear. It needs two ports: 21 for commands and 20 for the data. SSH (Secure Shell) on 22 is the encrypted replacement people actually use. SMB (Server Message Block) on 445 is Windows file sharing, a different protocol.",

  "ports/ssh":
    "SSH (Secure Shell) on port 22 is an encrypted text login, the safe way to administer a Linux box or a router. Telnet on 23 does the same job with no encryption, so anyone on the path can read the password. RDP (Remote Desktop Protocol) on 3389 is a picture of a Windows desktop, not a text shell.",

  "ports/telnet":
    "Telnet on port 23 is a remote text login with every keystroke, including the password, sent in the clear. Do not leave it open. SSH (Secure Shell) on 22 is the encrypted replacement. If a question says unencrypted terminal, this is the one.",

  "ports/smtp":
    "SMTP (Simple Mail Transfer Protocol) on port 25 moves mail from server to server, and from your app out to the server. It does not fetch mail down to your phone. POP3 (Post Office Protocol version 3) on 110 and IMAP (Internet Message Access Protocol) on 143 are the download and sync protocols.",

  "ports/dns":
    "DNS (Domain Name System) on port 53 turns a name like example.com into an IP address. It usually runs over UDP. DHCP (Dynamic Host Configuration Protocol) on 67/68 hands out addresses. It does not answer name lookups. If names fail but you can still ping an IP, this service is the one that is broken.",

  "ports/dhcp":
    "DHCP (Dynamic Host Configuration Protocol) uses UDP ports 67 and 68. The server offers an address, mask, gateway, and DNS server, and the client accepts a loan of that address. DNS on 53 only resolves names. A PC that falls back to 169.254.x.x never reached this server.",

  "ports/http":
    "HTTP (Hypertext Transfer Protocol) on port 80 is ordinary web traffic with nothing encrypted. Anyone on the path can read it. HTTPS on 443 wraps the same kind of traffic in TLS (Transport Layer Security). A redirect from 80 to 443 is normal. Leaving a login form on 80 is not.",

  "ports/pop3":
    "POP3 (Post Office Protocol version 3) on port 110 downloads mail to one device and usually deletes it from the server. A second phone then has nothing to see. IMAP (Internet Message Access Protocol) on 143 leaves the mail on the server so every device stays in step. SMTP on 25 is only for sending.",

  "ports/netbios":
    "NetBIOS (Network Basic Input/Output System) on ports 137 and 139 is the old Windows way of finding computer names and opening file sessions. Modern Windows file sharing is SMB (Server Message Block) on 445. You still see 137/139 on older networks and in scan results.",

  "ports/imap":
    "IMAP (Internet Message Access Protocol) on port 143 leaves messages on the server and syncs flags and folders to every device. POP3 on 110 pulls mail down to one client and typically removes it. SMTP on 25 is how mail is sent, not how a phone reads it.",

  "ports/snmp":
    "SNMP (Simple Network Management Protocol) is how a console asks a switch or printer for status, on port 161. Port 162 is the other direction: the device pushes a trap when something breaks. It is not a remote login. SSH on 22 is the login.",

  "ports/ldap":
    "LDAP (Lightweight Directory Access Protocol) on port 389 is how apps look up and change a directory such as Active Directory. The query is not encrypted on 389. LDAPS on 636 is the same lookup inside TLS. SMB on 445 is file sharing, not directory search.",

  "ports/https":
    "HTTPS (Hypertext Transfer Protocol Secure) on port 443 is web traffic wrapped in TLS, so the contents and the login are hidden. Plain HTTP on 80 is the same kind of browsing with no lock. A certificate warning means the encryption is there but the name on the certificate does not match.",

  "ports/smb":
    "SMB (Server Message Block) on port 445 is how Windows shares folders and printers. It used to be called CIFS. FTP on 21 is a different, older file copy. LDAP on 389 searches a user directory. It does not transfer the files.",

  "ports/ldaps":
    "LDAPS is LDAP (Lightweight Directory Access Protocol) wrapped in TLS, on port 636. Use it so directory lookups, including passwords, are not readable on the wire. Plain LDAP stays on 389. HTTPS on 443 is encrypted web traffic, not directory traffic.",

  "ports/rdp":
    "RDP (Remote Desktop Protocol) on port 3389 paints a Windows desktop on another machine so you can click around. SSH on 22 gives a text shell, usually on Linux. Telnet on 23 is that text shell with no encryption. Opening 3389 to the internet is a common attack path.",

  "wifi-standards/802-11a":
    "This early standard lives only on 5 GHz and tops out at 54 Mbps. 802.11b is the one stuck on 2.4 GHz at 11 Mbps. 802.11g matches the 54 Mbps speed but stays on 2.4 GHz and can talk to b clients. If the question says 5 GHz and 54 Mbps, it is this one, not g.",

  "wifi-standards/802-11b":
    "This is the slow early standard: 2.4 GHz only, 11 Mbps. 802.11g is the later 2.4 GHz standard at 54 Mbps that can still talk to these old clients. 802.11a is also 54 Mbps but on 5 GHz, so it cannot talk to a b device.",

  "wifi-standards/802-11g":
    "54 Mbps on 2.4 GHz, and it still accepts the older 11 Mbps b clients. 802.11a is the same 54 Mbps number but only on 5 GHz, with no b compatibility. 802.11n is the next jump, dual-band, and the first to use MIMO (Multiple Input Multiple Output).",

  "wifi-standards/802-11n":
    "Marketed as Wi-Fi 4. It is the first standard that can use both 2.4 and 5 GHz, and it introduced MIMO (Multiple Input Multiple Output), several antennas carrying separate streams, up to a theoretical 600 Mbps. 802.11ac (Wi-Fi 5) drops 2.4 GHz and goes much faster on 5 GHz only.",

  "wifi-standards/802-11ac":
    "Marketed as Wi-Fi 5. It runs on 5 GHz only, which is why an old 2.4 GHz-only client cannot join an ac-only network. It added MU-MIMO (Multi-User Multiple Input Multiple Output) downstream and reaches gigabit-class theoretical speeds, up to 6.9 Gbps. 802.11ax (Wi-Fi 6) brings 2.4 GHz back.",

  "wifi-standards/802-11ax":
    "Marketed as Wi-Fi 6. It uses both 2.4 and 5 GHz and is built for crowded air: OFDMA (Orthogonal Frequency-Division Multiple Access) lets many devices share a channel, and MU-MIMO works in both directions. Theoretical top is about 9.6 Gbps. Wi-Fi 6E is this same standard plus the 6 GHz band.",

  "wifi-standards/wi-fi-6e":
    "This is 802.11ax extended into 6 GHz, a band with wide, empty channels and almost no old devices. The speed class stays about 9.6 Gbps. Plain Wi-Fi 6 is the same standard without 6 GHz. Wi-Fi 7 is 802.11be, the next standard, with even wider channels.",

  "wifi-standards/802-11be":
    "Marketed as Wi-Fi 7. It can use 2.4, 5, and 6 GHz, including 320 MHz-wide channels, and multi-link operation so one client talks on more than one band at once. Theoretical peak is about 46 Gbps. Wi-Fi 6E is the previous step: 802.11ax with 6 GHz, not this standard.",

  "wifi-bands/2-4-ghz-band":
    "This band travels farther through walls but is crowded: microwaves, Bluetooth, and old phones sit here, and there are only three channels that do not overlap (1, 6, and 11). 5 GHz is faster and has many more clean channels, with less range. 6 GHz is cleaner still and shorter still.",

  "wifi-bands/channels-1-6-11":
    "On 2.4 GHz in North America, only channels 1, 6, and 11 do not overlap. Put neighboring access points on those three so they are not shouting over each other. Picking channel 2 or 3 next to an access point on 1 still collides. 5 GHz does not have this three-channel limit.",

  "wifi-bands/5-ghz-band":
    "More non-overlapping channels and higher speeds, but the signal falls off faster through walls than 2.4 GHz. 6 GHz is the newer, even cleaner band with the shortest range. A dual-band access point often uses 2.4 GHz for range and this band for speed.",

  "wifi-bands/6-ghz-band":
    "The newest Wi-Fi band, used by Wi-Fi 6E and Wi-Fi 7. Channels are wide and not full of old 2.4 and 5 GHz gear, but range is the shortest of the three. An older laptop that only does 5 GHz cannot see a network that exists only here.",

  "wifi-bands/channel-width":
    "A channel can be 20, 40, 80, or 160 MHz wide. Wider moves more data and eats more of the band, so you fit fewer independent networks. Bonding is the act of joining channels to get that width. In a crowded 2.4 GHz building, staying at 20 MHz is often the polite choice.",

  "wifi-bands/channel-bonding":
    "The access point glues adjacent channels together so one client gets a 40, 80, or 160 MHz pipe instead of 20. Throughput goes up. Neighbors lose places to sit. It is not the same as adding another access point. That adds coverage, not width.",

  "wifi-bands/ssid":
    "The SSID (Service Set Identifier) is the name you see in the Wi-Fi list and tap to join. It is not the password and not the access point's MAC address, which is the BSSID. Hiding the name does not secure the network. The encryption, WPA2 or WPA3, does.",

  "wifi-bands/wireless-regulations":
    "Each country allows different channels and transmit power. An access point set to the wrong region can use an illegal channel or a weak one. This is a configuration problem, not a bad antenna. Set the region to where the access point actually sits.",

  "short-range/bluetooth":
    "A 2.4 GHz personal-area radio, on the order of 10 meters, used for headsets, keyboards, and watches. Devices pair once with a code, then reconnect. NFC (Near-Field Communication) only works at a few centimeters, a tap. RFID (Radio-Frequency Identification) is a tag read by a scanner, not a paired headset.",

  "short-range/rfid":
    "RFID (Radio-Frequency Identification) is a tag, often with no battery, powered by the reader's radio when it is nearby. Warehouses and badge doors use it. NFC (Near-Field Communication) is a specific very-short tap, a few centimeters, used for payments. Bluetooth is a paired two-way link over meters.",

  "short-range/nfc":
    "NFC (Near-Field Communication) only works across a few centimeters, which is why a payment or a badge has to tap. RFID (Radio-Frequency Identification) tags can be read from farther away and are usually one-way IDs. Bluetooth pairs over meters and stays connected.",

  "services/dns-server":
    "This server answers 'what IP address is this name?' It does not hand out addresses. That is the DHCP (Dynamic Host Configuration Protocol) server. If you can ping 1.1.1.1 but not example.com, this lookup service is the broken piece.",

  "services/dhcp-server":
    "This server loans an IP address, subnet mask, default gateway, and DNS server address to a client. It does not resolve names. A client that never hears from it invents a 169.254 address, which is APIPA (Automatic Private IP Addressing), and cannot reach other subnets.",

  "services/file-server":
    "A central box holds shared folders. Windows clients reach it with SMB (Server Message Block). Unix often uses NFS, and older Macs used AFP. A print server shares printers, not the files. A NAS you map as a drive letter is this role.",

  "services/print-server":
    "It holds the printer queue so many people can submit jobs without each one installing a direct cable. The printer itself may still do the imaging. A file server stores documents. It does not manage the print queue.",

  "services/mail-server":
    "It stores mailboxes and moves messages. Sending between servers uses SMTP (Simple Mail Transfer Protocol). Users reading mail use IMAP or POP3. A spam gateway sits in front of it and filters junk before the message lands in the mailbox.",

  "services/syslog-server":
    "Devices send their log lines here so you can search one place instead of logging into every switch. A SIEM (Security Information and Event Management) system often consumes that feed. This is not a backup of files. It is a copy of events.",

  "services/web-server":
    "Browsers ask it for pages, on HTTP port 80 or HTTPS port 443. It is not a DNS server, which only turns names into addresses, and not a proxy, which fetches pages on the client's behalf. The lock icon is HTTPS, meaning TLS is wrapping the same kind of request.",

  "services/aaa-server":
    "AAA (Authentication, Authorization, and Accounting) is one service with three jobs: prove who you are, decide what you may do, and write down what you did. Network gear often asks a central server like RADIUS instead of keeping local passwords. It is not a firewall.",

  "services/spam-gateway":
    "Junk mail is filtered here, before it reaches the real mailbox server. Users never log into it to read mail. If legitimate mail vanishes, check this filter before you blame the mail server. It is not an antivirus scan of a PC.",

  "services/utm-appliance":
    "A UTM (Unified Threat Management) box combines several security jobs that used to be separate devices: firewall, intrusion prevention, content filtering, malware scanning, and often a VPN terminator. A plain firewall only allows or blocks traffic. A router only forwards between networks.",

  "services/load-balancer":
    "Clients think they are talking to one address. This device spreads the requests across several real servers so no single box carries the whole crowd. A proxy also sits in the middle, but it does that to filter or cache, not to share the load. Users should not have to pick a server.",

  "services/proxy-server":
    "The client asks this server to fetch a web page for it. The proxy can cache the page, block categories, and log who asked. The website sees the proxy's address, not the user's. A load balancer spreads one service across many servers. A proxy represents the client.",

  "services/scada":
    "SCADA (Supervisory Control and Data Acquisition) is the control system for industrial gear: power grids, water plants, factory lines. It is not office IT and should not sit on the same open network as laptops. An embedded system is one small computer inside a single device.",

  "services/legacy-system":
    "An old system the business still depends on, often with no vendor support and no security updates. You usually cannot just turn it off. Virtualizing it or putting it behind a firewall is how people keep it without exposing it. An embedded system was built for one device. This one used to be a normal server.",

  "services/embedded-system":
    "A small computer built into a product to do one job: a thermostat, a camera, a car controller. You rarely get a normal desktop on it. An IoT (Internet of Things) device is this idea once it also joins the network. A legacy system is an old general-purpose server.",

  "services/iot-device":
    "An IoT (Internet of Things) device is a cheap networked gadget: a camera, bulb, or thermostat, often with weak security. Put it on its own VLAN (Virtual Local Area Network), away from payroll and file servers. It is not a server you patch every month. Treat it as untrusted.",

  "dns-records/a-record":
    "An A record stores the IPv4 address for a hostname. Ask for www.example.com and this record returns something like 203.0.113.10. An AAAA record is the same idea for an IPv6 address. A CNAME (Canonical Name) does not store an address at all. It points the name at another name.",

  "dns-records/aaaa-record":
    "Four A's means IPv6. This record holds the IPv6 address of a hostname. The single A record holds the IPv4 address. If a site loads on a phone with IPv6 and fails on an IPv4-only network, this record can be right while the A record is missing or wrong.",

  "dns-records/cname-record":
    "A CNAME (Canonical Name) is an alias. The name points at another hostname, and you then look up that second name to get an address. It does not contain an IP address itself. An A record does. You cannot put a CNAME on the zone apex next to other records the way people expect.",

  "dns-records/mx-record":
    "An MX (Mail Exchanger) record names the host that receives email for the domain, and a preference number if there are several. It does not list who is allowed to send. That is SPF (Sender Policy Framework), stored in a TXT record. Point the MX at a hostname, not a raw address.",

  "dns-records/txt-record":
    "A TXT record is free-form text on a name. Mail security lives here: SPF (Sender Policy Framework), DKIM (DomainKeys Identified Mail), and DMARC. So do site-verification strings. It is not an address record. A and AAAA hold addresses. MX names the mail host.",

  "dns-records/spf":
    "SPF (Sender Policy Framework) is a TXT record listing which servers may send mail for the domain. A receiver checks the sending IP against that list. DKIM (DomainKeys Identified Mail) is different: it checks a cryptographic signature. DMARC says what to do when those checks fail.",

  "dns-records/dkim":
    "DKIM (DomainKeys Identified Mail) publishes a public key in DNS. The sending server signs the message, and the receiver uses this key to prove the message was not altered and really came from that domain. SPF only checks the sending server's IP. It does not check a signature.",

  "dns-records/dmarc":
    "DMARC (Domain-based Message Authentication, Reporting, and Conformance) tells receivers what to do when SPF (Sender Policy Framework) or DKIM (DomainKeys Identified Mail) fails: deliver, quarantine, or reject. It also asks for reports. It is not itself the list of allowed senders or the signing key.",

  "dhcp/dora":
    "DORA (Discover, Offer, Request, Acknowledge) is the four-packet conversation a client uses to get an address. The client broadcasts Discover. A server Offers. The client Requests that offer. The server Acknowledges and the loan starts. A renewal later is not this full four-step dance.",

  "dhcp/dhcp-scope":
    "A scope is the whole definition for one subnet: the address range, the mask, the gateway, the DNS servers, and how long the loan lasts. The pool is just the pile of addresses inside it that are free to hand out. Exclusions and reservations are holes and pins inside that scope.",

  "dhcp/dhcp-pool":
    "The pool is the set of addresses the server is actually willing to give away. The scope is the larger configuration around them, including the mask and the lease time. If the pool is empty, new clients get nothing even though the scope still exists. That is an exhausted scope.",

  "dhcp/dhcp-lease":
    "The lease is the timer on a loaned address. When it runs out, the client must renew or stop using it. At 50 percent of the timer the client asks its original server. At 87.5 percent it will ask any server. A reservation ignores this churn and keeps one address for one MAC.",

  "dhcp/dhcp-reservation":
    "You pin one MAC (Media Access Control) address to one IP, so a printer or server always receives the same address from DHCP. It is still handed out by the server. A static address is typed on the device itself. An exclusion is an address the server refuses to give anyone.",

  "dhcp/dhcp-exclusion":
    "An exclusion is an address, or a range, inside the scope that DHCP will never offer. You use it for devices you configured by hand so the server does not create a duplicate. A reservation is the opposite idea: the server does give that address, but only to one MAC.",

  "dhcp/t1-timer":
    "T1 is halfway through the lease. The client quietly asks the same server that gave it the address to extend the loan. If that server answers, nothing else happens. T2 is later, at 87.5 percent, when the client gets desperate and asks any server.",

  "dhcp/t2-timer":
    "T2 fires at 87.5 percent of the lease, after the original server has ignored the halfway renewal. The client broadcasts and will accept a renewal from any DHCP server. If nobody answers, the client keeps the address until the lease actually ends, then starts DORA over.",

  "dhcp/dhcp-relay":
    "Clients shout for DHCP only on their own subnet, because the discover is a broadcast. A relay, also called an IP helper, on the router hears that shout and forwards it to a DHCP server on some other subnet. Without it, a central DHCP server never sees remote offices.",

  "vlan-vpn/vlan":
    "A VLAN (Virtual Local Area Network) cuts one physical switch into separate broadcast domains, as if you had several switches. Ports in VLAN 10 do not see broadcasts from VLAN 20. A VPN (Virtual Private Network) is an encrypted tunnel across the internet, a completely different problem.",

  "vlan-vpn/vpn":
    "A VPN (Virtual Private Network) encrypts traffic and carries it across a public network so the far end looks like part of the private one. A VLAN only separates traffic inside a switch. It does not encrypt anything and does not cross the internet.",

  "vlan-vpn/client-to-site-vpn":
    "One person, usually on a laptop at home, opens a tunnel into the company network. The tunnel exists only while that device is connected. A site-to-site VPN is a permanent tunnel between two office routers, with no user clicking Connect.",

  "vlan-vpn/site-to-site-vpn":
    "Two office routers keep a standing encrypted tunnel, so the two LANs behave like one private network. Nobody on a laptop has to launch a client. A client-to-site VPN is the traveling-user version, one device dialing in.",

  "vlan-vpn/vpn-concentrator":
    "This device, often built into the firewall, is the landing point for many VPN tunnels. Laptops and branch routers terminate here, and the concentrator decrypts them onto the company network. It is not the client software on the laptop.",

  "vlan-vpn/split-tunnel-vpn":
    "Only traffic aimed at the company goes through the encrypted tunnel. YouTube and other internet traffic leave straight from the laptop to the local ISP. A full tunnel forces everything, including that browsing, through the company. Split is easier on the VPN box and weaker on control.",

  "vlan-vpn/full-tunnel-vpn":
    "Every packet the laptop sends, including ordinary web browsing, goes through the encrypted tunnel and out the company internet connection. Security tools at the office can see it. A split tunnel lets non-company traffic bypass the tunnel. Full tunnel is the stricter choice.",

  "devices/router":
    "A router forwards packets between different IP networks and is where the default gateway lives. A switch moves frames inside one network, by MAC address. An access point only attaches wireless clients to the wired LAN. Many home boxes are a router, switch, and access point in one plastic shell.",

  "devices/unmanaged-switch":
    "Plug cables in and it forwards frames. There is no login, no VLAN, no spanning tree you can set. A managed switch is the one you configure. If a question says the switch cannot do VLANs, it is unmanaged.",

  "devices/managed-switch":
    "You can log in and set VLANs, port speed, and which traffic gets priority. An unmanaged switch cannot. A router is still a different device: it routes between IP networks. This switch stays inside one network unless you add routing features.",

  "devices/access-point":
    "It converts Wi-Fi clients onto the Ethernet LAN. It does not route between IP networks and it does not hand out addresses by itself in a proper design. The router does that. A wireless router combines both jobs. Calling an access point a router is the usual exam trap.",

  "devices/patch-panel":
    "In-wall cable runs land here, punched down on the back. Short patch cords on the front go to the switch. The panel does not amplify or switch anything. It is an organized termination point. A punchdown block in a phone closet is the older cousin.",

  "devices/firewall":
    "It decides which traffic may pass, based on IP address, port, or application. A router forwards by destination network and does not have that policy job, even though home routers include a simple firewall. An access point does not filter by port.",

  "devices/cable-modem":
    "Internet arrives on the TV coax using DOCSIS (Data Over Cable Service Interface Specification). The modem turns that into Ethernet for your router. A DSL modem uses the phone pair instead. An ONT (Optical Network Terminal) is the fiber version.",

  "devices/dsl-modem":
    "Internet rides the copper phone line. Speed drops as you get farther from the phone company's equipment. Cable internet uses coax and is shared with the neighborhood. This one is the phone-line path. The modem is not the Wi-Fi router, though stores sell them stuck together.",

  "devices/ont":
    "An ONT (Optical Network Terminal) is the box where the provider's fiber ends and your Ethernet begins. It is the fiber equivalent of a cable modem. There is no coax and no phone pair involved. If the fiber light is red, the problem is this handoff, not your Wi-Fi.",

  "devices/nic":
    "A NIC (Network Interface Card) is the port, built in or added, that attaches a computer to the network. It has a MAC (Media Access Control) address burned in. A driver problem or a disabled NIC looks like a dead cable. The address you type is the IP. The NIC's own address is the MAC.",

  "poe/poe-802-3af":
    "802.3af is the original PoE (Power over Ethernet) standard, up to 15.4 W from the switch. That runs a basic phone or a simple camera. An access point usually wants PoE+ (802.3at) at 25.5 W. If the device powers on then reboots, it is often starving on this older budget.",

  "poe/poeplus-802-3at":
    "802.3at, called PoE+, supplies up to 25.5 W, enough for most access points. Original 802.3af stops at 15.4 W and will not hold a hungrier AP. PoE++ (802.3bt) goes higher still, for pan-tilt cameras and displays. Match the standard to the device's draw.",

  "poe/poeplusplus-type-3-802-3bt":
    "802.3bt Type 3 uses all four pairs and supplies about 51 W. That covers pan-tilt-zoom cameras and larger access points. Type 4 of the same standard goes to about 71 W for displays and laptops. PoE+ at 25.5 W is the step below and will not feed these.",

  "poe/poeplusplus-type-4-802-3bt":
    "This is the highest common PoE class, 802.3bt Type 4, about 71.3 W, enough for a display or a laptop over the Ethernet cable. Type 3 stops around 51 W. A switch port that only speaks PoE+ cannot power a device that requires this class.",

  "poe/poe-injector":
    "A small mid-cable power supply you add when the switch has no PoE. The data comes from the switch, the injector adds power, and the powered device is downstream. It is the workaround, not a feature of the switch port. An endspan means the switch itself supplies the power.",

  "poe/endspan":
    "The switch port provides both data and PoE power. No extra box is in the path. A midspan is the separate injector sitting between a non-PoE switch and the device. If the switch is advertised as PoE, it is an endspan.",

  "poe/midspan":
    "A separate injector sits between a switch that has no PoE and the phone or camera, and that injector supplies the power. The switch only sees data. An endspan is when the switch port itself is the power source.",

  "ip-basics/ipv4-address":
    "An IPv4 address is 32 bits, written as four decimal numbers from 0 to 255, such as 192.168.1.10. That is the locator people type and DHCP hands out. An IPv6 address is 128 bits in hexadecimal and uses colons. The MAC address on the network card is neither of these.",

  "ip-basics/ipv6-address":
    "An IPv6 address is 128 bits, written as eight groups of hexadecimal separated by colons. A run of zeros can collapse to :: so the address is shorter to read. IPv4 is the older four-octet decimal form. fe80:: at the start means link-local. ::1 means this computer only.",

  "ip-basics/subnet-mask":
    "The mask tells the computer which part of the address is the network and which part identifies the host. 255.255.255.0 means the first three octets are the network. A wrong mask makes local devices look remote, so traffic goes to the gateway and dies even though the device is on the same wire.",

  "ip-basics/default-gateway":
    "This is the router address on your own subnet. Anything not on the local network gets sent there. It is not the DNS server, which only answers name lookups, and not your public address. If the gateway is wrong or unreachable, local pings still work and the internet does not.",

  "ip-basics/public-ip-address":
    "A public address is unique on the internet and is what your ISP routes to you. Anyone on the internet can send packets toward it. A private address such as 192.168.x.x or 10.x.x.x is reused in millions of homes and is not routable until NAT (Network Address Translation) swaps it for the public one.",

  "ip-basics/private-ip-address":
    "Private ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) are for inside a network. Routers on the internet drop them, so a private address cannot be the destination of a packet from a random website. NAT (Network Address Translation) at your router rewrites them to a public address on the way out.",

  "ip-basics/nat":
    "NAT (Network Address Translation) is the router rewriting many private addresses into one public address so they can share a single internet connection. It is about crossing from the local network to the public one. It does not decide whether your own address was typed in or loaned by DHCP. That is static versus dynamic.",

  "ip-basics/static-ip":
    "Someone typed this address, mask, and gateway into the device, and they stay until a person changes them. Servers and printers often need that stability. A dynamic address is loaned by DHCP and can be different next time. A DHCP reservation looks stable too, but the server is still the one assigning it.",

  "ip-basics/dynamic-ip":
    "The computer does not keep this address. A DHCP (Dynamic Host Configuration Protocol) server loans it for a while and may hand out a different one when the loan ends. A static address is typed in and stays. A router translating private addresses into a public one is NAT (Network Address Translation), which is about leaving the local network, not about how this computer got its own address.",

  "ip-ranges/class-a-private":
    "10.0.0.0/8 is the Class A private block, every address from 10.0.0.0 through 10.255.255.255, about 16.7 million hosts. Companies use it for big internal networks. It is not routable on the public internet. 172.16.0.0/12 and 192.168.0.0/16 are the other two private blocks, smaller ones. 169.254.0.0/16 is not private addressing. It is APIPA.",

  "ip-ranges/class-b-private":
    "172.16.0.0/12 covers 172.16.0.0 through 172.31.255.255 only. 172.15 and 172.32 are not in the private block, which is the detail people miss. It sits between the huge 10.0.0.0/8 block and the home-sized 192.168.0.0/16 block. All three are private and need NAT to reach the internet.",

  "ip-ranges/class-c-private":
    "192.168.0.0/16 is the private block home routers use, usually handing out 192.168.0.x or 192.168.1.x. It is assigned on purpose by DHCP or by hand. 169.254.0.0/16 is the range a PC invents by itself when that DHCP server never answers. Seeing 192.168 means the router did its job.",

  "ip-ranges/apipa":
    "169.254.0.0/16 is APIPA (Automatic Private IP Addressing). Windows picks an address here by itself when no DHCP (Dynamic Host Configuration Protocol) server answers. Other APIPA machines on the same wire can still talk, but there is no gateway, so the internet and every other subnet are unreachable. 192.168.0.0/16 is a normal private range a router gives out on purpose, not a failure.",

  "ip-ranges/ipv4-loopback":
    "127.0.0.1 never leaves the computer. Packets to it turn around inside the TCP/IP stack, which is how you test that the stack itself works. The whole 127.0.0.0/8 block behaves this way, and 127.0.0.1 is the address to memorize. It is not a LAN address. The IPv6 version of this same idea is ::1.",

  "ip-ranges/ipv6-loopback":
    "::1 is the IPv6 loopback. It talks only to the same computer, the same job 127.0.0.1 does in IPv4. Traffic never reaches a network card. fe80::/10 is a different range: those addresses start with fe80 and can reach other devices on the local link. If the question says this host only, the answer is ::1, not fe80.",

  "ip-ranges/ipv6-link-local":
    "fe80::/10 is the IPv6 link-local range. Every interface builds an address that starts with fe80 on its own, with no DHCP server and no router. Link-local means routers will not forward it, so it only reaches devices on that same segment. ::1 is loopback and never leaves this computer. 169.254.0.0/16 is the IPv4 cousin, APIPA (Automatic Private IP Addressing), not an IPv6 address.",

  "soho/wpa2":
    "WPA2 (Wi-Fi Protected Access 2) encrypts Wi-Fi with AES (Advanced Encryption Standard) and is the long-standing minimum you should still accept. WEP (Wired Equivalent Privacy) is the broken predecessor and can be cracked in minutes. WPA3 is the newer design that also stops offline password guessing. If a question says the safe default that is not the newest, it is WPA2.",

  "soho/wpa3":
    "WPA3 (Wi-Fi Protected Access 3) is the current Wi-Fi encryption. Besides AES, it stops an attacker who captured the handshake from guessing the password offline. WPA2 does not have that protection. Older clients often cannot join a WPA3-only network, which is why routers offer a transition mode.",

  "soho/wep":
    "WEP (Wired Equivalent Privacy) was the first Wi-Fi encryption and it is broken. The key can be recovered from captured traffic. Do not use it even if the router still offers it. WPA2 or WPA3 is the replacement. A question that says outdated or insecure wireless security is pointing here.",

  "soho/guest-network":
    "Visitors get Wi-Fi and internet, but the router keeps them off your private LAN, so they cannot see printers and file shares. It is a second SSID (Service Set Identifier) with isolation. A VLAN can do a similar split on a switch. A guest network is the home-router version of that idea.",

  "soho/port-forwarding":
    "You permanently map one inbound port on the public address to one internal host, such as 443 to a camera. The mapping stays until you delete it. Port triggering opens a port only after the inside host sends matching outbound traffic, then closes it. A screened subnet is a whole network for public servers, not one port rule.",

  "soho/port-triggering":
    "The inbound port stays closed until a machine inside sends a matching outbound connection. Then the router opens the return path for a while. Port forwarding is always open and aimed at one fixed internal address. Triggering is the temporary version, used when you do not want a hole sitting open.",

  "soho/screened-subnet":
    "A screened subnet, the idea people used to call a DMZ, sits between two firewalls. Public servers such as a web server live there, reachable from the internet and still blocked from the private LAN. Port forwarding is a single rule on one router, not a separate network.",

  "soho/upnp":
    "UPnP (Universal Plug and Play) lets a game console or camera tell the router to open an inbound port by itself, with no one logging into the router. Convenient, and a security risk, because any device on the LAN can punch a hole. Port forwarding is the same kind of hole configured by a person on purpose.",

  "soho/qos":
    "QoS (Quality of Service) marks some traffic as more important, so a voice call or a video meeting is sent before a big download when the link is full. It does not add bandwidth. It decides who waits. Without it, a backup job can make VoIP (Voice over IP) choppy.",

  "internet-types/satellite-internet":
    "The signal goes up to orbit and back, so it works almost anywhere and the delay is high, hundreds of milliseconds. Rain can weaken it. A WISP (Wireless Internet Service Provider) is a tower a few miles away, much less delay. Use satellite when nothing terrestrial reaches the site.",

  "internet-types/fiber-internet":
    "Light in glass, so the speeds are the highest and upload often matches download. Distance barely matters the way it does on phone-line DSL. Cable internet shares coax with the neighborhood and usually has a slower upload. The box on your wall for fiber is an ONT (Optical Network Terminal).",

  "internet-types/cable-internet":
    "The same coax as cable TV, using DOCSIS (Data Over Cable Service Interface Specification). You share capacity with neighbors, so evening speeds can drop. Upload is usually much slower than download. Fiber does not share a coax plant and is often symmetric. DSL uses the phone pair.",

  "internet-types/dsl":
    "DSL (Digital Subscriber Line) runs internet over the copper phone pair. Download is usually faster than upload, and the speed falls as the wire run to the phone company gets longer. Cable uses coax and is shared with neighbors. Fiber does not have that distance penalty.",

  "internet-types/cellular-internet":
    "Internet comes from the carrier's towers, through a phone hotspot or a dedicated modem, using 4G or 5G. There is no coax, phone pair, or fiber to the building. A data cap and tower congestion are the usual limits. It is the backup link when the wired circuit is down.",

  "internet-types/wisp":
    "A WISP (Wireless Internet Service Provider) aims a radio from your roof at a tower a few miles away. Delay is ordinary, unlike satellite, which goes to orbit. You need a clear path to that tower. Trees and hills kill it. It is how rural sites get broadband without a cable plant.",

  "network-types/lan":
    "A LAN (Local Area Network) is one site, usually one building, running Ethernet and Wi-Fi at high speed. A WAN (Wide Area Network) is what connects those sites across a city or a country. A WLAN is the wireless piece of the LAN, not a separate kind of geography.",

  "network-types/wan":
    "A WAN (Wide Area Network) ties LANs together across long distances, using circuits from a carrier. It is slower and more expensive per bit than the LAN inside the building. A MAN (Metropolitan Area Network) is the in-between size, one city. The internet is the biggest public WAN.",

  "network-types/pan":
    "A PAN (Personal Area Network) is the bubble around one person: phone, headset, watch, on Bluetooth, a few meters. A LAN covers a building. A WLAN is Wi-Fi for that building. If the devices are wearing-distance apart, it is a PAN.",

  "network-types/san":
    "A SAN (Storage Area Network) presents storage as if it were a disk inside the server, block by block, not as a shared folder. File sharing over SMB is a file server on a LAN. Databases and virtual machines use a SAN when they need that raw-disk behavior.",

  "network-types/wlan":
    "A WLAN (Wireless Local Area Network) is 802.11 Wi-Fi covering a room or a building. It is still a local network. A PAN is the smaller Bluetooth bubble around one person. A WAN is the long-distance link between sites. The access point is the device that creates the WLAN.",

  "network-types/man":
    "A MAN (Metropolitan Area Network) covers a city, bigger than one building's LAN and smaller than a national WAN. A city government linking libraries is the usual picture. It is a size category, not a cable type.",

  "tools/crimper":
    "The crimper squeezes an RJ45 or RJ11 plug onto the end of a cable so the pins bite the wires. A punchdown tool pushes wires into a jack or a block instead, and it trims the tail. A stripper only removes the jacket. If you are attaching a plug, you want the crimper.",

  "tools/cable-stripper":
    "It scores the outer jacket so you can pull it off without nicking the pairs inside. Nicked copper breaks the circuit or causes errors that are miserable to find. The crimper comes next, to put the plug on. The stripper does not attach anything.",

  "tools/wi-fi-analyzer":
    "A phone or laptop app that shows nearby network names, which channel each uses, and how strong the signal is. You use it to pick a quiet channel and to see dead spots. A toner probe traces one copper wire in a wall. This tool never touches a cable.",

  "tools/toner-probe":
    "You clip a tone generator on one end of a cable and wave the probe over the patch panel until it sings. That tells you which jack is the other end of an unlabeled run. A cable tester checks whether the pairs are in the right order. It does not identify an unknown cable in a bundle.",

  "tools/punchdown-tool":
    "A spring blade seats a wire into a 110 block or a keystone jack and cuts off the extra. You are terminating onto a panel, not onto an RJ45 plug. The crimper is the tool for the plug. The wrong blade type mashes the contacts.",

  "tools/cable-tester":
    "It checks a finished cable for continuity and wire map: open wires, shorts, and pairs that landed on the wrong pins. A toner probe only finds which cable is which. A tester tells you the cable is wired correctly. It will not show signal quality the way a certifier does.",

  "tools/loopback-plug":
    "A plug wired so the port's transmit goes straight back into its own receive. If the port can talk to itself, the NIC or the switch port is alive and the fault is further down the cable. A cable tester needs two ends of a cable. This plug tests one port alone.",

  "tools/network-tap":
    "You insert it in the path so a copy of the traffic goes to a monitoring laptop, without the monitoring laptop being a destination. A hub used to do this by accident. A switch does not. A tap is a purpose-built copy port for packet captures.",

  "display-types/lcd":
    "An LCD (Liquid Crystal Display) does not make its own light. Crystals twist to block or pass light from a backlight behind them. OLED (Organic Light-Emitting Diode) pixels glow on their own and can go truly black. If the image is there but very dim, suspect the backlight, not the crystals.",

  "display-types/ips":
    "IPS (In-Plane Switching) is the LCD panel type with the best color and the widest viewing angles, which is why designers want it. TN (Twisted Nematic) is faster and cheaper and looks washed out from the side. VA (Vertical Alignment) wins on contrast and loses on response time.",

  "display-types/tn":
    "TN (Twisted Nematic) panels refresh quickly and cost less, and the color shifts badly if you are not straight in front. IPS (In-Plane Switching) is the one you pick for color accuracy. A gaming laptop on a budget is often TN. A photo laptop is not.",

  "display-types/va":
    "VA (Vertical Alignment) panels produce deep blacks and strong contrast, better than IPS, but ghost more on fast motion. TN is the fast cheap one. If the question says best contrast among LCD types, it is VA, not IPS.",

  "display-types/oled":
    "Each OLED (Organic Light-Emitting Diode) pixel is its own light, so black is just the pixel turned off. There is no backlight. Static images can burn in, leaving a ghost. Mini LED is still an LCD with many dimmable backlight zones, not this.",

  "display-types/mini-led":
    "Still an LCD: the picture is liquid crystal, but the backlight is thousands of tiny LEDs that dim in zones, so blacks look deeper. OLED does not have a backlight at all. Mini LED can still bloom around bright objects. OLED can burn in. This mostly does not.",

  "display-types/digitizer":
    "The digitizer is the clear layer that turns a finger or a stylus into coordinates. The LCD behind it only makes the picture. A cracked glass with a perfect image is a digitizer problem. A good touch with a broken picture is the panel. They are replaced separately on many devices.",

  "display-types/ccfl-backlight":
    "A CCFL (Cold Cathode Fluorescent Lamp) is the old tube backlight behind an LCD. It needs an inverter to make high-voltage AC from the laptop's DC. LED backlights do not. A dim image that you can barely see with a flashlight held to the screen is this tube or its inverter.",

  "display-types/inverter":
    "The inverter takes the laptop's DC and makes the high-voltage AC a fluorescent backlight needs. LED-backlit screens do not have one. A panel that is very dim, or flickers and then goes dark, on an old laptop is often this board, not the LCD itself.",

  "display-types/led-backlight":
    "An LED (Light-Emitting Diode) backlight is the modern light behind an LCD: thin, low power, no inverter. The pixels are still liquid crystal. OLED pixels make their own light and are not a backlight at all. No inverter on the parts list means the machine is LED-backlit.",

  "display-attributes/resolution":
    "Resolution is how many pixels across and down, such as 1920 by 1080. It is a setting and also a property of the panel. Native resolution is the panel's real grid. Anything else is scaled and looks soft. Pixel density is those pixels packed into an inch, a different number.",

  "display-attributes/native-resolution":
    "The panel has a fixed grid of physical pixels. Set the computer to that exact count and the picture is sharp. Any other setting scales and looks fuzzy. Resolution is the general term for a pixel count. Native means the one that matches the glass.",

  "display-attributes/pixel-density":
    "Density is pixels per inch, PPI. A phone and a 27-inch monitor can both be 1920 by 1080, and the phone looks sharper because those pixels are packed tighter. Resolution alone does not tell you sharpness. Size plus pixel count does.",

  "display-attributes/refresh-rate":
    "How many times a second the panel draws a new image, in hertz. 60 Hz is ordinary. 144 Hz and up is for fast games. A rate the cable or the GPU cannot feed causes a black screen or flicker. This is not resolution. You can have a sharp picture that updates slowly.",

  "display-attributes/color-gamut":
    "Gamut is which colors the panel can produce, named as a portion of a standard such as sRGB or DCI-P3. A wider gamut shows more saturated color. It is not brightness and not resolution. Two 4K panels can differ wildly here.",

  "cat-cables/cat-5":
    "Cat 5 is the old voice-and-Fast-Ethernet cable, 100 Mbps, 100 meters. Cat 5e is the one that actually does gigabit reliably. If a question says legacy twisted pair for 100 Mbps, it is Cat 5, not 5e. Do not run 10 Gbps on it.",

  "cat-cables/cat-5e":
    "Cat 5e is the everyday gigabit cable: 1 Gbps out to 100 meters, with tighter twists than Cat 5 so pairs interfere less. Cat 6 is what you need before 10 Gbps is even on the table, and then only for 55 meters. 5e is the baseline, not the fast cable.",

  "cat-cables/cat-6":
    "Cat 6 does 1 Gbps for the full 100 meters, and 10 Gbps only up to 55 meters. Cat 6a keeps 10 Gbps for the whole 100 meters. If the run is a long office pull and the goal is 10 Gbps, 6 is the wrong pick and 6a is the right one.",

  "cat-cables/cat-6a":
    "The 'a' means augmented. Cat 6a holds 10 Gbps for the full 100 meters, where plain Cat 6 falls back after 55. It is thicker. Cat 7 also does 10 Gbps at 100 meters but is an ISO cable, not the TIA standard offices usually specify.",

  "cat-cables/cat-7":
    "Cat 7 shields every pair and adds an overall shield, and it does 10 Gbps for 100 meters. It is an ISO/IEC cable, not a TIA category, so many US specs will not name it. Connectors are often not plain RJ45. Cat 6a is the TIA cable people actually order for the same speed.",

  "cat-cables/cat-8":
    "Cat 8 is shielded cable for short data-center jumps, 40 Gbps, and only out to 30 meters. It is not a wiring-closet-to-desk cable. Cat 6a is the 100-meter 10 Gbps cable. If the distance is 30 meters and the speed is 40 Gbps, this is the one.",

  "cable-types/utp":
    "UTP (Unshielded Twisted Pair) has no foil. The twist itself cancels interference, and it is the cable in most offices. STP (Shielded Twisted Pair) adds foil or braid and must be grounded, or the shield becomes an antenna. Do not specify STP unless the environment is electrically noisy.",

  "cable-types/stp":
    "STP (Shielded Twisted Pair) wraps the pairs in foil or braid to block electromagnetic interference from motors and fluorescents. The shield has to be grounded at the connector or it does nothing useful. UTP (Unshielded Twisted Pair) relies on twists alone and is what you pull when there is no heavy interference.",

  "cable-types/direct-burial":
    "The jacket is gel-filled or otherwise built to survive soil and water, and it is often shielded. Ordinary indoor cable rots underground. Plenum cable is a different rating: it is about fire and smoke in an air duct, not about dirt.",

  "cable-types/plenum-rated":
    "Plenum cable is for the air-handling space above a drop ceiling. The jacket resists fire and makes less toxic smoke. PVC (Polyvinyl Chloride) jacket is the cheap one that smokes badly and is illegal in a plenum. Direct burial is about moisture in soil, not air ducts.",

  "cable-types/pvc-jacket":
    "PVC (Polyvinyl Chloride) is the ordinary jacket. It is cheap and, when it burns, it makes thick toxic smoke, so it is not allowed in a plenum air space. Plenum-rated jacket is the fire-safe substitute. The copper inside can be identical. The jacket is the difference.",

  "cable-types/coaxial-cable":
    "One copper core, a layer of insulation, then a braided shield, then the jacket. Cable TV and cable internet use it. Twisted pair is eight wires in four pairs and uses RJ45. Coax uses an F connector. Do not crimp an RJ45 onto coax.",

  "cable-types/rg-6":
    "RG-6 is the thicker coax used for cable TV and for the run from the street to a cable modem. RG-59 is thinner and only suited to short analog video or old CCTV. A broadband modem on RG-59 will have a weak signal. Use RG-6.",

  "cable-types/rg-59":
    "RG-59 is the thinner, older coax for short analog video runs and old CCTV cameras. It loses too much signal for a long cable-modem drop. That job wants RG-6. If the question says short analog video, this is the cable.",

  "cable-types/straight-through-cable":
    "Both ends use the same color order, so pin 1 goes to pin 1. That connects a computer to a switch, unlike devices. A crossover flips the pairs, T568A on one end and T568B on the other, to connect two like devices. Modern switch ports often fix this automatically, but the exam still asks.",

  "cable-types/crossover-cable":
    "One end is T568A and the other is T568B, so transmit lands on receive. You use it to connect two switches or two PCs directly. A straight-through cable uses the same standard on both ends and connects a PC to a switch. Auto-MDIX hides this in real life. The exam still wants the distinction.",

  "t568/pin-1":
    "Pin 1 is a striped wire, and it is the pair that swaps between the two standards. T568A puts white/green here. T568B puts white/orange here. Pins 4, 5, 7, and 8 do not change. If you remember only the swap, start at pin 1.",

  "t568/pin-2":
    "Pin 2 is the solid color that matches pin 1's stripe. T568A uses green. T568B uses orange. It is the other half of pair 1's swap. Blue and brown never move.",

  "t568/pin-3":
    "Pin 3 is the other striped wire in the swap. T568A puts white/orange here. T568B puts white/green here. Together with pins 1, 2, and 6, this is the entire difference between A and B.",

  "t568/pin-4":
    "Pin 4 is blue on both T568A and T568B. It does not participate in the crossover swap. Pin 5 next to it is white/blue on both. If a pinout question shows blue in the middle, that part is the same either way.",

  "t568/pin-5":
    "Pin 5 is white/blue on both standards. Like pin 4's solid blue, it never changes between A and B. The wires that change are the green and orange pairs on pins 1, 2, 3, and 6.",

  "t568/pin-6":
    "Pin 6 is the solid partner of pin 3. T568A puts orange here. T568B puts green here. With pins 1, 2, and 3, this completes the only difference between the two standards.",

  "t568/pin-7":
    "Pin 7 is white/brown on both T568A and T568B. Brown does not swap. If you are checking a cable and the last two pins are not white/brown then brown, the cable is wrong on either standard.",

  "t568/pin-8":
    "Pin 8 is solid brown on both standards. It is the last pin and it does not move between A and B. A crossover cable still has brown on pin 8 at both ends. Only green and orange trade places.",

  "fiber/optical-fiber":
    "The signal is light in a glass strand, so motors and fluorescents cannot induce noise the way they do on copper, and it is hard to tap without breaking it. Runs are far longer than the 100-meter copper limit. Multimode versus single-mode is about core width and distance, not about copper versus glass.",

  "fiber/multimode-fiber":
    "A wider glass core and a cheaper light source, good for runs inside a building or campus, on the order of 2 km. Single-mode is the thin core with a laser, used for tens of kilometers. If the question says short and cheaper, it is multimode. Orange or aqua jacket is the usual clue.",

  "fiber/single-mode-fiber":
    "A very thin core and a laser, so the light takes one path and can travel on the order of 100 km. Multimode uses a wider core and a cheaper source and tops out around a couple of kilometers. Long haul and carrier handoffs are single-mode. The jacket is usually yellow.",

  "peripheral-cables/usb-2-0":
    "USB 2.0 tops out at 480 Mbps and the cable can be up to about 5 meters. It is far slower than any USB 3.x port. A port with a blue tongue or an SS mark is at least 5 Gbps, which is USB 3.2 Gen 1, not this. Charging still works. Speed does not.",

  "peripheral-cables/usb-3-2-gen-1":
    "5 Gbps. This used to be called USB 3.0 and SuperSpeed, and the plastic tongue inside the plug is often blue. USB 2.0 is 480 Mbps. USB 3.2 Gen 2 is 10 Gbps. The name changed. The speed to memorize is 5 Gbps.",

  "peripheral-cables/usb-3-2-gen-2":
    "10 Gbps, formerly USB 3.1 SuperSpeed+. The connector can be the rectangular USB-A or the oval USB-C. Gen 1 is 5 Gbps. Gen 2x2 is 20 Gbps and only on USB-C, because it needs two lanes. Do not match 10 Gbps to the 2x2 name.",

  "peripheral-cables/usb-3-2-gen-2x2":
    "20 Gbps, from two 10 Gbps lanes, and only over a USB-C connector. A USB-A port cannot do this. USB4 and Thunderbolt 3 jump to 40 Gbps on that same oval connector. If the question says 20 Gbps and USB-C only, it is 2x2.",

  "peripheral-cables/usb4":
    "40 Gbps, USB-C only, built on the same underlying technology as Thunderbolt 3. USB 3.2 Gen 2x2 stops at 20 Gbps. Thunderbolt 4 is also 40 Gbps but with stricter required features. A rectangular USB-A port is not USB4.",

  "peripheral-cables/thunderbolt-1":
    "The first Thunderbolt, 10 Gbps, on a Mini DisplayPort connector, carrying data and video together. Thunderbolt 2 stays on that same connector and doubles to 20 Gbps. Thunderbolt 3 moves to USB-C and 40 Gbps. The connector shape is how you tell 1 and 2 from 3.",

  "peripheral-cables/thunderbolt-2":
    "20 Gbps by combining the channels, still on the Mini DisplayPort plug, not USB-C. Thunderbolt 1 on that same plug is 10 Gbps. Thunderbolt 3 is the first one on USB-C, at 40 Gbps. A Mini DisplayPort shaped plug at 20 Gbps is version 2.",

  "peripheral-cables/thunderbolt-3":
    "The first Thunderbolt on the USB-C connector, 40 Gbps, plus video and charging. Thunderbolt 2 was 20 Gbps on Mini DisplayPort. Thunderbolt 4 keeps 40 Gbps and USB-C but requires more features, such as supporting two displays. Same top speed, stricter floor.",

  "peripheral-cables/thunderbolt-4":
    "Still 40 Gbps on USB-C, the same ceiling as Thunderbolt 3. The difference is the minimum: version 4 must do things version 3 only might, including dual 4K displays and waking the computer. USB4 is related and also 40 Gbps, with optional features. Thunderbolt 5 jumps to 80 Gbps.",

  "peripheral-cables/thunderbolt-5":
    "80 Gbps on USB-C, and it can shift to 120 Gbps in one direction for high-end displays. Thunderbolt 4 tops out at 40 Gbps. If the number is 80 or 120, it is version 5. The connector is still the oval USB-C plug.",

  "peripheral-cables/usb-c":
    "The oval 24-pin plug that works either way up. It is a connector, not a speed. The same shape can carry USB 2.0, USB 3.x, USB4, Thunderbolt, video, or just charging. Look at the markings, not the shape, before you promise 40 Gbps.",

  "peripheral-cables/serial-cable":
    "RS-232 (Recommended Standard 232) over a DB-9 connector, used as the console cable for a switch or router when the network is down. It is slow and unencrypted. SSH over the network is the modern admin path. This cable is what you use when the network path does not exist yet.",

  "video-cables/hdmi":
    "HDMI (High-Definition Multimedia Interface) carries digital picture and audio in one cable, which is why TVs use it. DisplayPort is the PC-monitor cousin and can daisy-chain screens. HDMI does not do that. VGA is analog and has no audio.",

  "video-cables/displayport":
    "Digital video and audio aimed at computer monitors, and it can daisy-chain several displays from one port. HDMI is the TV cable and does not daisy-chain. A Mini DisplayPort plug is the small version, also used by Thunderbolt 1 and 2.",

  "video-cables/dvi-d":
    "DVI-D (Digital Visual Interface, Digital) has only digital pins, no analog, and no audio. You cannot passively adapt it to VGA, because there is no analog signal to pass through. DVI-I (Integrated) has both digital and analog pins and can. The flat blade and the pin grid tell them apart.",

  "video-cables/dvi-a":
    "DVI-A (Digital Visual Interface, Analog) carries only analog video, the same kind of signal as VGA. It is rare. DVI-D is digital only. DVI-I has both. If a question says analog-only DVI, this is the variant.",

  "video-cables/dvi-i":
    "DVI-I (Digital Visual Interface, Integrated) has both the digital pins and the analog pins, so a passive adapter can pull VGA out of it. DVI-D lacks the analog pins, and a passive VGA adapter will not work. The extra four pins around the flat blade are the analog ones.",

  "video-cables/vga":
    "VGA (Video Graphics Array) is analog video on a blue 15-pin connector in three rows, DE-15. There is no audio in the cable. It looks soft on modern flat panels because the signal is converted. HDMI and DisplayPort are digital and carry audio. DVI-A is the rare analog DVI cousin.",

  "video-cables/usb-c-alt-mode":
    "Alternate Mode lets a USB-C port speak DisplayPort or HDMI out of the same oval plug, so one cable drives a monitor. Not every USB-C port has this. A port that only does USB data will not light a screen. Thunderbolt ports always can. Plain USB-C ports only might.",

  "storage-cables/sata-1-0":
    "The first SATA (Serial ATA) generation, 1.5 Gbps. SATA 2.0 doubles that to 3 Gbps, and SATA 3.0 doubles again to 6 Gbps. Old drives and motherboards negotiate down, so a SATA 3 drive on a SATA 1 port runs at 1.5. The cable looks the same.",

  "storage-cables/sata-2-0":
    "3 Gbps, twice the original 1.5 Gbps SATA. SATA 3.0 is 6 Gbps and is what current spinning disks and SATA SSDs expect. The connectors did not change. Only the speed did. A drive that benches near 300 MB/s is hitting this generation's ceiling.",

  "storage-cables/sata-3-0":
    "6 Gbps, the revision on current motherboards for hard drives and SATA SSDs. SATA 2.0 is 3 Gbps. An NVMe (Non-Volatile Memory Express) drive does not use this cable at all. It talks over PCIe and is far faster. If the drive is a 2.5-inch box with two L-shaped connectors, it is this bus.",

  "storage-cables/esata":
    "eSATA (External SATA) brings the internal SATA speed outside the case on a shielded cable, up to about 2 meters. USB external drives are easier and slower. eSATA does not carry power in the original form, so the drive often needs its own brick. The port is not USB.",

  "storage-cables/sata-data-cable":
    "The thin 7-pin cable with an L-shaped key, from the drive to the motherboard. It carries data only. Power is the wider 15-pin connector next to it. People mix them up because both are L-shaped. A loose data cable is why a drive spins and never appears.",

  "adapters/adapter":
    "An adapter only changes the plug shape. The signal stays the same, so it can be a passive piece of metal. A converter changes the signal itself, for example digital into analog, and needs electronics. DVI-D to HDMI can be an adapter. DVI-D to VGA cannot.",

  "adapters/converter":
    "A converter translates the signal, such as digital HDMI into analog VGA, and it has a chip and usually needs power. An adapter does not translate. It only changes the shape. If the question says the signal type changes, it is a converter.",

  "adapters/dvi-to-hdmi":
    "DVI-D and HDMI carry the same digital video, so a passive adapter works. You do not get audio from the DVI side. DVI to VGA is not passive unless the DVI port is DVI-I or DVI-A and actually has analog pins. Digital-only DVI cannot become VGA for free.",

  "adapters/dvi-to-vga":
    "This only works passively when the DVI port has analog pins, which means DVI-I or DVI-A. DVI-D is digital only, and a cheap passive VGA dongle does nothing on it. You would need a powered converter. Check the pins around the flat blade before you blame the monitor.",

  "adapters/usb-to-ethernet":
    "A dongle that adds an RJ45 jack through USB, for a laptop that has no Ethernet port. It needs a driver sometimes. It is not a USB hub, which only adds more USB ports. Speed is limited by the USB generation on the port you plugged into.",

  "adapters/usb-c-to-usb-a":
    "Lets a device with the old rectangular USB-A plug use an oval USB-C port on the computer. It does not add speed the device never had. A USB 2.0 flash drive through this adapter is still USB 2.0. It is a shape change, not an upgrade.",

  "adapters/usb-hub":
    "One USB port becomes several. A bus-powered hub shares the port's current and may not spin a hard drive. A self-powered hub has its own brick and can. It does not add Ethernet. That is a different dongle. Too many devices on an unpowered hub is why they disconnect.",

  "copper-connectors/rj11":
    "RJ11 (Registered Jack 11) is the small phone plug, 6 positions and usually 2 contacts, for a phone line or DSL. RJ45 is wider, 8 contacts, for Ethernet. An RJ11 will physically click into an RJ45 jack and then bend the outer pins. Do not do that.",

  "copper-connectors/rj45":
    "RJ45 (Registered Jack 45) is the 8-position, 8-contact plug on twisted-pair Ethernet. RJ11 is the narrower phone plug. A crimper attaches this plug. A punchdown tool terminates the same cable onto a jack instead. The plug is clear plastic so you can see the color order.",

  "copper-connectors/f-connector":
    "The threaded connector on coax, for cable TV and cable modems. You spin it on. It is not RJ45 and not a fiber connector. A loose thread here causes tiling video or a modem that will not lock. RG-6 is the cable it belongs on.",

  "copper-connectors/punchdown-block":
    "Wires are pushed into metal teeth on a 66 or 110 block. No plug is crimped. Phone rooms and patch panels terminate this way. A punchdown tool does the seating and the trim. A crimper is for RJ45 plugs, a different ending.",

  "copper-connectors/molex":
    "The old 4-pin drive power plug, with 5 V and 12 V, used by early hard drives and some fans and lights. SATA power is the newer 15-pin flat connector. Molex is keyed and people force it backward. The yellow wire is 12 V. Red is 5 V.",

  "copper-connectors/db-9":
    "A 9-pin D-shaped metal shell used for RS-232 serial, the console port on switches and routers. VGA's connector is also D-shaped but has three rows and 15 pins, and it is usually blue. DB-9 is two rows. Do not call a VGA plug a DB-9.",

  "copper-connectors/usb-a":
    "The flat rectangular plug that goes into the computer, the host side. USB-B is the squarer plug that goes into a printer or a scanner. USB-C replaces both with one oval shape. A cable is A on the computer end and B or C on the device end.",

  "copper-connectors/usb-b":
    "The squarish plug on the device end, classic on printers and some external drives. USB-A is the flat plug on the computer. They are opposite ends of the same old cable. Micro-USB is the small phone plug, not this.",

  "copper-connectors/micro-usb":
    "The small trapezoid plug on older Android phones and many accessories. It only inserts one way, unlike USB-C. Forcing it upside down breaks the port. Newer phones moved to USB-C. A charge-only cable of this shape will sync nothing.",

  "fiber-connectors/sc":
    "SC (Subscriber Connector) is the square push-pull fiber plug, remembered as stick and click. ST (Straight Tip) is round and bayonet, stick and twist. LC (Lucent Connector) is the small one packed into data centers. Square and a simple push means SC.",

  "fiber-connectors/st":
    "ST (Straight Tip) is the round fiber connector with a bayonet lock, stick and twist, like a BNC. SC is square and pushes straight on. LC is the tiny latch used in dense panels. Round plus a twist means ST.",

  "fiber-connectors/lc":
    "LC (Lucent Connector) is the small fiber plug, often two of them clipped together for a duplex pair, packed into data-center panels. SC is the larger square push-pull. ST is round and twists. Little connector means LC.",

  "memory-basics/ram":
    "RAM (Random-Access Memory) is the working space the CPU uses while the machine is on. Cut the power and it is empty. A hard drive or SSD keeps data without power. If the computer is slow because too many apps are open, it is running out of this, not out of disk.",

  "memory-basics/dimm":
    "A DIMM (Dual Inline Memory Module) is the full-length stick in a desktop. A laptop uses the shorter SO-DIMM (Small Outline DIMM). They are not interchangeable. The notch position also changes with DDR generation, so a DDR4 DIMM will not seat in a DDR5 slot.",

  "memory-basics/so-dimm":
    "A SO-DIMM (Small Outline DIMM) is the short memory stick in laptops and tiny PCs. A desktop DIMM is too long for the slot. Some ultrabooks solder the memory and have no socket at all. Check for a socket before you buy a stick.",

  "memory-basics/sdram":
    "SDRAM (Synchronous Dynamic RAM) times its transfers to the system clock instead of running free. All the DDR generations are descendants of this idea. DDR (Double Data Rate) moves data on both edges of the clock. Plain SDRAM is the older single-rate part.",

  "memory-basics/memory-key-notch":
    "The slot and the stick each have a notch in a position that changes with the DDR generation. A DDR3 stick will not seat in a DDR4 slot, on purpose. If you are forcing it, you have the wrong generation. It is not a tighter fit you can overcome.",

  "ddr/ddr3":
    "DDR3 uses 240 pins on a desktop DIMM and 204 on a SO-DIMM. DDR4 jumps to 288 and 260 and moves the notch, so the sticks are not interchangeable. If the pin count in the question is 240 or 204, it is DDR3, not DDR4.",

  "ddr/ddr4":
    "DDR4 desktop sticks have 288 pins, the same count as DDR5, but the notch is in a different place so they will not seat in each other's slots. The SO-DIMM is 260 pins. DDR5's laptop stick is 262. Same desktop pin count, different generation. Use the notch, not the pin count alone.",

  "ddr/ddr5":
    "DDR5 desktop modules are 288 pins, same as DDR4, with a different key. The SO-DIMM is 262 pins, two more than DDR4's 260. Each module splits into two 32-bit channels and regulates its own power on the stick. That on-module power management is the feature the exam wants, not just the speed.",

  "memory-tech/parity-memory":
    "An extra bit can tell you a single bit flipped, and then it stops. It cannot correct the error. ECC (Error-Correcting Code) memory detects and fixes a single-bit error. Parity is the weaker, older cousin. A server that must keep running wants ECC, not parity.",

  "memory-tech/ecc-memory":
    "ECC (Error-Correcting Code) memory finds and fixes a single-bit error, which is why servers use it. Parity only finds the error. The motherboard and CPU have to support ECC or the extra chips do nothing. Desktop boards usually do not.",

  "memory-tech/multichannel-memory":
    "The memory controller talks to two, three, or four sticks at once, widening the path. Dual-channel is the common two-stick case. A single stick still works and runs at half that width. The slots are usually color paired. Matching size and speed matters.",

  "memory-tech/dual-channel":
    "Two matched sticks in the paired slots, often the same color, so the controller reads them together. One stick, or two sticks in the wrong slots, falls back to single-channel and leaves bandwidth on the table. Triple and quad are the same idea with more sticks.",

  "memory-tech/single-channel":
    "Only one stick, or the sticks are not in the paired slots, so the memory path is half as wide as dual-channel. The computer still boots. It is just slower when it is moving a lot of data. Check the motherboard color code before you assume you need faster RAM.",

  "memory-tech/virtual-ram":
    "When physical RAM fills up, the OS parks idle pages on disk and brings them back later. That disk space is the virtual part. It prevents an immediate crash and it is much slower than real RAM. Adding RAM is the fix. A faster SSD only makes the swapping hurt less.",

  "memory-tech/registered-memory":
    "A register on the stick buffers the signals between the memory controller and the chips, so a server can drive many sticks. Desktops use unbuffered memory and will not boot with registered sticks. ECC is a separate feature. A stick can be registered, ECC, both, or neither.",

  "memory-tech/unbuffered-memory":
    "The memory controller talks to the chips directly, with no register in between. This is ordinary desktop RAM. Registered memory is the buffered server kind and will not run on a desktop board. If the question says a normal PC, it is unbuffered.",

  "storage/hdd":
    "An HDD (Hard Disk Drive) stores bits on spinning magnetic platters. It is cheap per gigabyte and slow, and a drop can crash the heads. An SSD (Solid-State Drive) has no moving parts and survives shock. Clicking or grinding means this drive is dying. An SSD does not click.",

  "storage/ssd":
    "An SSD (Solid-State Drive) stores data in flash chips. Nothing spins, so it is quiet, fast, and fine with being bumped. An HDD is the spinning-platter drive. NVMe (Non-Volatile Memory Express) is a way an SSD talks over PCIe. A SATA SSD uses the older, slower cable.",

  "storage/nvme":
    "NVMe (Non-Volatile Memory Express) is the protocol an SSD uses to talk over PCIe (Peripheral Component Interconnect Express), skipping the SATA bottleneck. AHCI is the older SATA protocol. An M.2 stick can be either SATA or NVMe. The socket key and the motherboard setting decide which. The shape alone does not.",

  "storage/sas":
    "SAS (Serial Attached SCSI) is the enterprise drive connection: faster than SATA, and built so you can pull a drive while the server stays up. NVMe over PCIe is faster still. SAS and SATA plugs look related, and many backplanes accept both, but a SAS drive will not run on a plain SATA-only controller.",

  "storage/m-2":
    "M.2 is the small stick shape, not a speed. The same socket can carry a SATA SSD or an NVMe SSD, depending on the key and what the board wired up. mSATA is the older small card M.2 replaced. Read the spec before you buy a stick that physically fits and electrically does nothing.",

  "storage/m-2-m-key":
    "One notch, the M key, wired for PCIe x4. That is the usual NVMe SSD. A B-key stick is SATA or only PCIe x2 and will not fit an M-only socket. B+M has both notches so it can go in either socket, usually at SATA speed.",

  "storage/m-2-b-key":
    "One notch, the B key, for SATA or a narrower PCIe x2 link. It will not fit a modern M-key NVMe socket. M-key is the fast NVMe notch. B+M fits both holes and usually runs at the slower speed.",

  "storage/m-2-bplusm-key":
    "Two notches, so the stick fits a B socket or an M socket. That compatibility usually means it is a SATA SSD, not a full-speed four-lane NVMe drive. An M-key-only stick is the fast one and will not fit a B-only socket.",

  "storage/msata":
    "mSATA (Mini-SATA) is the small card in older laptops, electrically just SATA in a different shape. M.2 replaced it and is not the same connector. An mSATA drive will not plug into an M.2 slot. If the laptop is more than a few years old and the drive looks like a wide mini card, check for this.",

  "storage/usb-flash-drive":
    "A thumb drive: flash memory with a USB plug, for carrying files. It is not an external SSD in performance, and it is not an SD card, which needs a reader. Losing one is a security event because there is no login on the stick itself.",

  "storage/hot-swappable-drive":
    "You can pull this drive and seat a replacement while the system stays powered on, typical of server bays and some USB enclosures. A normal internal SATA drive in a desktop is not safe to yank live. Hot spare is different: that drive is already installed and waiting to take over automatically.",

  "storage/sd-card":
    "An SD (Secure Digital) card is the flash card cameras and phones use. Capacity brands changed the name: SD, then SDHC, then SDXC, and an old reader may not understand the newer card. It is not a USB stick and not an SSD.",

  "hdd-specs/5-400-rpm":
    "5,400 revolutions per minute is the slower spin, quieter and cooler, used in laptops and many external drives. 7,200 is the normal desktop speed. Lower RPM means longer waits for the platter to come around. An SSD has no RPM at all.",

  "hdd-specs/7-200-rpm":
    "7,200 RPM is the ordinary desktop hard drive speed. 5,400 is the slower laptop and external speed. 10,000 and 15,000 are server drives. If the question says a standard desktop disk and does not say enterprise, this is the number.",

  "hdd-specs/10-000-rpm":
    "10,000 RPM is a server spin rate, faster seeks than 7,200, used before SSDs took over. 15,000 is faster still. A desktop is almost never this. Heat and noise go up with the speed. An SSD beats both without spinning.",

  "hdd-specs/15-000-rpm":
    "15,000 RPM is the fastest common spinning drive, a high-end server part with the shortest seek times among platters. 10,000 is the step below. Both are largely replaced by SSDs. If the question wants the highest RPM, this is it.",

  "hdd-specs/2-5-inch-drive":
    "The 2.5-inch form is the laptop hard drive and also the common case for a SATA SSD. A 3.5-inch drive is the larger desktop and server platter drive and will not fit a laptop bay. Screws and brackets differ. Check the bay before you order.",

  "hdd-specs/3-5-inch-drive":
    "The big desktop and server hard drive size. Laptops and most SATA SSDs are 2.5-inch. A 3.5-inch drive needs the larger bay and the larger power and screw pattern. Adapters exist to put a 2.5-inch SSD into a 3.5 bay. The reverse does not fit.",

  "optical/cd":
    "A CD (Compact Disc) holds about 700 MB and is read with an infrared laser. DVDs use a red laser and hold gigabytes. Blu-ray uses a blue-violet laser. If the capacity in the question is under a gigabyte, it is a CD.",

  "optical/dvd":
    "A single-layer DVD (Digital Versatile Disc) holds 4.7 GB and uses a red laser. A dual-layer DVD is 8.5 GB. A CD is 700 MB with an infrared laser. Blu-ray is 25 GB with a blue-violet laser. 4.7 GB is the number that means single-layer DVD.",

  "optical/dual-layer-dvd":
    "Two recording layers, 8.5 GB, still a red laser. A single-layer DVD is 4.7 GB. Blu-ray starts at 25 GB and uses a different color laser. Players that only do single-layer may not read this disc. The capacity is the tell.",

  "optical/blu-ray":
    "A blue-violet laser reads a tighter pattern, 25 GB on one layer, used for high-definition movies. A dual-layer Blu-ray is 50 GB. DVD is red and 4.7 or 8.5 GB. A drive that plays DVDs will not play these unless it has the blue laser.",

  "optical/dual-layer-blu-ray":
    "Two layers, 50 GB, blue-violet laser. Single-layer Blu-ray is 25 GB. DVD never gets near 50 GB. If the question says 50 GB optical, this is the disc.",

  "raid/raid-0":
    "RAID 0 stripes data across at least two drives so reads and writes are fast, and it keeps no extra copy. Lose either drive and everything is gone. RAID 1 is the one that mirrors. People say RAID and assume safety. Level 0 is the level with none.",

  "raid/raid-1":
    "RAID 1 writes the same data to two drives, a mirror. Either drive can fail and the data is still there. You only get the capacity of one drive. RAID 0 is the fast stripe that dies if one drive dies. RAID 1 does not stripe for speed.",

  "raid/raid-5":
    "RAID 5 stripes data and parity across at least three drives. Any one drive can die and the array rebuilds from the parity. A second failure during that rebuild loses the array. RAID 6 uses two parity blocks so it survives two deaths, and it needs four drives.",

  "raid/raid-6":
    "Two independent parity blocks are striped across at least four drives, so two drives can fail and the data survives. RAID 5 only survives one. The extra parity costs write speed and one more drive of capacity. Pick 6 when rebuilds are large and a second failure is realistic.",

  "raid/raid-10-1plus0":
    "RAID 10 is a stripe of mirrors: at least four drives, mirrored in pairs, then striped for speed. You can lose one drive in each mirror and keep going. You cannot lose both drives of the same mirror. RAID 6 also wants four drives but uses double parity instead of mirrors.",

  "raid/hot-spare":
    "A spare sits in the chassis, powered, doing nothing, until a member of the array fails. The controller then rebuilds onto it without anyone walking to the rack. It is not part of the live stripe. A hot-swappable bay is only the ability to pull a drive live. The spare is a drive already waiting.",

  "form-factors/atx":
    "ATX (Advanced Technology Extended) is the full desktop board, 12 by 9.6 inches, with the most expansion slots. Micro-ATX is 9.6 by 9.6 and has fewer slots but fits an ATX case. Mini-ITX is 6.7 inches square and usually has one slot. The big board is ATX.",

  "form-factors/micro-atx":
    "9.6 by 9.6 inches, a shorter square than full ATX, with fewer slots. The mounting holes line up with an ATX case, so it fits the big case. Mini-ITX is smaller still, 6.7 inches, and will not use the full set of ATX standoffs. If the question says fewer slots but still a standard tower, this is the board.",

  "form-factors/mini-itx":
    "Mini-ITX is 6.7 by 6.7 inches, for small cases, typically one expansion slot. Micro-ATX is 9.6 square and has more slots. You cannot put this tiny board's layout into a full ATX tray without standoffs in the right places, but the usual point of it is a small chassis.",

  "expansion-slots/pci":
    "PCI (Peripheral Component Interconnect) is the old parallel slot. Cards share one bus, so they contend for bandwidth. PCIe (Peripheral Component Interconnect Express) replaced it with independent serial lanes. A PCI card will not fit a PCIe slot. If the slot is the long white one on an old board, it is PCI.",

  "expansion-slots/pcie":
    "PCIe (Peripheral Component Interconnect Express) gives each card its own serial lanes, named x1, x4, x8, or x16 by how many lanes the slot offers. PCI was the shared parallel bus before it. A short card can go in a longer slot. A long card cannot go in a short one.",

  "expansion-slots/pcie-x16-slot":
    "The long slot, electrically 16 lanes, where a graphics card goes. An x1 card can sit in it and just use one lane. An x16 card will not fit in the short x1 slot. The physical length is the clue. The longest slot is this one.",

  "expansion-slots/pcie-x1-slot":
    "The short slot, one lane, used for a network card, a sound card, or a USB card. A graphics card is too long and needs the x16 slot. You may put this short card into a longer slot if the x1 slots are full. The reverse does not fit.",

  "expansion-slots/pcie-lane":
    "A lane is one pair of wires sending and one pair receiving. x1 is one lane, x16 is sixteen of them in parallel, so the wider slot moves more data. Generations change how fast each lane is. A generation newer roughly doubles the rate per lane.",

  "expansion-slots/pcie-slot-compatibility":
    "A smaller card fits in a bigger slot and runs with however many lanes it needs. An x16 card does not fit in an x1 slot, and you should not cut the slot to force it. Also check that the slot is not a shorter electrical width hiding in a long plastic connector. Some boards do that.",

  "expansion-slots/pcie-generations":
    "Each new PCIe generation about doubles the throughput of one lane. A generation 4 card in a generation 3 slot still works, at the slower slot's rate. They negotiate down. The slot shape does not change between generations. Speed does.",

  "board-connections/24-pin-atx-power":
    "The wide connector from the power supply into the motherboard, the main power. Older boards used 20 pins. The extra 4 often unclip so one cable does both. The 4-pin or 8-pin connector up by the CPU is a separate cable. Forgetting the CPU plug is why fans spin and nothing posts.",

  "board-connections/4-8-pin-cpu-power":
    "A square 4-pin or 8-pin plug near the processor socket, delivering extra 12 V to the CPU. It is not the big 24-pin main connector and not the PCIe plug for a graphics card, even though they look similar. A machine that spins fans and never posts often has this one unplugged.",

  "board-connections/front-panel-header":
    "A row of small pins for the case's power button, reset button, power LED, and speaker. The manual's diagram is mandatory. The USB header is a different, larger block that feeds the front USB ports. Swapping those does not work. Power button pins are a momentary short, not a power feed.",

  "board-connections/usb-header":
    "A block of pins on the board that a cable from the case's front USB ports plugs into. It is not the tiny front-panel power-button header. USB 2 and USB 3 headers have different shapes. Forcing the wrong one bends pins.",

  "board-connections/fan-header":
    "A 3-pin header controls fan speed by voltage. A 4-pin header adds a PWM (Pulse-Width Modulation) wire so the board can pulse the fan while leaving it at 12 V. A case fan plugged into a chassis header is this. The CPU fan header is the one you must use for the cooler if you want the board to watch it.",

  "board-compat/lga-socket":
    "LGA (Land Grid Array) puts the pins in the socket, on the motherboard. The CPU has flat pads. Bend a pin and you damaged the board, not the chip. PGA (Pin Grid Array) is the opposite: pins stick out of the CPU. Intel desktops are LGA. AMD has used both.",

  "board-compat/pga-socket":
    "PGA (Pin Grid Array) puts the pins on the CPU. They drop into holes in the socket. Bend a pin and you damaged the chip. LGA (Land Grid Array) puts the pins in the socket instead. Look at which part has the needles before you decide what you broke.",

  "board-compat/cpu-and-board-compatibility":
    "A CPU only fits the socket and chipset it was designed for. Intel and AMD are not interchangeable, and two Intel generations often are not either. The sticker on the board is not enough. Check the vendor's CPU support list, because a BIOS update is sometimes required even when the socket matches.",

  "board-compat/server-motherboard":
    "Built for more than a desktop: often two CPU sockets, a large number of RAM slots, ECC memory, and a remote-management chip so you can power it on over the network. A multisocket board is specifically the two-CPU part of that idea. A desktop ATX board has one socket and usually no ECC.",

  "board-compat/multisocket-board":
    "The board has two or more physical CPU sockets so several processors share the chassis. A multicore CPU is several cores in one socket, a different idea. Servers use multisocket boards. Desktops almost never do.",

  "bios/bios":
    "BIOS (Basic Input/Output System) is the old firmware that runs first, tests the hardware, and starts the operating system. UEFI (Unified Extensible Firmware Interface) is the replacement: graphical, supports huge GPT disks, and does Secure Boot. People still say BIOS for the setup screen. The exam wants the distinction.",

  "bios/uefi":
    "UEFI (Unified Extensible Firmware Interface) is the modern firmware. It boots from GPT (GUID Partition Table) disks larger than the old 2 TB limit, has a mouse-driven setup, and supports Secure Boot. Legacy BIOS uses the old MBR scheme and a text setup. A disk that will not boot in legacy mode is often GPT and needs UEFI.",

  "bios/post":
    "POST (Power-On Self-Test) is the firmware checking RAM, CPU, and video before it tries to load an operating system. Beep codes and debug LEDs are how it reports a failure when there is no picture yet. A successful POST then hands off to the boot device. It is not the operating system loading.",

  "bios/cmos-battery":
    "The coin cell powers the small memory that holds firmware settings and the clock while the PC is unplugged. A dead cell shows up as the wrong date, or as settings that reset every time you pull power. Clearing the CMOS with a jumper does the reset on purpose. A dead battery does it by accident.",

  "bios/cmos-clear-jumper":
    "A two-pin jumper you short, with the power cord removed, to wipe firmware settings back to defaults. Use it when a bad overclock or a forgotten supervisor password locks you out. Pulling the coin cell does the same job more slowly. The jumper is the intentional reset. A dead battery is the accidental one.",

  "bios/firmware-flash":
    "Updating BIOS or UEFI rewrites the chip the computer boots from. If power fails in the middle, the board may not start at all. Do it on a reliable power source, and only with the file for that exact board. This is not a Windows update. There is no operating system involved yet.",

  "bios/secure-boot":
    "The firmware refuses to start a bootloader that is not signed by a key it trusts, which blocks some rootkits and also blocks unsigned Linux installers until you turn it off or enroll a key. A supervisor password only stops people changing settings. Secure Boot stops an untrusted loader from running.",

  "bios/boot-order":
    "The ordered list of devices the firmware tries: SSD, then USB, then network. If a USB stick is first, the PC may sit on a non-bootable flash drive and never reach Windows. 'Boot device not found' is often this list, not a dead drive. Put the real system disk first.",

  "bios/supervisor-password":
    "This password locks the firmware setup, so a stranger cannot change boot order or disable the TPM. The PC still boots without it. A user password, or power-on password, stops the machine before the operating system loads. Forgetting the supervisor password means a CMOS clear.",

  "bios/user-password":
    "The machine asks for this before it will boot, every power-on. It does not protect the firmware screens by itself. The supervisor password does that. If you want to stop a thief using the laptop, this is the one. If you want to stop them changing BIOS, you want the supervisor password.",

  "bios/usb-permissions":
    "A firmware switch that disables USB ports, or disables booting from USB, so someone cannot walk up with a live stick. It is not a Windows policy. It happens before the OS. Secure Boot is a different control: it cares about signatures, not about whether USB exists.",

  "bios/fan-and-temperature-settings":
    "The firmware setup shows CPU and chassis temperatures and lets you set fan curves. A curve that never ramps will cook the CPU. A curve that is too aggressive is loud. This is not the operating system's fan app, though both can fight each other if you set them twice.",

  "tpm/tpm":
    "A TPM (Trusted Platform Module) is a chip on the motherboard that stores encryption keys, including the ones BitLocker uses. Pull the drive and put it in another PC and the keys are not there. An HSM (Hardware Security Module) is a separate appliance for a whole company's keys, not a PC chip.",

  "tpm/hsm":
    "An HSM (Hardware Security Module) is a dedicated box or card that holds and uses cryptographic keys for servers, payment systems, and certificate authorities. A TPM is the small chip on a PC motherboard. You buy an HSM when many servers need a hardened key vault, not when one laptop needs BitLocker.",

  "tpm/tpm-anti-brute-force":
    "The TPM slows down and then locks after too many wrong PIN or password guesses, so a thief cannot grind through a dictionary. It is hardware behavior, not a Windows account lockout. Waiting, or using the recovery key, is how you get back in. Hammering the PIN makes it worse.",

  "cpu/cpu":
    "The CPU (Central Processing Unit) runs the instructions of programs. A GPU (Graphics Processing Unit) is a separate processor aimed at drawing and at massively parallel math. RAM holds the data the CPU is working on. If the question says the general-purpose brain of the computer, it is the CPU.",

  "cpu/32-bit-processor":
    "A 32-bit CPU can address about 4 GB of RAM and cannot run 64-bit operating systems. A 64-bit CPU runs both 32-bit and 64-bit apps and addresses far more memory. If the machine has 8 GB installed and only sees 4, you may be on a 32-bit OS even if the CPU is 64-bit.",

  "cpu/64-bit-processor":
    "It can address far more than 4 GB and runs 64-bit and 32-bit software. A 32-bit CPU cannot run a 64-bit OS at all. x64 is the Intel and AMD version of this. ARM is a different 64-bit design used in phones and Apple silicon.",

  "cpu/x64":
    "x64 is the 64-bit extension of the Intel and AMD x86 instruction set, what Windows calls a 64-bit PC. ARM (Advanced RISC Machine) is a different instruction set, common in phones and current Macs. Software built for one does not run on the other without emulation.",

  "cpu/arm":
    "ARM (Advanced RISC Machine) is a power-efficient instruction set used in phones, tablets, and Apple silicon. x64 is the Intel and AMD PC instruction set. An ARM Windows laptop will not run a random x64 installer at full speed, and sometimes not at all. Low power is the reason it exists.",

  "cpu/multicore":
    "Several full cores sit on one chip and run different threads at the same time. Hyper-threading, or SMT (Simultaneous Multithreading), is one core pretending to be two logical CPUs. A 4-core chip with SMT shows 8 logical processors. Multicore is real extra cores. SMT is extra scheduling slots.",

  "cpu/hyper-threading-smt":
    "SMT (Simultaneous Multithreading), Intel's name Hyper-threading, lets one physical core track two threads so it stays busy when one thread is waiting. The OS shows two logical CPUs per core. It is not two cores. A multicore chip has several real cores, and each of those may also have SMT.",

  "cpu/vt-x-amd-v":
    "VT-x is Intel's hardware virtualization. AMD-V is AMD's. Hypervisors use it to run guest operating systems efficiently. If a VM refuses to start and says virtualization is disabled, you turn this on in firmware. It is not a Windows feature you install.",

  "expansion-cards/sound-card":
    "An add-in card for better audio outputs, inputs, and processing than the codec built into the motherboard. It usually goes in a short PCIe slot. Integrated audio is the one already on the board. If the jacks on the case are dead but a USB headset works, check this card or the onboard codec before you buy speakers.",

  "expansion-cards/video-card":
    "A separate board with its own GPU (Graphics Processing Unit) and its own memory, seated in the long PCIe x16 slot, and usually fed by a 6-pin or 8-pin power cable. Integrated graphics live inside the CPU and borrow system RAM. No picture after installing this card often means the monitor is still plugged into the motherboard port.",

  "expansion-cards/integrated-gpu":
    "The GPU is inside the CPU, with no extra board, and it uses a slice of system RAM. The monitor plugs into the motherboard's HDMI or DisplayPort. A video card has its own memory and its own ports on a bracket. The moment a video card is installed, the firmware often disables this one.",

  "expansion-cards/capture-card":
    "It takes an incoming video signal, from a camera or a game console, and records or streams it. It is not a video card, which sends video out to a monitor. One captures. The other displays. The console's HDMI goes into this card.",

  "expansion-cards/device-driver":
    "The small piece of software that teaches the operating system how to talk to one specific device. Hardware can be perfect and still do nothing if this is missing or wrong. A yellow mark in Device Manager is the usual clue. Firmware is code on the device itself. A driver is code in the OS.",

  "cooling/case-fan":
    "A fan in the chassis moves air. Intake at the front, exhaust at the rear, so dust and heat flow one direction. It does not touch the CPU. The heat sink and the CPU fan do that. Reversing every fan so they all blow in leaves heat with nowhere to go.",

  "cooling/heat-sink":
    "A block of metal fins bolted to the chip, conducting heat out into the air. A fan often blows through the fins. Without paste or a pad between the chip and the sink, the microscopic gaps insulate and the CPU overheats immediately. The sink is the metal. The paste is the filler.",

  "cooling/thermal-paste":
    "A grease you spread between the CPU lid and the cooler so air gaps do not insulate the joint. Too much pastes over the edges. Too little leaves bare spots. A thermal pad is a pre-cut solid sheet that does the same job with less mess, common on laptop chips and voltage regulators.",

  "cooling/thermal-pad":
    "A soft solid sheet, already the right thickness, used instead of grease on chips where you do not want a mess, such as laptop GPUs and power circuits. Paste is the spreadable compound used on desktop CPUs. Do not stack a pad and paste. Pick one.",

  "cooling/liquid-cooling":
    "A pump moves coolant from a block on the CPU to a radiator, where fans dump the heat. It is quieter at high loads than a small screaming air cooler. A leak is the failure air cooling cannot have. An all-in-one is the sealed version. A custom loop is the one you fill yourself.",

  "cooling/passive-cooling":
    "No fan at all. A large heat sink sheds heat by convection. Silent, and limited to low-power chips. A tablet and some tiny PCs work this way. A desktop CPU at full load will throttle or shut down if you remove its fan and leave only a small sink.",

  "cooling/heat-pipe":
    "A sealed copper tube with fluid inside. Heat boils the fluid at the chip end, vapor races to the fins, condenses, and returns. It moves heat to where the fins and the fan are. It is not a liquid-cooling loop with a pump. Many air coolers and laptops are full of these tubes.",

  "psu/psu":
    "The PSU (Power Supply Unit) takes wall AC and makes the DC voltages the PC uses, mainly 12 V, 5 V, and 3.3 V. A dead supply looks like a dead motherboard. Test with a known-good supply before you replace the board. Wattage is how much it can deliver, not a measure of quality.",

  "psu/psu-input-voltage":
    "Wall power in. About 120 V in North America and about 230 V in Europe. Most supplies switch automatically. Older ones have a red slider. Leave that slider on 115 while plugged into 230 V and the supply is destroyed. The output side is the low DC voltages, a different number.",

  "psu/psu-output-voltages":
    "What the PC actually consumes: +3.3 V, +5 V, and +12 V DC. Drives and the CPU pull hard on 12 V. Logic uses 5 and 3.3. The wall side is 120 or 230 V AC. A multimeter on a connector checks these rails. A rail that sags under load crashes the machine.",

  "psu/psu-wattage":
    "The maximum power the supply can continuously deliver. Add up the CPU, GPU, and drives, then pick a supply above that total so it is not running flat out. A higher wattage does not force more power into the PC. The PC draws what it needs. Too small a supply shuts off or reboots under load.",

  "psu/modular-psu":
    "Cables unplug from the supply, so you only install the ones you use and the case stays cleaner. It does not add redundancy. A redundant supply is a second whole unit that takes over if the first dies. Modular is about cable clutter.",

  "psu/redundant-psu":
    "Two supplies share the load, or one waits. If one fails, the other keeps the server up, and you replace the dead one live. A modular supply only has detachable cables. It is still a single point of failure. Redundant means two complete power supplies.",

  "psu/80-plus":
    "A badge that the supply converts at least 80 percent of the AC it pulls into DC at specified loads. The rest becomes heat. Bronze, Gold, and Platinum are higher efficiencies. It is not a wattage rating. A Gold 500 W unit is efficient. It is not an 800 W unit.",

  "psu/voltage-selector":
    "A manual 115/230 switch on older supplies. Set to 115 and plugged into 230 V, the supply is destroyed, often with a pop. Modern supplies sense the voltage and have no switch. If you see the red slider, check it before you plug in abroad.",

  "power-connectors/sata-power":
    "The wide 15-pin plug that feeds a SATA drive 3.3 V, 5 V, and 12 V. The thin 7-pin cable next to it is data only. Molex is the older 4-pin power plug. A drive that spins up with no data cable never appears. A drive with no power cable does not spin.",

  "power-connectors/pcie-6-pin":
    "An extra power plug for a graphics card, rated 75 W on top of what the slot provides. The 8-pin version is 150 W. A card with an 8-pin socket is not satisfied by a 6-pin plug. Forcing it leaves pins unpowered and the card crashes under load.",

  "power-connectors/pcie-8-pin":
    "150 W of extra graphics-card power, versus 75 W for the 6-pin. High-end cards need one or two of these, or the newer 16-pin 12V-2x6. The slot itself only supplies a limited amount. A card that boots and then dies in a game is often missing this cable.",

  "power-connectors/12v-2x6-12vhpwr":
    "The 16-pin graphics connector, also called 12VHPWR, rated up to 600 W for the newest cards. It must be fully seated. A half-inserted plug overheats. An 8-pin PCIe cable is the older 150 W connector and does not go in this socket without the adapter the card includes.",

  "mfd/mfd":
    "An MFD (Multifunction Device) prints, scans, and copies, and sometimes faxes, in one box. A printer that only prints is not one. The scan and copy path is why it has a glass bed or a document feeder. Treat the scanner as part of the device, not a separate USB gadget.",

  "mfd/pcl":
    "PCL (Printer Command Language) is HP's page language. The computer sends a compact description and the printer renders it, which is fast, and the exact look can shift a little between printer models. PostScript is Adobe's language and aims to look the same on every device. Design shops care. A basic office often does not.",

  "mfd/postscript":
    "Adobe's page language. The file describes the page in a device-independent way, so a proof and the final printer match. PCL (Printer Command Language) is faster and can look slightly different on each model. If the question says consistent output across printers, it is PostScript.",

  "mfd/duplex-printing":
    "The printer flips the sheet and prints the other side without you touching it. Manual duplex is you flipping the stack yourself. Orientation is portrait versus landscape, a different setting. Duplex is about using both sides.",

  "mfd/orientation":
    "Portrait is taller than wide. Landscape is wider than tall. This is independent of which tray the paper comes from and of whether both sides are printed. A spreadsheet that runs off the page usually wants landscape, not a larger tray.",

  "mfd/tray-settings":
    "Which drawer, and what size and type of paper is loaded there. A job that asks for legal paper while the tray is set to letter will refuse to print or pull the wrong stock. Orientation does not pick the drawer. This setting does.",

  "mfd/print-quality":
    "The DPI (dots per inch) choice. Higher detail uses more ink or toner and takes longer. Draft or economy mode is the low end and looks faded on purpose. A faded page with quality set to best means you are low on toner, not stuck in draft.",

  "mfd/badging":
    "You tap an ID badge on the printer and it releases the jobs you sent. Nobody walking by can grab your printout. Secure print is the version where you type a PIN instead of tapping a card. Both hold the job. The credential is the difference.",

  "mfd/secure-printing":
    "The job sits on the printer until you type a PIN at the panel, so a confidential page is not sitting in the output tray. Badging is the same hold, released with an ID card tap instead of a PIN. Without either, the page prints immediately.",

  "mfd/audit-logs":
    "A record of who printed which document and when. It does not stop a print. Secure print and badging do that. Logs answer the question after the fact. You need them for a policy that says printing must be traceable.",

  "mfd/flatbed-scanner":
    "One sheet, or a book, laid on the glass. You place each page. An ADF (Automatic Document Feeder) pulls a stack through by itself. A book or an ID card has to go on the glass. A 30-page contract belongs in the feeder.",

  "mfd/adf":
    "An ADF (Automatic Document Feeder) grabs a stack and scans every page without you lifting the lid each time. The flatbed is the glass for one page or a bound book. A jam in the feeder is a roller problem, not a glass problem.",

  "mfd/network-scan-services":
    "The scanner sends the file itself: to an email address, to an SMB (Server Message Block) share, or to a cloud folder. You do not have to walk a USB stick back to a PC. Scan-to-email failing is usually SMTP credentials on the device, not a bad glass.",

  "mfd/printer-driver":
    "The driver turns the application's print job into the language the printer understands, PCL or PostScript. The wrong driver produces gibberish or missing options like duplex. Reinstalling the matching driver fixes garbled output that a new toner cartridge will not.",

  "mfd/collate":
    "For three copies of a three-page document, collate prints 1-2-3, then 1-2-3, then 1-2-3, so each copy is already a set. Uncollated prints 1-1-1, then 2-2-2, then 3-3-3, and you sort by hand. It is not duplex. Duplex is front and back.",

  "mfd/shared-printer":
    "One computer or a print server offers the printer to everyone else on the network. The other PCs send jobs to that share. They do not each need a cable. A printer with its own network port does not need a sharing PC. This term is the PC-in-the-middle version.",

  "laser/toner-cartridge":
    "The cartridge holds the dry powder. On many models the imaging drum is built into the same cartridge, so replacing toner also replaces the drum. On bigger machines they are separate. Empty toner prints blank or very faint. A scratched drum prints lines. Know which part you actually changed.",

  "laser/imaging-drum":
    "A charged cylinder. The laser draws the page by discharging spots, and toner sticks to those spots. A scratched drum makes a repeating line down every page. The fuser is the hot rollers later in the path. The drum creates the image. The fuser melts it onto the paper.",

  "laser/fuser":
    "Two rollers, hot enough to melt the powder into the paper fibers. A failed fuser leaves toner that smears off the page with a thumb. The drum and the cartridge can be fine. The fuser is a burn hazard. Let it cool before you pull it. It is part of the maintenance kit.",

  "laser/maintenance-kit":
    "A scheduled bundle, usually a new fuser plus pickup rollers and pads, installed after a set page count. It is not a toner cartridge. After you install it you reset the maintenance counter, or the printer keeps begging for a kit it just received.",

  "laser/page-count-reset":
    "The printer counts pages and calls for a maintenance kit at a threshold. Installing the kit does not clear that counter by itself. You reset it in the menu, or the warning never goes away. This is not a toner-level reset.",

  "laser/pickup-roller":
    "The rubber roller that grabs the top sheet and starts it into the printer. When it glazes over, the printer sits and clicks and no paper moves. The separation pad is the part that holds the rest of the stack back so only one sheet goes. No feed at all is the pickup roller. Several sheets at once is the pad.",

  "laser/separation-pad":
    "A friction pad that stops the second and third sheets from following the first. A worn pad feeds a stack at once, a multifeed. A worn pickup roller feeds nothing. If too many pages go through together, replace the pad, not the roller.",

  "laser/transfer-roller":
    "It charges the paper so the powder jumps off the drum and onto the sheet. A failed transfer leaves a faint image or a blank page even though the drum formed the picture. The transfer belt is the color-laser version, collecting all four colors before the paper. Monochrome machines use the roller.",

  "laser/transfer-belt":
    "On a color laser, each color is laid onto this belt and then the combined image goes to the paper in one pass. A monochrome machine uses a transfer roller straight to the paper and has no belt. Streaks of one missing color point at a cartridge. A repeating defect on every color can be the belt.",

  "laser/laser-calibration":
    "The printer lines the four color images up and sets density, often by itself. Misaligned colors, cyan peeking out from black text, mean it needs to run. Head cleaning is an inkjet thing and wastes ink. Calibration on a laser does not involve nozzles.",

  "laser/laser-printer-cleaning":
    "Wipe loose powder with a lint-free cloth, slightly damp if needed. A household vacuum throws the fine powder through its filter and makes a mess, and can spark. This is not the same as replacing a cartridge. You are removing stray toner from the path.",

  "laser/processing-step":
    "Before any hardware moves, the printer builds the page image in its own memory from the job the computer sent. A complex page that fails here throws a memory error. Nothing has been charged or fused yet. The later steps only paint whatever this step stored.",

  "laser/charging-step":
    "A corona wire or roller lays an even negative charge across the whole drum, a blank slate. The laser has not written anything yet. If this charge is uneven, the page comes out shaded or blotchy before you blame the toner.",

  "laser/exposing-step":
    "The laser scans the drum and knocks the charge off only where the image should be. Everywhere else stays charged. Developing, the next step, is when toner sticks to those discharged spots. People merge these two. The laser writes. The toner comes after.",

  "laser/developing-step":
    "Toner, charged so it is attracted to the spots the laser discharged, jumps onto the drum. The image is now powder sitting on the drum, not yet on paper. Transfer is the step that moves it to the sheet. A cartridge problem shows up here.",

  "laser/transferring-step":
    "The powder leaves the drum and lands on the paper, pulled by a charged roller or a belt. The image is on the page but still loose. You could smear it. Fusing is the hot step that melts it permanently. A blank page with a good drum is often a failed transfer.",

  "laser/fusing-step":
    "Heat and pressure melt the loose powder into the paper so it cannot smear. This is the hot part of the path. If toner rubs off a finished page, this step failed, not the laser. Cleaning, the last step, wipes the drum for the next page and does not heat anything.",

  "laser/cleaning-step":
    "A blade scrapes leftover powder off the drum so the next page does not show a ghost of the last one. Double images mean this did not happen. It is not the fuser, which melts toner onto paper, and not something you do with a cloth. The printer does it every page.",

  "inkjet/ink-cartridge":
    "Liquid ink, typically cyan, magenta, yellow, and black. Some cartridges include the nozzles. Some are just a tank, and the print head stays in the printer. A laser uses dry toner, not this. A dried cartridge clogs and prints stripes or nothing.",

  "inkjet/inkjet-print-head":
    "The nozzles that spray droplets. On some models they are part of the cartridge you throw away. On others they are a permanent part you clean. A laser has no nozzles. It has a drum. Stripes of a missing color are clogged nozzles here.",

  "inkjet/inkjet-feed-rollers":
    "Rubber rollers that pull the sheet through an inkjet. Glazed rollers fail to grab, the same symptom as a laser pickup roller, different machine. The carriage belt moves the head side to side. It does not pull paper.",

  "inkjet/carriage-and-belt":
    "A belt drags the print head left and right across the page. If the head stalls or grinds at one side, look at this belt and the carriage rail, not at the paper rollers. Paper feed is a different motor. A laser does not have a scanning carriage like this.",

  "inkjet/inkjet-calibration":
    "Prints an alignment page so the nozzles of each color land on the same spot. Misaligned output looks like shadowed or offset text. Head cleaning is the other maintenance: it flushes clogs and spends ink. Alignment does not clear a clog.",

  "inkjet/head-cleaning":
    "The printer fires ink through the nozzles to clear a clog, so you use real ink to do it. Run it when a color drops out in stripes. Calibration only aligns nozzles that already fire. Cleaning will not fix a misaligned but working head, and it can empty a cartridge.",

  "thermal/thermal-printer":
    "No ink and no toner. A heated element darkens special coated paper, the way a receipt printer works. Ordinary paper comes out blank. The image fades with heat and time, which is why receipts die in a hot car. An impact printer is the noisy one that hits a ribbon.",

  "thermal/thermal-paper":
    "The coating turns dark where it is heated. There is no ink on it. It fades, especially in heat and sunlight, so it is a poor archive. Put plain copy paper in a thermal printer and you get a blank receipt. The paper is the consumable, not a cartridge.",

  "thermal/heating-element":
    "A row of tiny heaters that darken dots on the coated paper. A dead section of the element leaves a permanent white line down every receipt. There is no nozzle to clean and no drum to replace. The element is the print engine.",

  "thermal/thermal-feed-assembly":
    "Rollers that move the paper roll across the heating element. A jam or a wrinkled receipt is this path, not the heater. If the paper moves and the print is blank, you have the wrong paper or a dead element. If the paper does not move, it is the feed.",

  "thermal/thermal-printer-cleaning":
    "Wipe the heating element with isopropyl alcohol and clear paper dust from the path. There is no toner to vacuum and no ink to flush. A dirty element prints light or streaked receipts. Alcohol, not water, and not a household vacuum.",

  "impact/impact-printer":
    "Pins strike an inked ribbon onto the paper, loud, and able to print through carbon copies. Nothing else in a modern office can do multipart forms. A laser melts powder. An inkjet sprays. Neither hits hard enough to mark the second sheet.",

  "impact/impact-print-head":
    "A column of pins fired by electromagnets against the ribbon. The head gets hot and can burn you. Missing pins leave gaps in characters, a dotted letter with holes. That is a head problem, not a faded ribbon. A faded but complete character is the ribbon.",

  "impact/printer-ribbon":
    "A fabric loop soaked in ink. When characters get light but are still complete, replace the ribbon. When characters are missing dots, pins in the head are broken and a new ribbon will not help. It is not a toner cartridge and not an ink tank.",

  "impact/tractor-feed":
    "Sprockets catch the holes on the edges of continuous paper and pull it through. Cut sheets in a tray are a friction feed, a different mechanism. If the holes tear or the paper walks sideways, the sprockets are the thing to seat.",

  "impact/multipart-forms":
    "Carbon or carbonless copies stacked so one strike marks every layer: invoices, shipping forms. Only an impact printer hits hard enough. A laser or inkjet prints the top sheet and leaves the copies blank. If the business needs duplicates in one pass, they need this paper and an impact printer.",

  "virtualization/virtualization":
    "One physical computer runs several operating systems at once, each in its own virtual machine, sharing the real CPU, RAM, and disk. A dual-boot machine runs one OS at a time. A container shares the host kernel instead of bringing a whole OS. Virtualization here means full guest operating systems.",

  "virtualization/sandbox":
    "A throwaway virtual machine for opening a suspicious file or testing a change. If it breaks, you delete it or roll back. A snapshot is the saved moment you roll back to. The sandbox is the isolated machine. The snapshot is the restore point inside it.",

  "virtualization/snapshot":
    "A saved point in time of a virtual machine's disk and memory, so you can undo a bad change. It is not a backup you can restore onto different hardware, and it grows the datastore if you keep many. A sandbox is the isolated VM you might snapshot before an experiment.",

  "virtualization/legacy-software-in-a-vm":
    "An old application that only runs on an old operating system gets that old OS inside a VM, on modern hardware. You are not rewriting the app. Cross-platform virtualization is running a different family's OS, such as Windows on a Mac, which may not be about age at all.",

  "virtualization/cross-platform-virtualization":
    "The guest OS is a different platform from the host, such as Windows running on a Mac. Legacy software in a VM is about age: an old OS for an old app, possibly the same platform. Cross-platform is about the instruction set or the OS family not matching the host.",

  "virtualization/hypervisor":
    "The software that creates virtual machines and divides CPU, RAM, and storage among them. Type 1 runs on the bare hardware. Type 2 runs as an application on an existing OS. The hypervisor is the manager. The guest OS is what you install inside a VM.",

  "virtualization/type-1-hypervisor":
    "Installed straight on the server hardware, with no general-purpose OS underneath. Data centers use this: VMware ESXi, Hyper-V on bare metal. A Type 2 hypervisor is an app, like a desktop VMware Workstation or VirtualBox, running on Windows or macOS. Type 1 wastes less resource on a host desktop.",

  "virtualization/type-2-hypervisor":
    "An application on top of a normal operating system. You install VirtualBox or VMware Workstation on your laptop and then create VMs. A Type 1 product is the operating system, running on the bare server. If the question says a tech running a VM on their work PC, it is Type 2.",

  "virtualization/vm-resource-requirements":
    "Each running guest needs its own slice of RAM, disk, and CPU. Ten VMs do not share one copy of 4 GB. Overcommit exists, but if the host runs out of RAM the guests crawl. A container shares the host kernel and is lighter. A full VM is not.",

  "virtualization/virtual-switch":
    "Software inside the hypervisor that connects VM network adapters to each other and to the physical NIC. A bridged VM joins the real LAN and gets its own address. A NAT VM hides behind the host's address. The virtual switch is the fabric those modes plug into.",

  "virtualization/vdi":
    "VDI (Virtual Desktop Infrastructure) runs the desktop OS on a server in the data center. The user connects remotely and sees that desktop. The PC on the desk can be a thin client. A container runs one app, not a whole desktop. A local VM runs on the user's own computer.",

  "virtualization/containerization":
    "The app runs in an isolated box that shares the host's OS kernel, so it starts fast and uses less RAM than a VM with a whole second operating system. It cannot run a different kernel. A Windows container needs a Windows host. VDI (Virtual Desktop Infrastructure) is a full desktop for a user, not one app.",

  "virtualization/guest-os":
    "The operating system installed inside the virtual machine. The host machine is the physical computer running the hypervisor. The guest thinks it has its own hardware. Drivers in the guest talk to virtual devices the hypervisor presents. Patch the guest the way you would patch a real PC.",

  "virtualization/host-machine":
    "The physical server or PC, and its hypervisor, that the virtual machines run on. The guest OS lives inside a VM. If the host loses power, every guest on it goes down. High availability moves guests to another host. It does not make the host itself immortal.",

  "virtualization/bridged-vm-network":
    "The VM is plugged into the real LAN through the host's NIC and gets its own IP from the office DHCP server. Other PCs can ping it. NAT networking hides the VM behind the host's address, so the LAN never sees it. Bridged is the one that looks like another computer on the desk.",

  "virtualization/nat-vm-network":
    "The VM borrows the host's IP address to reach the network. Devices on the LAN cannot start a connection to the VM, because they only see the host. Bridged mode gives the VM its own address on the LAN. NAT is the default on a laptop hypervisor because it needs no extra DHCP setup.",

  "cloud-models/public-cloud":
    "The provider owns the hardware and sells it to anyone: AWS, Azure, a public website host. You share the underlying machines with strangers, isolated by software. A private cloud is dedicated to one organization. Public means anyone can buy an account, not that your data is public.",

  "cloud-models/private-cloud":
    "The cloud stack serves only one organization, either in its own building or on hardware reserved for it. A public cloud mixes many customers. Hybrid uses both: private for the sensitive systems, public for the burst. Private is about who else shares it, not about whether it is on-premises.",

  "cloud-models/hybrid-cloud":
    "Some workloads stay on a private cloud and some run on a public one, and they are built to work together, such as bursting extra web servers into the public side during a sale. It is not two unrelated accounts. Community cloud is several organizations sharing one cloud for a common mission.",

  "cloud-models/community-cloud":
    "Several organizations with the same rules, such as hospitals or universities, share one cloud instead of each building a private one. A public cloud is open to any customer. A community cloud is a closed group with a shared concern. It is not one company's private cloud.",

  "cloud-models/iaas":
    "IaaS (Infrastructure as a Service) hands you virtual machines, networks, and storage. You install the OS and your apps. The provider runs the hardware. PaaS (Platform as a Service) also runs the OS and the runtime, and you only bring code. SaaS (Software as a Service) is a finished app.",

  "cloud-models/paas":
    "PaaS (Platform as a Service) gives you a place to deploy code. The provider patches the OS, the runtime, and the platform. You do not manage virtual machines. IaaS leaves the OS to you. SaaS leaves you nothing to deploy. You just use the application.",

  "cloud-models/saas":
    "SaaS (Software as a Service) is a finished application you open in a browser, like webmail. You do not patch servers or deploy builds. PaaS is where your developers deploy their own code. IaaS is raw virtual machines. If the user only has a login, it is SaaS.",

  "cloud-traits/internal-shared-resources":
    "The shared pool of servers and storage lives in your own data center, cloud-style, but you own the building. External shared resources are the same idea hosted by a provider. Internal is about location and ownership. Private cloud is about who is allowed to use it.",

  "cloud-traits/external-shared-resources":
    "A third party hosts the pool. You rent capacity. You do not own the hardware or the building. Internal shared resources are the same pooling idea inside your own data center. External is the usual public-cloud arrangement.",

  "cloud-traits/metered-utilization":
    "You pay for what you consume, the way you pay for electricity, instead of buying a server that sits idle. A fixed lease of a whole server is not this. Turning off a test VM to stop the bill is the behavior metered pricing creates.",

  "cloud-traits/rapid-elasticity":
    "Capacity grows and shrinks automatically with demand, adding web servers for a spike and removing them after. High availability is different: it keeps the service up when a piece fails, using redundancy. Elasticity is about matching size to load. Availability is about surviving failure.",

  "cloud-traits/high-availability":
    "Redundant copies in more than one place, so a failed host or a failed data center does not take the service down. Rapid elasticity is scaling the number of servers with traffic. You can have one without the other. A single huge server is neither elastic nor highly available.",

  "cloud-traits/file-synchronization":
    "A cloud folder keeps the same files current on a laptop, a phone, and the web. Edit on one, the others catch up. This is not a backup by itself if the sync happily copies a ransomware encryption to every device. Backup is a separate copy you can roll back.",

  "cloud-traits/multitenancy":
    "Many customers run on the same physical infrastructure, separated by software so one tenant cannot see another's data. A private single-tenant deployment gives you the hardware alone. Multitenancy is how public cloud stays cheap. The isolation is the whole security question.",

  "trouble-hardware/post-beep-codes":
    "Before video works, the firmware reports hardware failure as beeps. The pattern is specific to the BIOS vendor, so you look up that chart. One beep is often success. A repeating pattern points at RAM or video. No beeps and no fans is power, not POST.",

  "trouble-hardware/blue-screen-bsod":
    "A BSOD (Blue Screen of Death) is Windows halting because it cannot continue, often a bad driver or failing RAM. Write down the stop code before you reboot. A spinning pinwheel is the Mac equivalent of a hang, not a Windows stop. A black screen with no error is power, cable, or video, not a stop code.",

  "trouble-hardware/spinning-pinwheel":
    "The macOS wait cursor that never ends. The Mac is hung, in one app or the whole system. It is not a Windows blue screen and not a Linux kernel panic. Force-quit the app first. If the whole machine is stuck, it is a deeper hang, not a display cable.",

  "trouble-hardware/black-screen":
    "Work from the outside in: monitor power, the correct input, the cable, then the video card, then whether the PC is actually posting. A blue screen means the PC is on and Windows crashed. A black screen may be a monitor on the wrong input while the PC is fine.",

  "trouble-hardware/no-power":
    "Nothing spins. Check the wall outlet, the power strip, the supply's own switch, and then the supply itself, before you condemn the motherboard. Fans that spin with no picture is a different fault, often the CPU power plug or RAM. No power means the DC rails never came up.",

  "trouble-hardware/fans-spin-nothing-else":
    "The supply is producing some power, because fans move, but the board never posts. The usual miss is the 4-pin or 8-pin CPU power plug left unplugged next to the socket. After that, suspect the supply under load and then the motherboard. A completely dead PC, no fans, is the no-power path instead.",

  "trouble-hardware/sluggish-performance":
    "The machine works and is slow. Look at CPU, memory, and disk in Task Manager, then free disk space, pending updates, and malware. Overheating causes throttling and shutdowns, a different pattern. A machine that is slow only when the fan is screaming is heat. A machine that is always at 100 percent disk is this.",

  "trouble-hardware/overheating":
    "Dust, a dead fan, blocked intake, or dried thermal paste. The CPU slows down or the PC shuts off after it has been on a while. Intermittent shutdowns right at boot are more likely power. Clean and reseat the cooler before you replace the CPU.",

  "trouble-hardware/burning-smell":
    "Shut it off now. Something is overheating to the point of scorching, often the power supply or a swollen component. Do not keep testing. A grinding noise is mechanical, a fan or a hard drive, and does not smell. Burning is electrical or a failing supply.",

  "trouble-hardware/intermittent-shutdowns":
    "The PC dies and comes back, with no blue screen. Heat does this after the machine warms up. A failing power supply does it under load, such as when a game starts. A blue screen is a software or RAM crash with an error. A shutdown with no error is power or temperature.",

  "trouble-hardware/application-crashes":
    "One program dies, the OS stays up. Check the application event log, then update or reinstall that app, then test RAM if several unrelated apps crash. A blue screen takes the whole OS down and is a different severity. One app is not a dying power supply.",

  "trouble-hardware/grinding-noise":
    "A bearing is failing, either a fan or a hard drive. An SSD cannot grind. Back up immediately if it might be the drive, because clicking and grinding precede a dead platter. A burning smell is electrical, not a bearing. Replace the noisy part. Do not oil a modern fan.",

  "trouble-hardware/swollen-capacitors":
    "The metal tops of capacitors on the motherboard dome or leak. The board will crash, fail to post, or act randomly. Replace the board. It is not a bulging battery. A swollen battery is a lithium pack in a laptop or phone, a fire risk of a different kind.",

  "trouble-hardware/wrong-date-and-time":
    "The coin cell that keeps the firmware clock alive is dead, so the date resets whenever power is removed. HTTPS sites then fail certificate checks because the clock is in the past. Replacing the cell fixes it. A CMOS clear jumper resets settings on purpose. This symptom is the cell failing on its own.",

  "trouble-hardware/continuous-reboot":
    "The machine starts, almost posts or almost loads Windows, and restarts in a loop. Think RAM seated badly, overheating at startup, or a driver crash with automatic restart enabled. A single shutdown under load is the power supply. A loop from the moment you press power is this.",

  "trouble-storage/drive-led-status":
    "Server bays and RAID controllers use lights: activity, predicted failure, and rebuild in progress. A solid fault light is a dead member. A blinking light during a rebuild is expected and not a second failure. Learn the vendor's colors before you pull a drive that is actually rebuilding.",

  "trouble-storage/clicking-or-grinding-drive":
    "The heads are hitting or the spindle bearing is gone. Copy the data off now if the drive still mounts, then replace it. An SSD cannot make this noise. A grinding fan is higher pitched and changes when you stop the fan with a finger briefly. A click from the bay is the disk.",

  "trouble-storage/bootable-device-not-found":
    "The firmware looked through the boot list and found nothing it could start. Check the boot order, the data and power cables, whether the drive appears in the firmware at all, and then the bootloader. A drive that shows in the firmware but will not start has a software boot problem. A drive that does not show has a cable or a dead disk.",

  "trouble-storage/data-loss-or-corruption":
    "Files open as garbage or disappear. Restore from backup first, then find out whether the disk or the file system is at fault. RAID is not a backup. A mirrored pair can faithfully store the corrupted file on both drives. Backup is a separate copy from an earlier time.",

  "trouble-storage/extended-read-write-times":
    "The drive still works and takes far too long. On a spinning disk that means failing sectors it is retrying. Check S.M.A.R.T. (Self-Monitoring, Analysis, and Reporting Technology) before it dies completely. A drive that clicks is further along. Slowness with a healthy S.M.A.R.T. report may be a fragmented disk or a failing cable.",

  "trouble-storage/raid-failure":
    "One member of a redundant array died. Replace that disk and let the controller rebuild. RAID 0 has nothing to rebuild. The data is already gone. Do not rip out a second drive while a RAID 5 is rebuilding, because the array cannot survive another loss until the rebuild finishes.",

  "trouble-storage/s-m-a-r-t":
    "S.M.A.R.T. (Self-Monitoring, Analysis, and Reporting Technology) is the drive watching its own reallocated sectors, temperature, and spin-up time, and warning you before it dies. A failed attribute is a reason to replace the disk now, while it still mounts. It is not a performance score. IOPS measures speed.",

  "trouble-storage/iops":
    "IOPS (Input/Output Operations Per Second) counts how many small reads and writes a drive completes each second. SSDs win by a huge margin over spinning disks. It is not a health metric. S.M.A.R.T. is the health metric. A drive can have great IOPS today and a failing S.M.A.R.T. attribute.",

  "trouble-storage/drive-not-recognized":
    "The firmware or the OS does not see the disk. Check both cables, power, and whether a new drive still needs to be initialized and partitioned in Disk Management. A drive that is seen but will not boot is a boot-order or bootloader problem. Unseen means connection, power, or a dead drive.",

  "trouble-storage/raid-offline":
    "The array has lost more drives than its level can tolerate, so the volume is not available at all. RAID 5 goes offline after a second failure. RAID 1 goes offline only if both mirrors die. Rebuilding one failed drive is a degraded array, still online. Offline means you are past what redundancy can save.",

  "trouble-display/incorrect-input-source":
    "The monitor is powered and the PC is fine, but the monitor is listening to HDMI while the cable is on DisplayPort. Cycle the input button. A bad cable shows snow, flicker, or nothing on every input. Wrong input shows a perfectly normal 'no signal' on the input you are not using.",

  "trouble-display/bad-video-cable":
    "Reseat both ends, then swap the cable. Bent pins on VGA or a half-seated HDMI cause flicker, wrong colors, or no picture. If a different cable fixes it, stop. The GPU and the panel are fine. A wrong input setting is not fixed by a new cable.",

  "trouble-display/burned-out-projector-bulb":
    "Projector lamps have a rated life and then they dim or fail. Let the projector cool before you open the lamp door. A projector that shuts off after a few minutes with a hot smell is overheating, a filter and fan problem, not a dead lamp. A lamp that is simply dark is this.",

  "trouble-display/fuzzy-image":
    "The output resolution does not match the panel's native pixel grid, so the display scales and softens. Set it to the native number. A bad analog VGA cable also looks soft, but a digital HDMI image that is only fuzzy at the wrong resolution is scaling, not the cable.",

  "trouble-display/burn-in":
    "A static image, a taskbar or a news ticker, has aged those pixels, and you still see it after the content changes. OLED is prone to this. A dead pixel is one dot stuck black. Burn-in is a ghost of a whole shape. It is permanent.",

  "trouble-display/dead-pixel":
    "One pixel stays black no matter what the image is. You cannot repair it. A stuck pixel is lit the wrong color and sometimes recovers if you cycle colors on it. Burn-in is a larger ghost of a static picture, not a single dot.",

  "trouble-display/stuck-pixel":
    "The pixel is on, stuck showing one color, not black. Cycling colors or a gentle pixel-massage sometimes frees it. A dead pixel is black and stays black. Replace the panel only if stuck pixels do not recover and they bother the user.",

  "trouble-display/flashing-screen":
    "The image drops in and out. Try the cable and a different refresh rate first, then the video driver, then the backlight on a laptop. A fuzzy but stable image is resolution. Flashing is an intermittent connection, a rate the panel cannot hold, or a failing backlight inverter on old machines.",

  "trouble-display/incorrect-colors":
    "Colors are shifted or missing. On VGA, a bent pin drops one color channel, red, green, or blue. On a digital link, check the cable, the color profile, and calibration. A dead pixel is one dot. This is the whole image tinted or missing a channel.",

  "trouble-display/dim-image":
    "First raise the brightness setting. If the image is still faint and a flashlight on the panel reveals the picture, the backlight or, on old laptops, the inverter has failed. The LCD itself is still drawing. A black screen with no flashlight image is a dead panel or no signal.",

  "trouble-display/projector-shuts-off":
    "It runs a few minutes and powers down to protect itself. Clean the filter and the vents and confirm the fan spins. A burned-out bulb is dark from the start, not a thermal shutdown. Overheating is the one that works, then quits.",

  "trouble-display/no-audio-from-display":
    "HDMI and DisplayPort can carry audio, and Windows often still has the speakers or a headset selected. Change the playback device to the display. Also unmute the monitor. A VGA cable cannot carry audio at all, so this symptom on VGA is expected, not a fault.",

  "trouble-display/screen-artifacts":
    "Random lines, blocks, or tearing across the image, changing with the picture. That points at the GPU or its driver, not at a wrong resolution, which looks evenly soft. Reseat the card, try another driver, then another card. A single stuck pixel is not artifacts.",

  "trouble-mobile/poor-battery-health":
    "The battery's maximum capacity has fallen after many charge cycles. It still charges. It just does not last. A swollen battery is a physical failure and a fire risk, not merely a worn pack. Health is a percentage in the settings. Replace the pack when that percentage gets low.",

  "trouble-mobile/swollen-battery":
    "The case is splitting or the screen is lifting because the lithium cell is puffing up. Stop using it, do not puncture it, and do not keep charging it. Recycle it through a proper channel. A worn battery that simply dies at 40 percent is health, not swelling.",

  "trouble-mobile/broken-screen":
    "Cracked glass, a shattered LCD, or both. A protector and a case are how you avoid the next one. If touch fails but the picture is perfect, it may be only the digitizer. If the picture is broken and touch works, it is the panel. Replace the part that actually failed.",

  "trouble-mobile/improper-charging":
    "Try a different cable and a different brick before you replace the battery. Then clean lint out of the port. A phone that only charges with the cable held at an angle has a damaged port, not a bad battery. Slow charging on a laptop charger may be the wrong wattage.",

  "trouble-mobile/no-connectivity":
    "No Wi-Fi and no cellular. Confirm airplane mode is off and the individual radios are on, then reset network settings. A bad SIM affects cellular only, and Wi-Fi would still work. Both radios down at once is a settings or a radio-firmware problem.",

  "trouble-mobile/liquid-damage":
    "Power it off and do not plug it in. Charging a wet board shorts it. Look for the liquid contact indicator, a small tab that turns color when wet, so you know whether a warranty claim is honest. Rice is not a repair. Corrosion shows up days later.",

  "trouble-mobile/mobile-overheating":
    "Close heavy apps, take the case off, and get it out of the sun. A swollen battery also runs hot and is dangerous. A phone that is hot only while navigating in a car mount is workload and sunlight. A phone that is hot while idle may be a failing battery.",

  "trouble-mobile/digitizer-issues":
    "Touches land in the wrong place or are missed. The picture can be perfect, because the digitizer is a separate layer from the panel. Recalibrate if the OS offers it, otherwise replace the digitizer. A cracked picture with accurate touch is the panel, not this.",

  "trouble-mobile/cursor-drift":
    "The pointer crawls across the screen with nobody touching it. On a laptop, the palm is brushing the trackpad, or the pad needs a recalibration or a driver update. It is not a stuck pixel. A digitizer fault is a touch landing in the wrong spot when you do touch it.",

  "trouble-mobile/damaged-port":
    "Bent or broken pins inside the charge port, often from a cable yanked sideways. The phone charges only at an angle, or not at all, while a wireless charger still works. That split tells you the battery is fine and the port is not. Lint can mimic this. Clean before you replace the port.",

  "trouble-mobile/no-gps-lock":
    "Satellite positioning needs a view of the sky and location permission turned on. Indoor, the phone may fall back to Wi-Fi and towers via location services, or it may show nothing if those are off too. A compass app spinning forever outdoors is this, not a dead cellular radio.",

  "trouble-mobile/short-battery-life":
    "The phone dies halfway through the day. Check which apps and radios are busy, screen brightness, and then the battery health percentage. Poor health means the cell itself cannot hold a full charge anymore and should be replaced. A phone that never reaches 100 percent while plugged in is a charging problem instead.",

  "trouble-network/intermittent-wireless":
    "The Wi-Fi drops and comes back. Walk the site with an analyzer: overlapping channels, a dying access point, or a microwave on 2.4 GHz. A PC that always has 169.254.x.x is not intermittent. It never got DHCP. Intermittent means it works, then it doesn't, then it does.",

  "trouble-network/slow-network-speeds":
    "The link stays up and moves data slowly. Check a congested channel, a duplex mismatch on a wired port (one side full, one side half), and a backup job saturating the link. High latency is delay, not throughput. You can have low latency and still be slow if the bandwidth is full.",

  "trouble-network/169-254-x-x-address":
    "An address in 169.254.0.0/16 means APIPA (Automatic Private IP Addressing). The PC gave up waiting for DHCP and invented an address. It can talk only to other APIPA hosts on the same wire. Check the DHCP server, the VLAN, and the cable. A 192.168 address means DHCP actually answered.",

  "trouble-network/no-connectivity-wired":
    "The Ethernet link is dead or useless. Look at the link lights, swap the cable, then check the IP, mask, and gateway, then ping the gateway. No link light is physical. A link light with no gateway ping is addressing. Wireless intermittence is a different path.",

  "trouble-network/jitter":
    "The delay between packets varies. One packet takes 20 ms, the next takes 200. Voice and video fall apart under that, even when average latency looks fine. High latency is a consistently long delay, such as satellite. Jitter is the unevenness. QoS (Quality of Service) is how you protect real-time traffic from it.",

  "trouble-network/poor-voip-quality":
    "VoIP (Voice over IP) sounds robotic or drops words when packets arrive late, unevenly, or not at all. That is latency, jitter, and loss. Give voice its own priority with QoS (Quality of Service) so a file copy cannot starve it. Adding bandwidth without priority often fails, because the next backup fills the new pipe too.",

  "trouble-network/port-flapping":
    "A switch port goes up and down over and over. The usual cause is a bad cable, a failing NIC, or duplex mismatch. It is not a DHCP problem. DHCP problems still have a stable link light. Flapping is the link itself bouncing. Replace the cable first.",

  "trouble-network/high-latency":
    "Every packet takes a long time, consistently. Satellite is the classic case, because of the distance to orbit. Congestion does it too. Jitter is when the delay swings around rather than staying high. A ping that is always 600 ms is latency. A ping that jumps from 10 to 400 is jitter.",

  "trouble-network/external-interference":
    "Something outside the network is trampling 2.4 GHz: a microwave, a cordless phone, a baby monitor, or metal and concrete killing the signal. 5 GHz is less bothered and has more channels. An analyzer shows the noise. This is not a bad DNS server. Names and pings both suffer when the radio itself is noisy.",

  "trouble-network/wrong-dns-server":
    "You can ping an IP address, so the path and the gateway work, and the browser cannot open a site by name. The DNS server address is missing or wrong. It is not a dead cable. A 169.254 address would fail the IP ping too. Fix the DNS setting or the DHCP scope that hands it out.",

  "trouble-network/duplicate-ip-address":
    "Two devices were given the same address, often one static and one from DHCP. Each works until the other speaks, then connections drop. Windows warns when it detects this. The fix is an exclusion or a reservation so DHCP does not hand out the address you typed by hand.",

  "trouble-network/exhausted-dhcp-scope":
    "Every address in the pool is already loaned, so the next device gets nothing and may fall back to 169.254. Shorten the lease, expand the scope, or free abandoned reservations. A wrong DNS server still gives the client an address. Exhaustion gives the client no address at all.",

  "trouble-printer/lines-down-the-page":
    "A laser with a line down every page has a scratched drum, and the line repeats at the drum's circumference. An inkjet with a white stripe is a clogged nozzle. Cleaning the inkjet head may fix the stripe. Cleaning will not fix a scratched drum. Replace the drum or the cartridge that contains it.",

  "trouble-printer/garbled-print":
    "Random symbols instead of the document means the printer did not understand the job. That is a wrong or corrupt driver, not a low toner cartridge. Install the driver that matches the model. A scratched drum prints the right content with a line through it. Garbled means the language was wrong.",

  "trouble-printer/toner-not-fusing":
    "The page looks right and the powder rubs off. The fuser is not getting hot enough to melt it into the paper. The drum did its job. Replacing the cartridge will not fuse the toner. Replace the fuser, and let it cool before you handle it.",

  "trouble-printer/paper-jams":
    "Paper stops in the path. Look for a torn scrap left from the last jam, worn rollers, and paper that is too thick, damp, or curled. A printer that never grabs a sheet is a pickup problem, not a jam. A jam means it grabbed the sheet and then lost it.",

  "trouble-printer/faded-prints":
    "The page is light. Toner or ink is low, or the driver is in economy mode. A page you can smear is not faded. It is unfused. Faded means the image is pale and dry. Check the level and the quality setting before you replace a drum.",

  "trouble-printer/paper-not-feeding":
    "The printer never pulls a sheet. The pickup roller is glazed, the tray setting is wrong, or the paper is stuck together from humidity. Several sheets going through at once is the separation pad, a different part. No sheet at all is the pickup.",

  "trouble-printer/multipage-misfeed":
    "Two or three sheets go through together. The separation pad is worn or the paper is damp and clinging. The pickup roller is doing too good a job because nothing is holding the stack back. Replacing the pickup roller does not fix a multifeed. Replace the pad.",

  "trouble-printer/stuck-print-queue":
    "Jobs sit in the queue and nothing comes out, or a single corrupt job blocks everyone behind it. Restart the Print Spooler service and cancel the stuck job. The printer hardware can be fine. This is a software queue on the PC or the print server.",

  "trouble-printer/speckling":
    "Random toner dots on the page. Powder is leaking inside, or the drum is dirty. Clean the printer and inspect the drum. A double image is a ghost of the previous page, which means the drum was not cleaned between pages. Specks are loose toner, not a ghost.",

  "trouble-printer/double-images":
    "A faint second copy of the page, shifted, because the drum did not fully clear the last image before the next charge. Replace the drum or the cartridge that contains it. Speckling is random dots from loose toner, not a recognizable ghost of the content.",

  "trouble-printer/printer-grinding-noise":
    "Gears, a carriage, or rollers are worn, or a scrap of paper is in the path. Stop it before you strip the gears. A hard drive grinds in the PC, not in the printer. An impact printer is supposed to be loud. A laser that suddenly grinds is not.",

  "trouble-printer/finishing-issues":
    "Staples jam, hole punches miss, or the booklet fold is crooked. The print itself is fine. The finisher attachment is mis-set or out of staples. This is not a driver language problem. Garbled output would show on the page, not in the staple.",

  "trouble-printer/wrong-page-orientation":
    "The content is rotated, portrait when you wanted landscape, or the reverse. Check both the application and the driver. They can disagree, and the driver wins. The tray and the paper size can be correct the whole time. Orientation is a separate checkbox.",

  "trouble-printer/blank-pages":
    "Paper comes out with nothing on it. A laser with an empty cartridge or a failed transfer roller does this. An inkjet with clogged nozzles or an empty tank does too. A faint smearable image is unfused toner, not a blank page. Blank means no image reached the paper.",

  "trouble-printer/printer-offline":
    "The computer cannot talk to the printer: it is powered off, the USB or network path is down, or the queue is pointed at the wrong port. A stuck queue still shows the printer as ready and jobs waiting. Offline means the PC has marked the device unreachable. Check power and the selected port first.",
}

export default why
