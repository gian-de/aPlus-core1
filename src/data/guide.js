// Study guide tables. Each one lays out a topic's cards in card order.
// Columns are spec fields, plus `full` (spelled-out name) and `def` (the card's note).
// `lead` puts that column before the term; `sub` shows a value under the term.
export const tables = [
  { id: "ports", label: "Ports", title: "Port numbers", topic: "ports", termLabel: "Protocol", lead: "port", columns: ["port", "full"], note: "Lowest to highest." },
  { id: "dns", label: "DNS", title: "DNS records", topic: "dns-records", termLabel: "Record", sub: "full", columns: ["def"], note: "SPF, DKIM, and DMARC are stored as TXT records." },
  { id: "wifi", label: "Wi-Fi", title: "Wi-Fi standards", topic: "wifi-standards", termLabel: "Standard", sub: "gen", columns: ["band", "speed"], note: "Oldest to newest." },
  { id: "cat", label: "Cat cables", title: "Twisted pair categories", topic: "cat-cables", termLabel: "Category", note: "Distance is the longest run at the top speed." },
  { id: "t568", label: "T568A/B", title: "T568A and T568B pinouts", topic: "t568", termLabel: "Pin", note: "Only pins 1, 2, 3, and 6 change between the two." },
  { id: "usb", label: "USB", title: "USB and Thunderbolt", topic: "peripheral-cables", termLabel: "Interface" },
  { id: "sata", label: "SATA", title: "SATA revisions", topic: "storage-cables", termLabel: "Revision" },
  { id: "poe", label: "PoE", title: "Power over Ethernet", topic: "poe", termLabel: "Standard" },
  { id: "ranges", label: "IP ranges", title: "Special address ranges", topic: "ip-ranges", termLabel: "Name", lead: "range", columns: ["range"], note: "Memorize the number with the name." },
  { id: "ddr", label: "DDR", title: "DDR pin counts", topic: "ddr", termLabel: "Generation" },
  { id: "raid", label: "RAID", title: "RAID levels", topic: "raid", termLabel: "Level" },
  { id: "discs", label: "Discs", title: "Optical disc capacity", topic: "optical", termLabel: "Disc" },
  { id: "boards", label: "Boards", title: "Motherboard sizes", topic: "form-factors", termLabel: "Form factor" },
]

// The abbreviations worth memorizing. Full names come from the cards, or from
// extraAbbreviations for the ones without a card of their own.
export const abbreviations = [
  // Networking
  "TCP", "UDP", "IP", "DHCP", "DNS", "FTP", "SSH", "SMTP", "POP3", "IMAP", "HTTP", "HTTPS",
  "LDAP", "SMB", "RDP", "NAT", "APIPA", "VLAN", "VPN", "LAN", "WAN", "SAN", "WLAN", "DSL",
  "NFC", "RFID", "NIC", "PoE", "QoS", "VoIP", "MAC", "SSL", "TLS", "IoT",
  // Hardware
  "CPU", "GPU", "RAM", "ECC", "DIMM", "SO-DIMM", "DDR", "HDD", "SSD", "NVMe", "SATA", "RAID",
  "PCIe", "USB", "HDMI", "VGA", "BIOS", "UEFI", "POST", "CMOS", "TPM", "PSU", "LCD", "OLED",
  "IPS", "UTP", "STP", "RJ45",
  // Mobile, cloud, troubleshooting
  "GPS", "SIM", "MDM", "BYOD", "VM", "VDI", "IaaS", "PaaS", "SaaS", "BSOD", "S.M.A.R.T.",
]

export const extraAbbreviations = [
  { abbr: "DDR", full: "Double Data Rate" },
  { abbr: "GPU", full: "Graphics Processing Unit" },
  { abbr: "MAC", full: "Media Access Control" },
  { abbr: "PoE", full: "Power over Ethernet" },
  { abbr: "QoS", full: "Quality of Service" },
  { abbr: "RAID", full: "Redundant Array of Independent Disks" },
  { abbr: "SATA", full: "Serial ATA" },
  { abbr: "SSL", full: "Secure Sockets Layer" },
  { abbr: "TLS", full: "Transport Layer Security" },
  { abbr: "USB", full: "Universal Serial Bus" },
  { abbr: "VM", full: "Virtual Machine" },
]
