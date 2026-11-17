/*
  Content for the home page cards, the plain CV and the profile links.
  The tour's own text lives in tour.html, one <section class="scene"> per stop.

  To add your profile links later, paste the full URL between the quotes,
  e.g.  github: "https://github.com/your-name",
  An empty string shows a "coming soon" note instead of a broken link.
*/
window.SITE = {
  person: {
    name: "Khandokar Tanvir Rahman",
    short: "K. T. Rahman",
    first: "Tanvir",
    title: "Transportation Engineer",
    role: "Graduate Assistant, Intelligent Transportation Systems Lab, Western Michigan University",
    tagline: "Signals, safety and the data in between.",
    location: "Kalamazoo, Michigan",
    email: "khandokartanvir.rahman@wmich.edu"
  },

  links: {
    github: "",
    scholar: "",
    researchgate: "",
    orcid: "",
    linkedin: ""
  },

  linkLabels: {
    github: "GitHub",
    scholar: "Google Scholar",
    researchgate: "ResearchGate",
    orcid: "ORCID",
    linkedin: "LinkedIn"
  },

  interests: [
    "Intelligent Transportation Systems (ITS)",
    "Transportation safety",
    "Connected and automated vehicles",
    "Traffic operations",
    "Work-zone analysis",
    "Transportation planning",
    "Traffic flow modeling and simulation"
  ],

  /* The home page has four sections. Each one is a signal stage: two concurrent
     phases, so opposing approaches move together, as at a real intersection.
     Academic Ave runs east–west, Career St north–south. */
  stages: {
    1: { key: "education", label: "Education",         short: "Education", phases: [1, 5], street: "Academic Ave", axis: "E–W", move: "left",    moveText: "protected left turns" },
    2: { key: "research",  label: "Research Projects", short: "Research",  phases: [2, 6], street: "Academic Ave", axis: "E–W", move: "through", moveText: "through and right turns" },
    3: { key: "work",      label: "Work Experience",   short: "Work",      phases: [3, 7], street: "Career St",    axis: "N–S", move: "left",    moveText: "protected left turns" },
    4: { key: "skills",    label: "Skills",            short: "Skills",    phases: [4, 8], street: "Career St",    axis: "N–S", move: "through", moveText: "through and right turns" }
  },

  /* The full record, used by the plain CV page. */
  sections: {
    education: [
      {
        title: "M.S. in Civil Engineering (Transportation)",
        where: "Western Michigan University, Kalamazoo, Michigan · GPA 3.88 / 4.00",
        when: "Aug 2025 – Present",
        text: "Graduate coursework: Transportation Planning; Travel Demand Analysis; Traffic Safety Engineering; Construction Project Delivery Systems; Civil Systems Analysis; Modeling and Analysis of Civil Engineering Application."
      },
      {
        title: "B.Sc. in Civil Engineering (Transportation)",
        where: "Bangladesh University of Engineering and Technology (BUET), Dhaka, Bangladesh · GPA 3.49 / 4.00",
        when: "May 2023",
        text: "Thesis: A Study on Waterbus Service to Analyze User Preferences and Implement Solutions."
      }
    ],

    research: [
      {
        title: "Graduate Research Assistant",
        where: "Intelligent Transportation System Lab, Western Michigan University",
        when: "Aug 2025 – Present",
        text: "Project: Evaluation of MDOT's Methodology for Estimating Work Zone User Delay Times and Costs. Sponsor: Michigan Department of Transportation.",
        bullets: [
          "Analyzed multi-source work-zone traffic data from RITIS, Bluetooth, API feeds, Microwave Vehicle Detection Systems (MVDS) and camera video: speed, volume, travel time, lane closures and work-zone layouts.",
          "Cleaned, processed, visualized and compared the sources to judge how consistent and suitable each is for work-zone delay and queue evaluation.",
          "Reviewed vehicle operating cost (VOC) methods for transparency, current validity, ease of use and fit with the available inputs. The findings supported treating VOC as reviewed but non-monetized when roadway-condition inputs are insufficient."
        ]
      },
      {
        title: "Current project: intersection safety audits, Downtown Kalamazoo Vitality Study",
        where: "Intelligent Transportation System Lab, Western Michigan University · for the City of Kalamazoo",
        when: "2026 – Present",
        bullets: [
          "Video-based safety audits of downtown intersections: automated detection and tracking of pedestrians, cyclists and vehicles, with counts, speeds, crossing behavior and surrogate safety measures such as post-encroachment time and time to collision.",
          "Prepared an audit report for City review, with a proposed multi-camera layout and candidate intersections for the next study phase."
        ]
      },
      {
        title: "Undergraduate Research",
        where: "BUET",
        when: "2022 – 2023",
        bullets: [
          "Waterbus service and passenger preferences (undergraduate thesis): designed and ran a questionnaire survey on passenger preferences, service barriers and user-centred factors in Dhaka's waterbus system, and turned the findings into operating recommendations.",
          "Unauthorized vehicle-related crash forecasting: analyzed police-recorded crash data (2009–2015) and used ARIMA time-series models to forecast crashes for 2016–2020, with collision and severity patterns for safety planning."
        ]
      }
    ],

    papers: [
      {
        authors: "Rahman, K. T., Shristi, N. T., Shahriar, S. M. F., & Rahman, M. M.",
        date: "2024, March",
        title: "A Study on Waterbus Services Using Passenger Preferences Data and the Way Forward",
        venue: "7th International Conference on Civil Engineering for Sustainable Development (ICCESD 2024)",
        href: "https://www.researchgate.net/publication/379118004",
        linkLabel: "ResearchGate"
      },
      {
        authors: "Huq, A. S., Rahman, K. T., & Shristi, N. T.",
        date: "2022, December",
        title: "Time Series Forecasting the Unauthorized Vehicle-Related Crashes in Bangladesh",
        venue: "6th International Conference on Advances in Civil Engineering (ICACE 2022), CUET, Chattogram",
        href: "https://www.researchgate.net/publication/368713906",
        linkLabel: "ResearchGate"
      }
    ],

    reports: [
      {
        authors: "Oh, J.-S., Kwigizile, V., Liu, H., Al-Nabulsi, D., Novat, N., & Rahman, K.",
        date: "2026, August",
        title: "Evaluation of MDOT's Methodology for Estimating Work Zone User Delay Times & Costs",
        venue: "Final Report SPR-1774, Michigan Department of Transportation",
        href: "https://www.michigan.gov/mdot/programs/research/research-projects/recently-completed-projects/spr-1774",
        linkLabel: "MDOT project page"
      }
    ],

    posters: [
      {
        authors: "Rahman, K. T.",
        date: "2026",
        title: "Safety and Operational Evaluation of a Signal-Controlled Turbo Roundabout Retrofit for a High-Crash Two-Lane Roundabout",
        venue: "Poster, ITE Michigan Fall Technical Session 2026",
        href: "assets/poster-turbo-roundabout.pdf",
        linkLabel: "Poster (PDF)"
      }
    ],

    teaching: [
      {
        title: "Graduate Teaching Assistant",
        where: "Western Michigan University",
        when: "Aug 2025 – Present",
        bullets: ["CCE 4300 – Traffic Design", "CCE 3300 – Transportation Engineering"]
      },
      {
        title: "Adjunct Lecturer",
        where: "Presidency University, Dhaka, Bangladesh",
        when: "Spring and Summer 2025",
        bullets: [
          "Transportation Engineering Sessional I",
          "Computer Programming Sessional",
          "Environmental Engineering Sessional I",
          "Environmental Engineering II",
          "Hydrology and Irrigation Engineering"
        ]
      }
    ],

    work: [
      {
        title: "Assistant Engineer",
        where: "Indetechs Software Limited, Dhaka, Bangladesh",
        when: "Apr 2024 – Aug 2025",
        text: "Project: Climate Change Citizens Engagement Toolbox for Dealing with Societal Resilience (CLIMAS).",
        bullets: [
          "Contributed to a Knowledge and Evidence-Based Support (KEBS) tool for climate-assembly agenda setting.",
          "Applied Python, machine learning and natural language processing (NLP) to organize and analyze decision-support information.",
          "Developed and organized ontologies that structure the knowledge and evidence in the system."
        ]
      }
    ],

    projects: [
      {
        title: "Safety and operational improvement of a high-crash two-lane roundabout",
        where: "Winner, Design Competition, ITE Great Lakes District Student Leadership Summit, Detroit, MI",
        when: "2026",
        bullets: [
          "Evaluated crash history, traffic demand, pedestrian conditions and operational alternatives; proposed a turbo (spiral) roundabout to reduce lane-changing conflicts in the circle and improve lane discipline.",
          "Developed pedestrian, signing and marking, safety and lifecycle-cost considerations, with a 20-year benefit–cost analysis (B/C = 1.12)."
        ]
      },
      {
        title: "Channel restoration of the Buriganga River and integrated development of roadway and waterway at Kamrangirchar",
        where: "Undergraduate capstone project, BUET",
        when: "2023",
        bullets: [
          "Developed an integrated concept: channel restoration and dredging, roadway improvements, bridge and jetty facilities, pedestrian walkways and riverbank protection.",
          "Evaluated how the improvements would raise connectivity, navigation, roadway capacity and multimodal access."
        ]
      }
    ],

    skills: [
      { title: "Transportation modeling and simulation", tags: ["PTV Vissim", "PTV Visum", "PTV Vistro", "HCS", "HSS"] },
      { title: "Programming and data analysis", tags: ["Python", "C++", "MATLAB", "StataSE", "Microsoft Excel"] },
      { title: "Transportation data", tags: ["RITIS", "Bluetooth traffic data", "API-based traffic data", "MVDS data", "Video-based traffic data"] },
      { title: "GIS and engineering software", tags: ["ArcGIS Pro", "AutoCAD", "ETABS", "SAP", "Protégé"] }
    ],

    leadership: [
      { title: "Vice Secretary, ITE Student Chapter", where: "Western Michigan University", when: "Sep 2025 – Present" },
      { title: "Deputy Secretary, Internal Affairs, ASCE Student Chapter", where: "BUET", when: "2022 – 2023" },
      { title: "Participant, ITE Safe System Approach Student Competition", where: "", when: "2025" },
      { title: "Attendee, Joint ITE International and Great Lakes District Annual Meeting and Exhibition", where: "", when: "2026" },
      { title: "CITI Program: Graduate College Responsible Conduct of Research", where: "", when: "2025" }
    ],

    awards: [
      { title: "Winner, Design Competition", where: "ITE Great Lakes District Student Leadership Summit, Detroit, MI", when: "2026" },
      { title: "Finalist, Traffic Bowl", where: "ITE Great Lakes District Student Leadership Summit", when: "2026" },
      { title: "First Runner-Up, Mechanics Maestro", where: "Eccentric Civil Engineering Festival, BUET", when: "2018" },
      { title: "Board Scholarship", where: "Higher Secondary School Certificate", when: "2017" }
    ]
  }
};

