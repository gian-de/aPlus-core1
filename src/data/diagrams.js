// Diagram cards for the Diagrams tab, in swipe order.
// `frame: "portrait"` keeps the taller, narrow diagrams from blowing up on wide screens.
export const diagrams = [
  {
    id: "request-journey",
    kicker: "Request journey",
    title: "One request, one journey",
    subtitle:
      "How a tap on your phone reaches the app servers across the internet — and how the reply gets back.",
    tip: "Every hop has a job: the phone resolves names (DNS) and picks a port, the router translates private addresses (NAT), and the cloud side filters, balances and forwards.",
    frame: "wide",
  },
  {
    id: "tcp-handshake",
    kicker: "TCP",
    title: "TCP three-way handshake",
    subtitle: "Before any data flows, TCP opens a connection with SYN → SYN-ACK → ACK.",
    tip: "SYN and ACK are flags in the TCP header. The handshake agrees on starting sequence numbers in both directions — that's why each ACK number is the other side's sequence number plus one.",
    frame: "portrait",
  },
  {
    id: "osi-model",
    kicker: "OSI model",
    title: "The 7 layers of OSI",
    subtitle: "Layer 7 at the top is what you see; Layer 1 at the bottom is the wire.",
    tip: "Bottom-up: Please Do Not Throw Sausage Pizza Away. Top-down: All People Seem To Need Data Processing. PDU ladder: data → segments → packets → frames → bits.",
    frame: "portrait",
  },
  {
    id: "dhcp-dora",
    kicker: "DHCP",
    title: "DHCP DORA",
    subtitle: "Four messages hand your device an IP address, subnet mask, gateway and DNS servers.",
    tip: "Discover is a broadcast; Offer, Request and Acknowledge finish the lease. DHCP runs over UDP — server port 67, client port 68.",
    frame: "portrait",
  },
  {
    id: "dns-lookup",
    kicker: "DNS",
    title: "DNS lookup journey",
    subtitle: "How shop.example.com becomes an IP address through the resolver and the DNS hierarchy.",
    tip: "Root → TLD (.com) → authoritative server. The resolver caches the answer (TTL), so the next lookup is instant.",
    frame: "portrait",
  },
]
