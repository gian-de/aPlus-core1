// Abbreviation study guide: quiz sections and the plain-English meaning for every abbreviation.
// Full names come from the Study guide's abbreviation list (src/data/guide.js + card `full`
// fields) so the guide and the quiz always agree. Ports and the Wi-Fi / PoE / cable numbers are
// pulled from the main catalog by src/game/abbrBank.js.

export const abbrTopics = [
  {
    id: "network-hardware",
    title: "Network hardware",
    blurb: "Networking acronyms and port numbers.",
  },
  {
    id: "everything-else",
    title: "Everything else",
    blurb: "PC, mobile and cloud acronyms, plus Wi-Fi, PoE and cable numbers.",
  },
]

export const abbrEntries = [
  // ---- Network hardware: networking acronyms ----
  {
    abbr: "TCP",
    topic: "network-hardware",
    meaning: "Connection-oriented transport; reliable, ordered delivery with acknowledgments.",
  },
  {
    abbr: "UDP",
    topic: "network-hardware",
    meaning: "Connectionless transport; fast, no acknowledgments; used by DNS and streaming.",
  },
  { abbr: "IP", topic: "network-hardware", meaning: "Addresses and routes packets between networks." },
  {
    abbr: "DHCP",
    topic: "network-hardware",
    meaning: "Hands out IP address settings automatically; runs over UDP.",
  },
  { abbr: "DNS", topic: "network-hardware", meaning: "Resolves hostnames to IP addresses." },
  {
    abbr: "FTP",
    topic: "network-hardware",
    meaning: "Unencrypted file transfer; separate data and control channels.",
  },
  {
    abbr: "SSH",
    topic: "network-hardware",
    meaning: "Encrypted remote terminal; secure replacement for Telnet.",
  },
  { abbr: "SMTP", topic: "network-hardware", meaning: "Sends email between mail servers." },
  {
    abbr: "POP3",
    topic: "network-hardware",
    meaning: "Downloads email to one client; usually deletes it from the server.",
  },
  {
    abbr: "IMAP",
    topic: "network-hardware",
    meaning: "Syncs email across devices; messages stay on the server.",
  },
  { abbr: "HTTP", topic: "network-hardware", meaning: "Unencrypted web traffic." },
  { abbr: "HTTPS", topic: "network-hardware", meaning: "Web traffic encrypted with TLS." },
  {
    abbr: "LDAP",
    topic: "network-hardware",
    meaning: "Queries and updates directory services like Active Directory.",
  },
  { abbr: "SMB", topic: "network-hardware", meaning: "Windows file and printer sharing, also called CIFS." },
  { abbr: "RDP", topic: "network-hardware", meaning: "Graphical remote desktop control of Windows systems." },
  { abbr: "NAT", topic: "network-hardware", meaning: "Router translates private addresses to a public one." },
  {
    abbr: "APIPA",
    topic: "network-hardware",
    meaning: "Self-assigned address when DHCP fails; works on the local subnet only.",
  },
  {
    abbr: "VLAN",
    topic: "network-hardware",
    meaning: "Splits one physical switch into separate logical broadcast domains.",
  },
  {
    abbr: "VPN",
    topic: "network-hardware",
    meaning: "Encrypted tunnel across a public network like the internet.",
  },
  { abbr: "LAN", topic: "network-hardware", meaning: "Network in one building; fast Ethernet and Wi-Fi." },
  { abbr: "WAN", topic: "network-hardware", meaning: "Connects LANs across cities or countries." },
  {
    abbr: "SAN",
    topic: "network-hardware",
    meaning: "Block-level storage network; volumes look like local drives.",
  },
  { abbr: "WLAN", topic: "network-hardware", meaning: "802.11 wireless network within a limited area." },
  {
    abbr: "DSL",
    topic: "network-hardware",
    meaning: "Broadband over phone lines; download is usually faster than upload.",
  },
  {
    abbr: "NFC",
    topic: "network-hardware",
    meaning: "Tap-range wireless, a few centimeters; payments, badges, quick pairing.",
  },
  {
    abbr: "RFID",
    topic: "network-hardware",
    meaning: "Radio tags for tracking; passive tags are powered by the reader's signal.",
  },
  { abbr: "NIC", topic: "network-hardware", meaning: "Connects a device to the network; has a MAC address." },
  { abbr: "PoE", topic: "network-hardware", meaning: "Carries power and data on one Ethernet cable." },
  { abbr: "QoS", topic: "network-hardware", meaning: "Gives voice and video priority over bulk downloads." },
  { abbr: "VoIP", topic: "network-hardware", meaning: "Phone calls carried over the data network." },
  {
    abbr: "MAC",
    topic: "network-hardware",
    meaning: "Media Access Control; the hardware address burned into a NIC.",
  },
  {
    abbr: "SSL",
    topic: "network-hardware",
    meaning: "Older encryption for HTTPS and LDAPS, replaced by TLS.",
  },
  {
    abbr: "TLS",
    topic: "network-hardware",
    meaning: "Modern encryption that secures web and other traffic.",
  },
  {
    abbr: "IoT",
    topic: "network-hardware",
    meaning: "Internet-connected devices like cameras and thermostats; segment them off.",
  },
  {
    abbr: "UTP",
    topic: "network-hardware",
    meaning: "No shielding; twists cancel interference; the most common cable.",
  },
  { abbr: "STP", topic: "network-hardware", meaning: "Foil or braid blocks EMI; must be grounded." },
  { abbr: "RJ45", topic: "network-hardware", meaning: "8P8C modular plug for twisted-pair Ethernet." },

  // ---- Everything else: PC, mobile, cloud and troubleshooting acronyms ----
  {
    abbr: "CPU",
    topic: "everything-else",
    meaning: "Executes program instructions; the computer's main processor.",
  },
  {
    abbr: "GPU",
    topic: "everything-else",
    meaning: "Renders images and accelerates parallel work like video and AI.",
  },
  { abbr: "RAM", topic: "everything-else", meaning: "Volatile working memory; cleared when power is lost." },
  {
    abbr: "ECC",
    topic: "everything-else",
    meaning: "Memory that detects and corrects single-bit errors; servers.",
  },
  { abbr: "DIMM", topic: "everything-else", meaning: "Full-size desktop memory stick." },
  { abbr: "SO-DIMM", topic: "everything-else", meaning: "Compact memory module for laptops and mini PCs." },
  {
    abbr: "DDR",
    topic: "everything-else",
    meaning: "Memory that transfers data on both edges of the clock (DDR4, DDR5).",
  },
  {
    abbr: "HDD",
    topic: "everything-else",
    meaning: "Spinning magnetic platters; cheap per gigabyte, slower.",
  },
  {
    abbr: "SSD",
    topic: "everything-else",
    meaning: "Flash storage with no moving parts; fast, silent, shock-resistant.",
  },
  { abbr: "NVMe", topic: "everything-else", meaning: "SSD protocol over PCIe; far faster than SATA." },
  {
    abbr: "SATA",
    topic: "everything-else",
    meaning: "The common drive interface and power connector for SSDs and HDDs.",
  },
  {
    abbr: "RAID",
    topic: "everything-else",
    meaning: "Combines drives for speed or redundancy (RAID 0, 1, 5, 6, 10).",
  },
  {
    abbr: "PCIe",
    topic: "everything-else",
    meaning: "Serial point-to-point expansion lanes; x1, x4, x8, x16 slots.",
  },
  { abbr: "USB", topic: "everything-else", meaning: "Universal connector for charging and data." },
  {
    abbr: "HDMI",
    topic: "everything-else",
    meaning: "Digital video plus audio in one cable; TVs and monitors.",
  },
  { abbr: "VGA", topic: "everything-else", meaning: "Analog video on a blue 15-pin connector." },
  {
    abbr: "BIOS",
    topic: "everything-else",
    meaning: "Legacy firmware that tests hardware and starts the boot process.",
  },
  {
    abbr: "UEFI",
    topic: "everything-else",
    meaning: "Modern firmware: GPT disks, Secure Boot, mouse-driven setup.",
  },
  {
    abbr: "POST",
    topic: "everything-else",
    meaning: "Checks the hardware before the operating system loads.",
  },
  {
    abbr: "CMOS",
    topic: "everything-else",
    meaning: "The coin cell that keeps firmware settings and the clock alive.",
  },
  {
    abbr: "TPM",
    topic: "everything-else",
    meaning: "Motherboard crypto chip storing keys; used by BitLocker.",
  },
  { abbr: "PSU", topic: "everything-else", meaning: "Converts AC wall power into DC for components." },
  {
    abbr: "LCD",
    topic: "everything-else",
    meaning: "Liquid crystals filter light from a separate backlight.",
  },
  {
    abbr: "OLED",
    topic: "everything-else",
    meaning: "Each pixel makes its own light; perfect blacks, burn-in risk.",
  },
  {
    abbr: "IPS",
    topic: "everything-else",
    meaning: "LCD panel with the best color accuracy and viewing angles.",
  },
  { abbr: "GPS", topic: "everything-else", meaning: "Satellite-based positioning." },
  { abbr: "SIM", topic: "everything-else", meaning: "Chip that ties a phone to a carrier account." },
  {
    abbr: "MDM",
    topic: "everything-else",
    meaning: "Central control of company phones: policies, apps, remote wipe.",
  },
  { abbr: "BYOD", topic: "everything-else", meaning: "Employee owns the phone; company data lives on it." },
  { abbr: "VM", topic: "everything-else", meaning: "A guest operating system running on a hypervisor." },
  {
    abbr: "VDI",
    topic: "everything-else",
    meaning: "Desktops run on central servers; users connect remotely.",
  },
  {
    abbr: "IaaS",
    topic: "everything-else",
    meaning: "Provider runs hardware and network; you manage the OS and apps.",
  },
  {
    abbr: "PaaS",
    topic: "everything-else",
    meaning: "Provider runs the platform; you build and deploy your code.",
  },
  {
    abbr: "SaaS",
    topic: "everything-else",
    meaning: "Finished application delivered over the internet, like webmail.",
  },
  {
    abbr: "BSOD",
    topic: "everything-else",
    meaning: "Windows stop error; note the stop code, check drivers and RAM.",
  },
  {
    abbr: "S.M.A.R.T.",
    topic: "everything-else",
    meaning: "Drive self-monitoring that warns of failure before it happens.",
  },
]
