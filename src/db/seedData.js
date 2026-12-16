const bcrypt = require('bcryptjs');

function createSeedData() {
  const adminEmail = process.env.ADMIN_EMAIL || 'ocholla@kisiisportsacademy.ke';
  const adminPassword = process.env.ADMIN_PASSWORD || 'KisiiAcademy2026!';
  const athletePassword = process.env.DEMO_ATHLETE_PASSWORD || 'Athlete2026!';

  return {
    academy: {
      name: 'Kisii University & Regional Sports Academy',
      shortName: 'KUSA Sports Academy',
      tagline: 'Forging Champions Across Kisii University & the Gusii Highlands',
      location: 'Kisii University Main Campus & Gusii Stadium, Kisii County, Kenya',
      established: '2026',
      founder: {
        name: 'Ocholla James',
        title: 'Founder & Academy Director',
        quote:
          'Talent across Kisii University and the nine sub-counties of Kisii deserves structured coaching, modern sports science, and a clear pathway from campus pitches to national and international arenas.',
        bio:
          'Ocholla James founded the Kisii University & Regional Sports Academy to unite university student-athletes and promising youth across Kisii County and the greater Gusii highlands under one disciplined, data-driven development pathway.',
        email: adminEmail,
        phone: '+254 700 412 890'
      },
      regionCoverage: [
        'Kisii University Main Campus',
        'Kitutu Chache North & South',
        'Nyaribari Chache & Masaba',
        'Bobasi & Bomachoge',
        'South Mugirango',
        'Bonchari & Nyamira Corridor'
      ]
    },
    users: [
      {
        id: 'usr-founder-ocholla',
        name: 'Ocholla James',
        email: adminEmail,
        passwordHash: bcrypt.hashSync(adminPassword, 10),
        role: 'admin',
        sport: 'All Programs',
        createdAt: '2026-01-10T08:00:00.000Z'
      },
      {
        id: 'usr-athlete-demo',
        name: 'Brian Mokaya',
        email: 'brian.mokaya@kisiiuniversity.ac.ke',
        passwordHash: bcrypt.hashSync(athletePassword, 10),
        role: 'athlete',
        sport: 'Football',
        registrationCode: 'KSA-2026-1001',
        createdAt: '2026-02-04T10:30:00.000Z'
      }
    ],
    programs: [
      {
        id: 'prog-football',
        slug: 'football',
        name: 'Football (Soccer)',
        category: 'Team Sport',
        ageGroups: 'U-17, U-20 & University Senior Squads',
        headCoach: 'Coach Dennis Nyabuto',
        venue: 'Kisii University Main Pitch & Gusii Stadium',
        schedule: 'Mon, Wed, Fri • 4:00 PM – 6:30 PM | Sat Matchday',
        feePerTerm: 'KES 2,500 / Semester (Scholarship slots available)',
        capacity: 60,
        enrolled: 46,
        highlights: [
          'KUSA & FKF Regional Division pathway',
          'Tactical video review & GPS workload tracking',
          'Dedicated Men’s & Women’s first teams'
        ],
        description:
          'High-tempo possession and transition football combining Kisii University scholar-athletes with elite regional prospects across Kisii County.'
      },
      {
        id: 'prog-athletics',
        slug: 'athletics',
        name: 'Athletics (Track & Field)',
        category: 'Track & Endurance',
        ageGroups: 'U-18, U-20 & Senior University Track',
        headCoach: 'Coach Eunice Moraa',
        venue: 'Gusii Stadium Tartan Track & Nyanchwa Hill Loops',
        schedule: 'Tue, Thu, Sat • 6:00 AM – 8:30 AM & 4:30 PM',
        feePerTerm: 'KES 1,800 / Semester (Full merit waivers for medalists)',
        capacity: 80,
        enrolled: 64,
        highlights: [
          '1,700m Kisii highland altitude endurance conditioning',
          '800m, 1500m, 5000m, 10,000m, 100m/200m & 4x400m relays',
          'Athletics Kenya (AK) Nyanza South trials preparation'
        ],
        description:
          'Leveraging Kisii’s natural highland elevation to produce disciplined middle-distance, long-distance, and sprint competitors.'
      },
      {
        id: 'prog-basketball',
        slug: 'basketball',
        name: 'Basketball (5x5 & 3x3)',
        category: 'Court Sport',
        ageGroups: 'U-19 & University Varsity',
        headCoach: 'Coach Victor Omondi',
        venue: 'Kisii University Floodlit Courts',
        schedule: 'Tue, Thu, Fri • 5:00 PM – 7:30 PM',
        feePerTerm: 'KES 2,200 / Semester',
        capacity: 40,
        enrolled: 31,
        highlights: [
          'KBF Nyanza Conference & KUSA Nationals preparation',
          'FIBA 3x3 rapid tournament circuit',
          'Shooting mechanics, vertical power & defensive rotations'
        ],
        description:
          'Fast-paced varsity and regional basketball developing two-way guards, versatile wings, and disciplined rim protectors.'
      },
      {
        id: 'prog-volleyball',
        slug: 'volleyball',
        name: 'Volleyball',
        category: 'Court Sport',
        ageGroups: 'U-18, U-21 & Senior Squads',
        headCoach: 'Coach Mercy Kemunto',
        venue: 'Kisii University Sports Complex Courts',
        schedule: 'Mon, Wed, Sat • 3:30 PM – 6:00 PM',
        feePerTerm: 'KES 2,000 / Semester',
        capacity: 45,
        enrolled: 36,
        highlights: [
          'KVF Regional League & Inter-University Championships',
          'Jump-serve precision, reception systems & block timing',
          'Strong Kisii & Nyamira girls’ and boys’ feeder network'
        ],
        description:
          'Precision court volleyball built on explosive net play, disciplined serve-receive, and cohesive team chemistry.'
      },
      {
        id: 'prog-rugby',
        slug: 'rugby',
        name: 'Rugby (7s & 15s)',
        category: 'Contact & Sevens',
        ageGroups: 'U-20 & University Senior XV / VII',
        headCoach: 'Coach Samuel Onsongo',
        venue: 'Kisii University Lower Pitch & Gusii Annex',
        schedule: 'Tue, Thu • 4:00 PM – 6:30 PM | Sat Conditioning',
        feePerTerm: 'KES 2,500 / Semester',
        capacity: 50,
        enrolled: 38,
        highlights: [
          'KRU Nationwide & National Sevens Circuit pathway',
          'Safe tackle technique, scrum mechanics & ruck speed',
          'Strength & conditioning block at Campus Gym'
        ],
        description:
          'Relentless Gusii rugby culture combining physical conditioning, sevens speed, and structured set-piece execution.'
      }
    ],
    coaches: [
      {
        id: 'coach-ocholla',
        name: 'Ocholla James',
        role: 'Founder & Academy Director',
        specialty: 'Academy Strategy, Athlete Pathways & Sports Leadership',
        experience: '10+ Years Regional Sports Administration & Talent Development',
        bio: 'Architect of the Kisii University & Regional Sports Academy vision connecting campus academics with elite athletic excellence.'
      },
      {
        id: 'coach-dennis',
        name: 'Dennis Nyabuto',
        role: 'Head of Football',
        specialty: 'CAF-Licensed Tactical Coaching & Youth Transition',
        experience: '8 Years FKF Regional & University League Coaching',
        bio: 'Leads both the Kisii University varsity squad and the Gusii U-20 talent selection unit.'
      },
      {
        id: 'coach-eunice',
        name: 'Eunice Moraa',
        role: 'Head of Athletics',
        specialty: 'Highland Endurance & Middle-Distance Periodization',
        experience: '12 Years Athletics Kenya Nyanza South Coaching',
        bio: 'Former national 1500m finalist specializing in highland aerobic base and championship peaking.'
      },
      {
        id: 'coach-victor',
        name: 'Victor Omondi',
        role: 'Basketball & Conditioning Lead',
        specialty: '5x5 Motion Offense, 3x3 Transitions & Plyometrics',
        experience: '7 Years KBF & University Varsity Coaching',
        bio: 'Builds high-IQ perimeter and post players across Kisii University and regional high school graduates.'
      },
      {
        id: 'coach-mercy',
        name: 'Mercy Kemunto',
        role: 'Head of Volleyball',
        specialty: 'Serve-Receive Systems & Defensive Coverage',
        experience: '9 Years KVF Regional & KUSA Competitions',
        bio: 'Champions women’s and men’s court excellence across Kisii and Nyamira counties.'
      },
      {
        id: 'coach-samuel',
        name: 'Samuel Onsongo',
        role: 'Head of Rugby',
        specialty: 'Sevens Attack Shape & Contact Safety',
        experience: '8 Years KRU Regional & Nationwide Rugby',
        bio: 'Drives high-tempo sevens rugby and physical resilience for Kisii University and regional players.'
      }
    ],
    fixtures: [
      {
        id: 'fix-1',
        title: 'Kisii County Open Trials & Combine',
        sport: 'All Sports',
        opponent: 'Open Regional Selection (9 Sub-Counties)',
        date: '2026-12-28',
        time: '08:30 EAT',
        venue: 'Kisii University Main Pitch & Gusii Stadium',
        status: 'Tryouts',
        result: 'Registration Open'
      },
      {
        id: 'fix-2',
        title: 'KUSA Western Conference Football Derby',
        sport: 'Football (Soccer)',
        opponent: 'Maseno University FC',
        date: '2027-01-09',
        time: '15:00 EAT',
        venue: 'Kisii University Main Pitch',
        status: 'Upcoming',
        result: 'Kickoff Pending'
      },
      {
        id: 'fix-3',
        title: 'Gusii Highlands Track Classic',
        sport: 'Athletics (Track & Field)',
        opponent: 'Nyanza South Regional Clubs',
        date: '2027-01-16',
        time: '07:30 EAT',
        venue: 'Gusii Stadium Tartan Track',
        status: 'Upcoming',
        result: 'Heats Scheduled'
      },
      {
        id: 'fix-4',
        title: 'Nyanza Varsity Basketball Tip-Off',
        sport: 'Basketball (5x5 & 3x3)',
        opponent: 'Jaramogi Oginga Odinga Univ.',
        date: '2027-01-23',
        time: '16:00 EAT',
        venue: 'Kisii University Floodlit Courts',
        status: 'Upcoming',
        result: 'Tip-Off Pending'
      },
      {
        id: 'fix-5',
        title: 'Gusii Sevens Invitational',
        sport: 'Rugby (7s & 15s)',
        opponent: 'Kisii RFC & Homabay Sharks',
        date: '2026-12-06',
        time: '14:00 EAT',
        venue: 'Kisii University Lower Pitch',
        status: 'Completed',
        result: 'KUSA 24 – 12 Kisii RFC'
      },
      {
        id: 'fix-6',
        title: 'KUSA Volleyball Regional Cup',
        sport: 'Volleyball',
        opponent: 'Rongo University Spikers',
        date: '2026-11-29',
        time: '11:00 EAT',
        venue: 'Kisii University Sports Complex',
        status: 'Completed',
        result: 'KUSA 3 – 1 Rongo Univ.'
      }
    ],
    registrations: [
      {
        id: 'reg-1001',
        trackingCode: 'KSA-2026-1001',
        fullName: 'Brian Mokaya',
        email: 'brian.mokaya@kisiiuniversity.ac.ke',
        phone: '+254 712 345 678',
        affiliation: 'Kisii University Student',
        subCounty: 'Kitutu Chache South',
        sport: 'Football (Soccer)',
        positionOrEvent: 'Central Midfielder',
        experienceLevel: 'Varsity / Club',
        age: 21,
        notes: 'Played in Kisii County Super League last season.',
        status: 'Invited to Trials',
        createdAt: '2026-12-10T09:15:00.000Z'
      },
      {
        id: 'reg-1002',
        trackingCode: 'KSA-2026-1002',
        fullName: 'Faith Kwamboka',
        email: 'faith.kwamboka@gmail.com',
        phone: '+254 723 891 204',
        affiliation: 'Kisii Region Youth',
        subCounty: 'Nyaribari Chache',
        sport: 'Athletics (Track & Field)',
        positionOrEvent: '1500m & 5000m',
        experienceLevel: 'Regional Medalist',
        age: 19,
        notes: '2025 Secondary Schools Nyanza finalist.',
        status: 'Accepted',
        createdAt: '2026-12-12T14:20:00.000Z'
      }
    ],
    news: [
      {
        id: 'news-1',
        title: 'Founder Ocholla James Launches 2026/2027 Kisii Talent Scholarship Drive',
        category: 'Academy Announcement',
        date: '2026-12-14',
        summary:
          'Twenty-five full training scholarships have been allocated for high-potential student-athletes across Kisii University and all nine Kisii County sub-counties.'
      },
      {
        id: 'news-2',
        title: 'Partnership Announced for Gusii Stadium Highland Track Sessions',
        category: 'Facilities',
        date: '2026-12-09',
        summary:
          'Academy track and football squads now hold structured morning conditioning and speed-endurance diagnostics at Gusii Stadium.'
      },
      {
        id: 'news-3',
        title: 'KUSA Rugby & Volleyball Squads Sweep December Pre-Season Friendlies',
        category: 'Match Report',
        date: '2026-12-07',
        summary:
          'Both court and sevens units posted decisive home wins at the Kisii University Sports Complex ahead of the January conference fixtures.'
      }
    ],
    inquiries: []
  };
}

module.exports = { createSeedData };