/* Short versions for the intersection card, which must fit one fixed-size box
   without scrolling. `icon` names an icon in common.js; `href` opens that stop of the tour. */
window.SITE.cards = {
  welcome: {
    title: "Khandokar Tanvir Rahman",
    lead: "Transportation engineer and graduate assistant at Western Michigan University. I work on traffic operations, safety and the data behind them.",
    items: [
      { icon: "signal", title: "Four sections, four signal stages", text: "Pick Education, Research Projects, Work Experience or Skills below. Opposing approaches get the green together, like a real signal." },
      { icon: "cone", title: "Work-zone research for Michigan DOT", meta: "Co-author, final report SPR-1774 · 2026", href: "tour.html#s9" },
      { icon: "trophy", title: "Winner, ITE Great Lakes District design competition", meta: "Signal-controlled turbo roundabout · 2026", href: "tour.html#s11" }
    ],
    cta: { label: "Take the guided tour", href: "tour.html" }
  },
  education: {
    title: "Education",
    lead: "Civil engineering with a transportation major, in Dhaka and in Michigan.",
    items: [
      { icon: "cap", title: "M.S. in Civil Engineering (Transportation)", meta: "Western Michigan University, Kalamazoo · Aug 2025 – Present · GPA 3.88 / 4.00",
        text: "Coursework: Transportation Planning, Travel Demand Analysis, Traffic Safety Engineering, Civil Systems Analysis, Construction Project Delivery Systems.", href: "tour.html#s8" },
      { icon: "cap", title: "B.Sc. in Civil Engineering (Transportation)", meta: "BUET, Dhaka, Bangladesh · May 2023 · GPA 3.49 / 4.00",
        text: "Thesis: a study of Dhaka's waterbus service, its passengers and how to bring it back.", href: "tour.html#s2" },
      { icon: "medal", title: "Board Scholarship", meta: "Higher Secondary Certificate · 2017", href: "tour.html#s1" }
    ],
    cta: { label: "Take the guided tour", href: "tour.html" }
  },
  research: {
    title: "Research Projects",
    items: [
      { icon: "cone", title: "Work-zone delay and road user cost", meta: "ITS Lab, WMU · for Michigan DOT · 2025 – 2026",
        text: "Field data from Michigan work zones and the road user cost method for MiPACE, MDOT's new analysis tool. Co-author of the final report.", href: "tour.html#s9" },
      { icon: "crosswalk", title: "Downtown Kalamazoo intersection safety", meta: "ITS Lab, WMU · for the City of Kalamazoo · 2026 – Present",
        text: "Video analysis of how people and vehicles cross, to find risks before crashes happen.", href: "tour.html#s12" },
      { icon: "roundabout", title: "Signal-controlled turbo roundabout", meta: "Winner, ITE Great Lakes District design competition · 2026", href: "tour.html#s11" },
      { icon: "boat", title: "Dhaka's waterbus and its passengers", meta: "Undergraduate thesis · ICCESD 2024 paper", href: "tour.html#s5" },
      { icon: "chart", title: "Forecasting unauthorized-vehicle crashes", meta: "ICACE 2022 paper", href: "tour.html#s3" },
      { icon: "bridge", title: "Buriganga River channel restoration", meta: "BUET capstone · 2023", href: "tour.html#s4" }
    ]
  },
  work: {
    title: "Work Experience",
    items: [
      { icon: "sensor", title: "Graduate Research Assistant", meta: "ITS Lab, Western Michigan University · Aug 2025 – Present",
        text: "Work-zone research for Michigan DOT, then intersection safety audits in downtown Kalamazoo.", href: "tour.html#s9" },
      { icon: "board", title: "Graduate Teaching Assistant", meta: "Western Michigan University · Aug 2025 – Present",
        text: "CCE 4300 Traffic Design · CCE 3300 Transportation Engineering.", href: "tour.html#s8" },
      { icon: "podium", title: "Adjunct Lecturer", meta: "Presidency University, Dhaka · Spring and Summer 2025",
        text: "Five courses: three labs and two lecture courses.", href: "tour.html#s7" },
      { icon: "code", title: "Assistant Engineer", meta: "Indetechs Software Limited, Dhaka · Apr 2024 – Aug 2025",
        text: "Python, NLP and ontologies for a climate-assembly decision-support tool.", href: "tour.html#s6" },
      { icon: "people", title: "Vice Secretary, ITE Student Chapter", meta: "Western Michigan University · Sep 2025 – Present", href: "tour.html#s10" }
    ]
  },
  skills: {
    title: "Skills",
    items: [
      { icon: "car", title: "Modeling and simulation", tags: ["PTV Vissim", "PTV Visum", "PTV Vistro", "HCS", "HSS"] },
      { icon: "code", title: "Programming and data analysis", tags: ["Python", "C++", "MATLAB", "StataSE", "Microsoft Excel"] },
      { icon: "data", title: "Transportation data", tags: ["RITIS", "Bluetooth", "API feeds", "MVDS", "Video"] },
      { icon: "map", title: "GIS and engineering software", tags: ["ArcGIS Pro", "AutoCAD", "ETABS", "SAP", "Protégé"] },
      { icon: "compass", title: "Research interests", tags: ["ITS", "Transportation safety", "Connected and automated vehicles", "Traffic operations", "Work zones", "Planning", "Simulation"] }
    ]
  }
};
