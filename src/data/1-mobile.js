export default {
  id: "1",
  title: "Mobile Devices",
  weight: 13,
  objectives: [
    {
      id: "1.1",
      title: "Laptop hardware",
      topics: [
        {
          id: "laptop-parts",
          title: "Laptop hardware",
          nameAsk: "Which laptop part or upgrade?",
          cards: [
            { term: "Lithium-ion battery", def: "Standard laptop battery; no memory effect, wears down with charge cycles." },
            { term: "Keycap", def: "Removable top of a single key; clips off to replace." },
            { term: "Laptop keyboard", def: "Usually replaced as one unit; ribbon cable to motherboard." },
            { term: "Laptop RAM upgrade", def: "Add or swap SO-DIMMs; some models have memory soldered down." },
            { term: "HDD to SSD migration", def: "Clone or image the old drive, then swap in the new one." },
            { term: "Wireless card", def: "M.2 Wi-Fi/Bluetooth module; antenna wires run up into the display." },
            { term: "Biometric login", def: "Fingerprint reader or face camera used to unlock the laptop." },
            { term: "Laptop webcam", def: "Camera in the display bezel; often has a physical privacy shutter." },
            { term: "Laptop microphone", def: "Built into the bezel; mute key or privacy settings disable it." },
            { term: "Privacy screen", def: "Polarized filter; only someone directly in front can read the display." },
          ],
        },
      ],
    },
    {
      id: "1.2",
      title: "Mobile device configuration",
      topics: [
        {
          id: "mobile-connections",
          title: "Connecting mobile devices",
          nameAsk: "Which connection method?",
          cards: [
            { term: "Tethering", def: "Sharing a phone's cellular data with a computer over USB or Bluetooth." },
            { term: "Mobile hotspot", def: "Phone acts as a Wi-Fi access point sharing its cellular data." },
            { term: "Bluetooth pairing", def: "One-time discovery and PIN or code confirmation linking two devices." },
            { term: "Lightning", def: "Apple's reversible 8-pin connector on older iPhones and iPads." },
            { term: "USB-C phone charging", def: "Reversible port for charging and data on Android and newer iPhones." },
          ],
        },
        {
          id: "mobile-accessories",
          title: "Mobile accessories",
          nameAsk: "Which accessory?",
          cards: [
            { term: "Stylus", def: "Pen-shaped pointer for precise touchscreen input and handwriting." },
            { term: "Headset", def: "Headphones plus microphone; wired, USB, or Bluetooth." },
            { term: "External speakers", def: "Louder audio output via Bluetooth, USB, or 3.5 mm jack." },
            { term: "External webcam", def: "Add-on video camera for calls, usually connected over USB." },
            { term: "Docking station", def: "Turns a laptop into a desktop; ports, power, sometimes expansion slots." },
            { term: "Port replicator", def: "Copies the laptop's ports onto one connection; no expansion slots." },
            { term: "Trackpad", def: "Finger-driven pointing surface; external ones connect over USB or Bluetooth." },
            { term: "Drawing pad", def: "Pressure-sensitive tablet surface used with a pen for digital art." },
          ],
        },
      ],
    },
    {
      id: "1.3",
      title: "Mobile connectivity",
      topics: [
        {
          id: "cellular",
          title: "Cellular and location",
          nameAsk: "Which technology?",
          cards: [
            { term: "3G", def: "Early mobile broadband, a few Mbps; mostly shut down now.", near: ["4G LTE"] },
            { term: "4G LTE", abbr: "LTE", full: "Long Term Evolution", def: "About 150 Mbps; the Advanced version roughly doubles it.", near: ["5G", "3G"] },
            { term: "5G", def: "Newest cellular generation; up to 10 Gbps, very low latency.", near: ["4G LTE"] },
            { term: "SIM card", abbr: "SIM", full: "Subscriber Identity Module", def: "Physical chip that ties a phone to a carrier account.", near: ["eSIM"] },
            { term: "eSIM", full: "Embedded SIM", def: "Built-in, reprogrammable subscriber chip; switch carriers without swapping cards.", near: ["SIM card"] },
            { term: "GPS", full: "Global Positioning System", def: "Satellite-based positioning; needs signals from at least four satellites.", near: ["Location services"] },
            { term: "Location services", def: "Combines GPS, Wi-Fi, and cell towers to pinpoint a device.", near: ["GPS"] },
          ],
        },
        {
          id: "mdm",
          title: "Mobile device management",
          nameAsk: "Which management concept?",
          cards: [
            { term: "MDM", full: "Mobile Device Management", def: "Central control of company phones: policies, apps, and remote wipe." },
            { term: "BYOD", full: "Bring Your Own Device", def: "Employee owns the phone; company data lives on it.", near: ["COPE"] },
            { term: "COPE", full: "Corporate Owned, Personally Enabled", def: "Company owns the device but allows personal use.", near: ["BYOD"] },
            { term: "Mobile containerization", def: "Separates work apps and data from personal apps on one device." },
            { term: "Data synchronization", def: "Keeps contacts, calendar, email, and files matching across devices." },
            { term: "Application management", def: "Push, update, or remove approved business apps on managed phones." },
            { term: "Remote wipe", def: "Erases a lost or stolen device over the network." },
          ],
        },
      ],
    },
  ],
}
