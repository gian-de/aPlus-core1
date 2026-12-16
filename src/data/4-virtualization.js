export default {
  id: "4",
  title: "Virtualization and Cloud",
  weight: 11,
  objectives: [
    {
      id: "4.1",
      title: "Virtualization",
      topics: [
        {
          id: "virtualization",
          title: "Virtualization concepts",
          nameAsk: "Which virtualization term?",
          cards: [
            { term: "Virtualization", def: "Running multiple operating systems on one physical machine." },
            { term: "Sandbox", def: "Isolated VM for testing risky software; easy to roll back.", near: ["Snapshot"] },
            { term: "Snapshot", def: "Point-in-time copy of a VM to revert to later.", near: ["Sandbox"] },
            { term: "Legacy software in a VM", def: "Run an old OS and app on modern hardware." },
            { term: "Cross-platform virtualization", def: "Run a different OS, like Windows on a Mac." },
            { term: "Hypervisor", def: "Virtual machine manager; hands out CPU, RAM, storage to VMs." },
            { term: "Type 1 hypervisor", def: "Bare metal; runs directly on the hardware; data centers.", near: ["Type 2 hypervisor"] },
            { term: "Type 2 hypervisor", def: "Hosted; runs as an app on top of an existing OS.", near: ["Type 1 hypervisor"] },
            { term: "VM resource requirements", def: "Each guest needs its own RAM, disk space, and CPU share." },
            { term: "Virtual switch", def: "Software switch linking VMs to each other and the network." },
            { term: "VDI", full: "Virtual Desktop Infrastructure", def: "Desktops run on central servers; users connect remotely.", near: ["Containerization"] },
            { term: "Containerization", def: "Apps share the host OS kernel; lighter than full VMs.", near: ["VDI"] },
          ],
        },
      ],
    },
    {
      id: "4.2",
      title: "Cloud computing",
      topics: [
        {
          id: "cloud-models",
          title: "Cloud models",
          nameAsk: "Which cloud model?",
          cards: [
            { term: "Public cloud", def: "Provider's shared infrastructure, available to anyone.", near: ["Private cloud", "Community cloud"] },
            { term: "Private cloud", def: "Cloud resources dedicated to a single organization.", near: ["Public cloud", "Hybrid cloud"] },
            { term: "Hybrid cloud", def: "A mix of public and private clouds working together.", near: ["Private cloud"] },
            { term: "Community cloud", def: "Several organizations with shared needs share one cloud.", near: ["Public cloud"] },
            { term: "IaaS", full: "Infrastructure as a Service", def: "Provider runs hardware and network; you manage OS and apps.", near: ["PaaS", "SaaS"] },
            { term: "PaaS", full: "Platform as a Service", def: "Provider runs the platform; you build and deploy your code.", near: ["IaaS", "SaaS"] },
            { term: "SaaS", full: "Software as a Service", def: "Finished application delivered over the internet, like webmail.", near: ["PaaS", "IaaS"] },
          ],
        },
        {
          id: "cloud-traits",
          title: "Cloud characteristics",
          nameAsk: "Which cloud characteristic?",
          cards: [
            { term: "Internal shared resources", def: "Cloud-style resources running in your own data center.", near: ["External shared resources"] },
            { term: "External shared resources", def: "Resources hosted by a third-party provider.", near: ["Internal shared resources"] },
            { term: "Metered utilization", def: "Pay only for what you use, like a utility bill." },
            { term: "Rapid elasticity", def: "Automatically scale resources up or down with demand.", near: ["High availability"] },
            { term: "High availability", def: "Redundant systems keep services running through failures.", near: ["Rapid elasticity"] },
            { term: "File synchronization", def: "Cloud keeps the same files current on every device." },
            { term: "Multitenancy", def: "Many customers share the same infrastructure, kept isolated." },
          ],
        },
      ],
    },
  ],
}
