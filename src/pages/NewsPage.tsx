import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  ArrowRight,
  Loader2,
  Newspaper,
  Megaphone,
  PenTool,
  Rss,
} from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { SEO } from '@/components/common/SEO'
import { ShareButtons } from '@/components/common/ShareButtons'
import { ArticleDrawer } from '@/components/ui/ArticleDrawer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { newsletterFormSchema, type NewsletterFormData } from '@/lib/form-schemas'
import { cn } from '@/lib/utils'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
}

type ArticleCategory = 'all' | 'news' | 'press' | 'blog'

interface ExternalLinkItem {
  label: string
  url: string
}

interface GalleryImage {
  src: string
  alt: string
  caption?: string
}

interface NewsArticle {
  id: string
  title: string
  description: string
  date: string
  readTime: string
  category: ArticleCategory
  categoryLabel: string
  featured?: boolean
  content?: string[]
  image?: string
  gallery?: GalleryImage[]
  externalLinks?: ExternalLinkItem[]
}

const newsArticles: NewsArticle[] = [
  {
    id: 'mtc-innovation-accelerator-2026',
    title: 'Hyve Dynamics Selected for the Inaugural MTC Innovation Accelerator, Powered by Plug and Play',
    description:
      'Hyve Dynamics is one of seven deep-tech start-ups \u2014 just 6% of applicants \u2014 chosen for the first MTC Innovation Accelerator, a fully funded programme from the Manufacturing Technology Centre and Plug and Play that pairs technical validation with direct access to industry customers.',
    date: '2026-10-23',
    readTime: '4 min read',
    category: 'news',
    categoryLabel: 'Company News',
    featured: true,
    image: `${import.meta.env.BASE_URL}MTC-October2026.jpg`,
    gallery: [
      {
        src: `${import.meta.env.BASE_URL}MTC-October2026-cohort.jpg`,
        alt: 'The MTC Innovation Accelerator cohort and programme team at the kick-off event',
        caption: 'The inaugural MTC Innovation Accelerator cohort at the programme kick-off event.',
      },
      {
        src: `${import.meta.env.BASE_URL}MTC-October2026-partners.jpg`,
        alt: 'Manufacturing Technology Centre and Plug and Play logos',
        caption: 'The MTC Innovation Accelerator is delivered by the Manufacturing Technology Centre in partnership with Plug and Play.',
      },
    ],
    content: [
      'We are pleased to announce that Hyve Dynamics has been selected to join the inaugural MTC Innovation Accelerator, powered by Plug and Play. With just 6% of applicants selected following a competitive pitch process, this represents a significant milestone for Hyve and an important endorsement of both our technology and our commercial ambition.',
      'The Manufacturing Technology Centre (MTC) is one of the UK\u2019s leading research and technology organisations, specialising in validating, de-risking and industrialising breakthrough technologies. Plug and Play is the world\u2019s largest innovation platform, connecting start-ups with corporations, investors and universities across more than 50 locations worldwide. Together they have created a fully funded programme designed to fix a long-standing problem: the UK has no shortage of world-class innovation, but too often promising technologies fail to make the leap from prototype to industrial adoption.',
      'The Accelerator brings together seven deep-tech and hardware start-ups working on Physical AI \u2014 systems that operate in and interact with the physical world \u2014 with a particular focus on inspection and sensing, flexible manipulation and assembly, trusted autonomy and system orchestration. Each company receives access to over \u00a375,000 of MTC engineering expertise, MTC\u2019s world-class facilities including the Robot Experience Centre, National Centre for Additive Manufacturing and metrology laboratories, and direct engagement with industry partners and venture clients through Plug and Play\u2019s global ecosystem.',
      'Our Chief Operating Officer, Parker Webb-Mitchell, presented Hyve\u2019s Physical Intelligence Platform at the selection pitch and the programme kick-off: full-surface sensing that turns any surface into live pressure, structural and thermal data. At Hyve, we are developing a new generation of intelligent sensing technology capable of transforming how industries measure, understand and interact with the physical world. From aerospace and motorsport to advanced manufacturing and infrastructure, our ambition is to make previously inaccessible data available in real time, enabling better decisions, greater efficiency and entirely new capabilities.',
      'Our focus now is on translating that technological potential into industrial-scale commercial reality. Through the programme we will deploy our sensing skin on real test articles at MTC, benchmark it against reference instrumentation, and explore new applications such as tactile sensing for robotic grippers and end-effectors. We look forward to leveraging MTC\u2019s manufacturing expertise and Plug and Play\u2019s global innovation ecosystem to accelerate production readiness, strengthen our route to market and build meaningful partnerships with industry leaders.',
      'Our thanks go to the teams at MTC and Plug and Play for recognising the potential of what we are building, and for the opportunity to work alongside some of the leading minds and organisations in advanced manufacturing and industrial innovation. The programme begins in November 2026 and runs into 2027, concluding with a Demo Day for investors, corporates and the wider ecosystem.',
      'We are entering an important phase for Hyve, with significant developments underway across both our technology and our commercial partnerships. For organisations looking to gain a competitive advantage through next-generation sensing, and for investors interested in the future of intelligent materials, now is an excellent time to start a conversation. Get in touch at info@hyvedynamics.com.',
    ],
    externalLinks: [
      {
        label: 'MTC Innovation Accelerator',
        url: 'https://mtc-innovation-accelerator.com/',
      },
      {
        label: 'Manufacturing Technology Centre (MTC)',
        url: 'https://www.the-mtc.org/',
      },
      {
        label: 'Plug and Play Tech Center',
        url: 'https://www.plugandplaytechcenter.com/',
      },
    ],
  },
  {
    id: 'space-park-leicester-2026',
    title: 'Hyve Dynamics Establishes Lab and Operations Centre at Space Park Leicester',
    description:
      'On 1 October 2026, Hyve Dynamics joined Space Park Leicester \u2014 the University of Leicester\u2019s space research and innovation campus \u2014 as the home of our laboratory and main operations centre, alongside Rolls-Royce, Airbus, the UK Space Agency and the National Centre for Earth Observation.',
    date: '2026-10-01',
    readTime: '4 min read',
    category: 'news',
    categoryLabel: 'Company News',
    image: `${import.meta.env.BASE_URL}SpacePark-October2026.jpg`,
    gallery: [
      {
        src: `${import.meta.env.BASE_URL}SpacePark-October2026-campus.jpg`,
        alt: 'Space Park Leicester campus buildings at dusk',
        caption:
          'Space Park Leicester, the University of Leicester\u2019s space research and innovation campus. Image courtesy of Space Park Leicester.',
      },
    ],
    content: [
      'Hyve Dynamics has established its laboratory and main operations centre at Space Park Leicester, moving in on 1 October 2026. The move places Hyve at the heart of one of the UK\u2019s most concentrated clusters of space, aerospace and advanced engineering capability \u2014 and marks a new phase in the company\u2019s growth from technology development to industrial-scale validation and deployment.',
      'Space Park Leicester is a research, innovation and teaching campus developed by the University of Leicester, officially opened by British astronaut Tim Peake in March 2022. Located beside the National Space Centre, it brings together industry and academia on a single site and is home to organisations including Rolls-Royce, Airbus, Northrop Grumman, the UK Space Agency, the Satellite Applications Catapult and the National Centre for Earth Observation. The campus offers advanced laboratories, cleanrooms, a concurrent design facility, precision manufacturing and environmental testing services \u2014 infrastructure that would be out of reach for most companies at Hyve\u2019s stage to build alone.',
      '\u201cHyve is entering an important stage of its growth, moving from proving the technology to validating it at industrial scale and putting it into the hands of customers,\u201d said Parker Webb-Mitchell, Chief Operating Officer at Hyve Dynamics. \u201cSpace Park Leicester gives us the right environment to make that transition, surrounded by world-class engineering, research and ambitious deep-tech companies.\u201d',
      'The decision came down to the combination of infrastructure and ecosystem. \u201cAccess to advanced laboratories, engineering facilities and University of Leicester expertise is incredibly valuable,\u201d Parker explained, \u201cbut equally important is being surrounded by organisations solving genuinely difficult problems across aerodynamics, aerospace, space, defence and advanced engineering. That is exactly where we believe Hyve belongs.\u201d',
      'For Hyve, the move is about acceleration: shortening the distance between breakthrough technology and commercial deployment by speeding up validation, strengthening industrial partnerships and creating an environment where the engineering team can move faster. Establishing a base at Space Park Leicester is another step in building Hyve into a serious UK deep-tech company with global ambitions.',
      'Hyve also brings something new to the Space Park community: a layer of physical intelligence. Our flexible sensing technology captures distributed pressure, suction, temperature and strain data across complex surfaces, creating datasets that have historically been difficult or impractical to obtain. We are excited to explore what becomes possible when that capability is combined with the aerospace, space, manufacturing and research expertise already on campus.',
      'Hyve Dynamics is now based in Unit 1.03 at Space Park Leicester. Partners, customers and collaborators who would like to visit the lab and see the technology in person are welcome to get in touch at info@hyvedynamics.com.',
    ],
    externalLinks: [
      {
        label: 'Space Park Leicester',
        url: 'https://www.space-park.co.uk/',
      },
      {
        label: 'Space Park Leicester \u2014 Workspace & Labs',
        url: 'https://www.space-park.co.uk/workspace-laboratories/',
      },
      {
        label: 'Space Park Leicester \u2014 Missions & R&D',
        url: 'https://www.space-park.co.uk/research-development/',
      },
      {
        label: 'University of Leicester \u2014 Space Park Leicester marks first year',
        url: 'https://le.ac.uk/news/2023/march/space-park-anniversary',
      },
    ],
  },
  {
    id: 'engineering-design-show-2026',
    title: 'Hyve Dynamics at the Engineering Design Show 2026',
    description:
      'Hyve Dynamics exhibited at the Engineering Design Show in Coventry on 7\u20138 October 2026, where Co-Founder and Chief Scientist Dr Juan Sebastian Conde took to the New Electronics Theatre to present \u201cA Nervous System for Machines\u201d to the UK design engineering community.',
    date: '2026-10-08',
    readTime: '4 min read',
    category: 'news',
    categoryLabel: 'Company News',
    image: `${import.meta.env.BASE_URL}EDS-October2026.jpg`,
    gallery: [
      {
        src: `${import.meta.env.BASE_URL}EDS-October2026-speaker.jpg`,
        alt: 'Engineering Design Show 2026 speaker card for Dr Juan Sebastian Conde, Co-Founder and Chief Scientist at Hyve Dynamics',
        caption:
          'Dr Juan Sebastian Conde presented in the New Electronics Theatre on Wednesday 7 October.',
      },
    ],
    content: [
      'Hyve Dynamics exhibited at the Engineering Design Show (EDS) 2026, held on 7\u20138 October at the Coventry Building Society Arena. Billed as the home of UK design engineering, EDS brings together more than 4,500 design engineers and over 200 exhibitors across mechanical, electronic and embedded design \u2014 and this year the show returned with a completely revamped conference programme developed alongside the editorial teams behind The Engineer, New Electronics and Eureka!.',
      'From stand G5, the Hyve team demonstrated our flexible sensing skin live across both days: a single conformable layer that bonds directly to a surface and maps pressure, temperature and strain across the whole area in real time. Visitors from aerospace, motorsport, automotive, energy and advanced manufacturing stopped by to see how high-density sensor arrays, electronics and software turn raw surface readings into actionable engineering data.',
      'On the Wednesday, our Co-Founder and Chief Scientist Dr Juan Sebastian Conde took the stage in the New Electronics Theatre with his talk \u201cA Nervous System for Machines: Embedding Adaptronic Sensing Skins into Structures That Feel\u201d. Science fiction has long imagined aircraft that sense the air flowing over their wings and structures that report damage before it becomes failure \u2014 yet engineering reality still relies on a handful of discrete sensors wired into structures that are otherwise blind.',
      'Juan\u2019s session went under the skin. He showed how one conformable skin can replace hundreds of drilled pressure taps and discrete sensors, how it can be installed in hours rather than weeks without modifying the structure, and how the supporting electronics turn that surface into a live data stream. He then walked through applications across aerospace, motorsport, wind energy, robotics and composite structures \u2014 from faster wind-tunnel and flight testing to real-time structural health monitoring, damage detection and digital twins fed by live data \u2014 before closing with a look ahead to machines that don\u2019t just sense their environment but respond and adapt to it.',
      'EDS 2026 also introduced a series of new features, including five themed Tech Tours covering PCB design, power and connectivity, medical device design, test and measurement, and design for manufacture, as well as a new Meet the Buyer area. With speakers from Airbus, Rolls-Royce, Siemens, Lotus, Lola Cars and Formula 1 in the conference programme, the show offered a strong cross-section of the engineers and decision-makers shaping the next generation of UK products.',
      'The two days were a complete blast for the team. The quality of conversations at the stand, the engagement in the theatre and the breadth of sectors represented confirmed what we keep hearing: engineers want a complete picture of what their surfaces experience, not a handful of points. Thank you to everyone who visited, asked questions and shared their challenges with us \u2014 and to the Mark Allen Group team for hosting an excellent show.',
      'The Engineering Design Show returns on 15\u201316 September 2027 at the NEC Birmingham. We look forward to seeing you there.',
    ],
    externalLinks: [
      {
        label: '\u201cA Nervous System for Machines\u201d \u2014 EDS 2026 session page',
        url: 'https://www.engineeringdesignshow.co.uk/conference-programme-2026/nervous-system-machines-embedding-adaptronic-sensing-skins-structures-feel',
      },
      {
        label: 'Dr Juan Sebastian Conde \u2014 EDS 2026 speaker profile',
        url: 'https://www.engineeringdesignshow.co.uk/speakers/juan-sebastian-conde',
      },
      {
        label: 'EDS 2026 Conference Programme',
        url: 'https://www.engineeringdesignshow.co.uk/2026-conference-programme',
      },
      {
        label: 'The Engineering Design Show',
        url: 'https://www.engineeringdesignshow.co.uk/',
      },
    ],
  },
  {
    id: 'sustainable-skies-2026',
    title: 'Hyve Dynamics Returns to Sustainable Skies World Summit',
    description:
      'For the second consecutive year, Hyve Dynamics exhibited at the Sustainable Skies World Summit in Farnborough — selected by ATI for their Innovator Showcase alongside five other companies driving sustainable aviation forward.',
    date: '2026-03-17',
    readTime: '3 min read',
    category: 'news',
    categoryLabel: 'Company News',
    content: [
      'Hyve Dynamics returned to the Sustainable Skies World Summit (SSWS) on 17\u201318 March 2026, held at the Farnborough International Exhibition & Conference Centre. For the second consecutive year, Hyve was selected by the Aerospace Technology Institute (ATI) to showcase our technology to the global aviation sustainability community.',
      'In 2026, Hyve was one of six companies chosen for the ATI\u2019s Innovator Showcase, alongside Jigsaw Structures, LAYRR, SHD Composite Materials, Conflux Technology, and Darvick. As described by ATI, Hyve is \u201cenabling a step-change in aerospace sustainability through real-time, high-resolution aerodynamic and structural data captured directly from the aircraft surface \u2014 even in extreme conditions such as wing icing or inside aero-engines.\u201d',
      'This builds on our first appearance in 2025, when Hyve was one of seven companies to exhibit in the ATI Start-Up Zone \u2014 a curated showcase run in collaboration with the ATI Hub. That year, we exhibited alongside 3T Additive Manufacturing, Alloyed, CirculAIRity, Sora Aviation, ToffeeX, and Ultima Forma.',
      'The Sustainable Skies World Summit brings together leaders from across the aerospace sector to address the industry\u2019s most pressing sustainability challenges \u2014 from non-CO\u2082 emissions and sustainable aviation fuels to next-generation aircraft design and operational efficiency. Partners and supporters include major industry names such as Embraer, IAG, Joby, Vertical Aerospace, NATS, and the Royal Aeronautical Society.',
      'Hyve\u2019s conformable sensing technology directly supports these goals. By providing dense, real-time aerodynamic and structural data during testing and operation, our sensing arrays help engineers optimise designs for fuel efficiency, validate sustainable materials, and reduce development cycles \u2014 all critical steps on the path to cleaner aviation.',
      'Being invited back for a second year \u2014 and elevated from the Start-Up Zone to the Innovator Showcase \u2014 reinforces the growing relevance of surface intelligence in the sustainability conversation.',
    ],
    externalLinks: [
      {
        label: 'ATI Innovator Showcase \u2014 SSWS 2026 (LinkedIn)',
        url: 'https://www.linkedin.com/posts/aerospace-technology-institute_sustainableskiesworldsummit-ssws26-aerospace-activity-7438150836029071360-fN6D/',
      },
      {
        label: 'Hyve Dynamics \u2014 SSWS 2026 Sponsors & Partners',
        url: 'https://sustainableskies.co.uk/sponsors-partners/',
      },
      {
        label: 'ATI Highlights from Sustainable Skies 2025',
        url: 'https://www.ati.org.uk/news-events/news/four-highlights-from-sustainable-skies-world-summit-2025-2/',
      },
      {
        label: 'Sustainable Skies World Summit',
        url: 'https://sustainableskies.world/',
      },
    ],
  },
  {
    id: 'nwtf-conference-2025',
    title: 'Hyve Dynamics at the National Wind Tunnel Conference 2025',
    description:
      'Hyve Dynamics sponsored and exhibited at the NWTF Conference 2025 in Birmingham, showcasing our flexible membrane sensor technology to over 100 delegates from across the UK wind tunnel community.',
    date: '2025-04-03',
    readTime: '2 min read',
    category: 'news',
    categoryLabel: 'Company News',
    image: `${import.meta.env.BASE_URL}NWTF-April2025.jpg`,
    content: [
      'Hyve Dynamics was proud to sponsor and exhibit at the National Wind Tunnel Facility (NWTF) Conference 2025, held in Birmingham. The event brought together over 100 delegates and featured 41 presentations, including 6 keynote speakers and 21 oral abstracts, alongside poster sessions and networking opportunities.',
      'As one of four sponsors — alongside ATE, Evolution Measurement, and Imetrum — Hyve demonstrated our Flexible Membrane Sensor technology, which replaces traditional pressure taps with thousands of live data points, delivering high-resolution pressure and strain maps in real time.',
      'The NWTF has also featured our technology on their New Technology page, recognising the Flexible Membrane Sensor as a significant advancement for the wind tunnel testing community. As described by the NWTF: "Hyve\'s flexible sensor skin replaces pressure taps with thousands of live data points, delivering high-resolution pressure and strain maps in real time — cutting test time, increasing accuracy, and unlocking true surface intelligence."',
      'Our technology has been proven to match the performance of traditional pressure taps while delivering up to 100 times the data density, enabling far more detailed surface mapping, faster iteration, and deeper aerodynamic insight across aerospace, automotive, and beyond.',
      'The conference provided an excellent opportunity to connect with wind tunnel operators, researchers, and industry professionals who are actively looking for next-generation instrumentation solutions. The next NWTF Conference will take place in 2027.',
    ],
    externalLinks: [
      {
        label: 'NWTF Conference 2025 Wrap-Up',
        url: 'https://www.nwtf.ac.uk/news/nwtf-conference-2025-wraps-up/',
      },
      {
        label: 'Hyve Flexible Membrane Sensor — NWTF New Technology',
        url: 'https://www.nwtf.ac.uk/new-technology/flexible-membrane-sensor/',
      },
    ],
  },
  {
    id: 'structural-loads-nervous-system',
    title: 'What If Your Structure Could Tell You Its Real Loads?',
    description:
      'Structural design relies on conservative load assumptions that guarantee safety but add weight. Hyve\u2019s conformable sensory skin acts as a nervous system for the structure \u2014 letting it communicate the loads it actually experiences.',
    date: '2025-10-20',
    readTime: '6 min read',
    category: 'blog',
    categoryLabel: 'Blog',
    content: [
      'By Dr Juan Sebastian Conde | Hyve Dynamics',
      'Every vehicle \u2014 from a Formula One car to a commercial airliner to a launch rocket \u2014 must be structurally designed to withstand the forces it will encounter in operation. The process of determining those forces and sizing the structure accordingly is fundamental to engineering. Yet the way we define design loads has barely changed in decades, and it comes with a cost that is rarely questioned: weight.',
      'Standard practice relies on certification requirements, empirical formulas, statistical reliability indices, and safety factors designed to cover uncertainty. These approaches deliberately overestimate loads to ensure structural integrity across every conceivable scenario. The result is safe, reliable structures \u2014 but also structures that are almost always heavier than they need to be.',
      'Modern structural optimisation tools, particularly topology optimisation, promise to change this. By algorithmically removing material only where it is not structurally necessary, these tools can dramatically reduce mass while maintaining structural compliance. But there is a catch: the quality of the optimisation depends entirely on the quality of the input loads. If boundary conditions are based on conservative estimates rather than measured data, the optimisation is constrained before it begins.',
      'Hyve\u2019s conformable sensory skin addresses this directly. Rather than telling the structure what loads to support based on predictions, the skin lets the structure tell the engineer what loads it is actually experiencing \u2014 pressure, temperature, and strain, captured in real time across the entire surface.',
      'The skin detects excessive or unpredicted forces. It reports realistic load distributions under actual operating conditions. It identifies extreme strain or temperature conditions. And it monitors structural health continuously, estimating operational life without requiring physical tear-down inspections. This data is the missing input for truly optimised structural design.',
      'Darwin observed that survival favours adaptability, not strength. The same principle applies to engineering. Rather than designing for worst-case assumptions, Hyve enables an evolutionary approach \u2014 structures informed by real operating data that can be refined, validated, and optimised over successive design cycles. The sensory skin closes the loop between predicted loads and measured reality, giving structural engineers something they have never had: a direct channel of communication from the structure itself.',
    ],
  },
  {
    id: 'laminar-flow-control',
    title: 'Laminar Flow Control: Closing the Gap Between Theory and Monitoring',
    description:
      'Maintaining laminar flow is one of the most sought-after goals in aerospace design \u2014 and one of the hardest to achieve in practice. Real-time surface sensing changes the equation.',
    date: '2025-09-08',
    readTime: '5 min read',
    category: 'blog',
    categoryLabel: 'Blog',
    content: [
      'By Dr Juan Sebastian Conde | Hyve Dynamics',
      'Laminar flow \u2014 smooth, orderly airflow over a surface \u2014 offers significant aerodynamic advantages, including reduced drag and improved fuel efficiency. Maintaining it is one of the most sought-after goals in aerospace and automotive design. But controlling it in practice remains one of the hardest challenges in aerodynamics.',
      'Two primary strategies exist. Natural Laminar Flow (NLF) relies on careful surface shaping and manufacturing quality to delay the transition from laminar to turbulent flow. Active Laminar Flow Control (ALF) uses suction, blowing, or surface actuation to actively maintain laminar conditions. Both approaches share a critical dependency: knowing exactly where and when transition occurs on the surface.',
      'In theory, transition points can be predicted through computational methods. In practice, they shift constantly based on surface roughness, environmental conditions, angle of attack, and local pressure gradients. Without real-time monitoring, engineers rely on post-test analysis or surface coatings like pressure-sensitive paint that provide only a snapshot \u2014 not the continuous feedback needed for active control systems.',
      'Hyve\u2019s Haptic Matrix provides real-time, high-density pressure and strain data across the surface, enabling precise detection of laminar-turbulent transition as it happens. The technology identifies the exact point of transition caused by surface roughness at different airspeeds, maps the size and impact of laminar separation bubbles, and delivers the continuous feedback that active flow control systems need to operate effectively.',
      'In a simulated application on an aircraft wing at low Reynolds conditions, the Haptic Matrix revealed transition points and separation bubble characteristics that were previously difficult to detect using conventional instrumentation. The real-time data enabled optimisation of wing surface design, demonstrating a 15% drag reduction in subsequent testing \u2014 a result that illustrates the practical value of closing the loop between measurement and design.',
      'Laminar flow control has long been limited by the inability to monitor flow dynamics in real time under operational conditions. Distributed surface sensing bridges the gap between theoretical flow control strategies and practical implementation \u2014 making laminar flow not just a design target, but a measurable, manageable reality.',
    ],
  },
  {
    id: 'aerodynamic-noise-health',
    title: 'Aerodynamic Noise: An Engineering Problem with Public Health Consequences',
    description:
      'Aerodynamic noise is more than a comfort issue. With 125 million Europeans exposed to harmful traffic noise levels, understanding how surfaces generate sound is both an engineering challenge and a public health imperative.',
    date: '2025-07-24',
    readTime: '5 min read',
    category: 'blog',
    categoryLabel: 'Blog',
    content: [
      'By Dr Juan Sebastian Conde | Hyve Dynamics',
      'Noise from vehicles comes from multiple sources \u2014 engines, tyre-road contact, and aerodynamic forces interacting with surfaces. Aerodynamic noise, generated by turbulent fluid motion and periodically varying flows, sits at the intersection of acoustics and aerodynamics. Understanding and reducing it requires measuring what is happening at the surface in real time.',
      'The impact extends well beyond passenger comfort. According to the World Health Organisation, environmental noise is a significant public health issue. In 2014, an estimated 125 million people in Europe were exposed to road traffic noise above 55 dB. The health consequences include sleep deprivation, hypertension, myocardial infarction, coronary heart disease, and hearing impairment. The burden of disease from environmental noise in Western Europe alone was estimated at 1.6 million healthy life years lost.',
      'In aviation, ACARE (the Advisory Council for Aviation Research and Innovation in Europe) has set ambitious milestones to dramatically reduce noise pollution around airports and flight routes. Their Noise Reduction Technologies encompass integrated powerplant acoustic design, extended liner areas, active stators, jet noise flow control, airframe noise technologies, and low-noise landing gear design. Each of these areas requires a deep understanding of how aerodynamic surfaces generate and transmit noise.',
      'The fundamental measurement challenge is that aerodynamic noise sources are distributed across complex surfaces and are inherently unsteady. Traditional point sensors capture pressure at discrete locations, missing the spatial patterns that drive noise generation. To design quieter vehicles and aircraft, engineers need dense, real-time surface data that reveals how pressure fluctuations propagate across the entire body.',
      'Hyve\u2019s conformable sensing arrays provide exactly this \u2014 dense spatial-temporal pressure distribution data captured directly from the surface under operational conditions. By mapping pressure fluctuations across the body in real time, the technology enables engineers to identify noise sources, validate acoustic models, and evaluate noise reduction strategies with a level of spatial resolution that point-based instrumentation cannot achieve.',
      'Reducing aerodynamic noise is not just a regulatory milestone or a competitive differentiator \u2014 it is a public health imperative. Surface intelligence gives engineers the data to address it at the source.',
    ],
  },
  {
    id: 'low-speed-aerodynamics-gap',
    title: 'The Missing Data in Low-Speed Aerodynamics',
    description:
      'Low-speed, low-Reynolds aerodynamics governs everything from F1 cars to micro aerial vehicles \u2014 yet it remains one of the hardest regimes to measure. Here\u2019s why, and how distributed surface sensing changes the equation.',
    date: '2025-06-12',
    readTime: '6 min read',
    category: 'blog',
    categoryLabel: 'Blog',
    content: [
      'By Dr Juan Sebastian Conde | Hyve Dynamics',
      'Low-speed aerodynamics deals with airflow where viscosity dominates over inertia. At low Reynolds numbers \u2014 typically below 500,000 \u2014 the boundary layer becomes the single most important feature of the flow, governing separation, transition, and reattachment. This regime matters far more than most people realise: it applies to micro aerial vehicles, insect-sized drones, ground vehicles, and critically, to the complex aerodynamic devices on Formula One cars.',
      'CFD can model these flows by applying fine mesh domains to simulate the viscous boundary layer, but solutions become extremely complex when dealing with random motion and continuous deformation \u2014 think flapping wings or small rotors in unsteady conditions. Wind tunnel experiments rely on pressure-sensitive paint or dense arrays of pressure taps, but these methods struggle under the stochastic, non-ideal conditions that define real-world operation.',
      'Formula One provides a striking example of why this matters. Each team invests millions into aerodynamic development within strict FIA regulations. According to Ogawa et al., F1 vehicles are fitted with a variety of aerodynamic devices that produce complex mutual interference, generating highly non-linear flows driven primarily by boundary layer interactions. Errors in wind tunnel calibration or CFD simulation can cost a team its competitive edge \u2014 and with it, reputation and sponsorship.',
      'Hyve Dynamics addresses this measurement gap with a fundamentally different approach. Our conformable sensory skin captures boundary layer effects in real time under dynamic, stochastic conditions. With a potential density of over 6,000 sensor pixels per square metre, the skin applies a physical discretised sensing structure directly to surfaces, capturing pressure and shear force distributions that neither CFD nor conventional wind tunnel instrumentation can provide on their own.',
      'In a simulated study replicating experiments by Traub and Cooper on low-Reynolds airfoils, Hyve\u2019s sensory skin accurately identified the position and size of laminar separation bubbles at Reynolds numbers of 75,000, 100,000, and 200,000. The skin detected separation, transition, and reattachment points \u2014 results that traditionally require dense arrays of extremely sensitive pressure taps \u2014 in a non-invasive, surface-conformable format that can operate under any flow condition.',
      'For anyone working in low-speed aerodynamics \u2014 whether in motorsport, UAV design, or ground vehicle development \u2014 the ability to capture real-time, spatially distributed boundary layer data represents a step change in what is measurable. The boundary layer may be thin, but the gap in our ability to measure it has been wide. Distributed surface sensing closes it.',
    ],
  },
  {
    id: 'trl6-advancement',
    title: 'Advancing to TRL 6: Our Technology Readiness Journey',
    description:
      'A deep dive into our progression toward Technology Readiness Level 6, including the rigorous aerospace environmental testing protocols we\'re completing.',
    date: '2025-01-10',
    readTime: '6 min read',
    category: 'blog',
    categoryLabel: 'Blog',
  },
  {
    id: 'aerospace-innovation-award',
    title: 'Hyve Dynamics Recognized for Aerospace Innovation',
    description:
      'We\'re honored to be recognized by the Aerospace Technology Institute for our contributions to next-generation sensing technology.',
    date: '2024-12-15',
    readTime: '3 min read',
    category: 'news',
    categoryLabel: 'Company News',
  },
  {
    id: 'biomimicry-sensor-design',
    title: 'How Nature Inspired Our Sensor Technology',
    description:
      'Exploring the biomimetic principles behind the Haptic Matrix and how we replicated the peripheral nervous system\'s distributed sensing capabilities.',
    date: '2024-11-28',
    readTime: '8 min read',
    category: 'blog',
    categoryLabel: 'Blog',
  },
  {
    id: 'net-zero-aviation',
    title: 'Supporting Net-Zero Aviation Goals Through Real-Time Data',
    description:
      'How our sensor technology is helping aerospace manufacturers optimize fuel efficiency and reduce emissions in their development programs.',
    date: '2024-11-15',
    readTime: '5 min read',
    category: 'news',
    categoryLabel: 'Company News',
  },
]

const categoryFilters: { id: ArticleCategory; label: string; icon: React.ElementType }[] = [
  { id: 'all', label: 'All', icon: Rss },
  { id: 'news', label: 'Company News', icon: Newspaper },
  { id: 'press', label: 'Press Releases', icon: Megaphone },
  { id: 'blog', label: 'Blog', icon: PenTool },
]

const getCategoryColor = (category: ArticleCategory) => {
  switch (category) {
    case 'news':
      return 'bg-blue-100 text-blue-700'
    case 'press':
      return 'bg-purple-100 text-purple-700'
    case 'blog':
      return 'bg-green-100 text-green-700'
    default:
      return 'bg-hyve-accent/20 text-hyve-text'
  }
}

const SubscribeDialog: React.FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
}> = ({ open, onOpenChange }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<NewsletterFormData>({
    resolver: zodResolver(newsletterFormSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data: NewsletterFormData) => {
    try {
      const response = await fetch('/api/newsletter-subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email, name: data.name }),
      })
      if (!response.ok) throw new Error('Server error')
      toast.success('Successfully subscribed!', {
        description: "You'll receive our latest insights directly to your inbox.",
        duration: 5000,
      })
      reset()
      onOpenChange(false)
    } catch {
      toast.error('Failed to subscribe', {
        description: 'Please try again or email us at info@hyvedynamics.com',
        duration: 5000,
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={v => { onOpenChange(v); if (!v) reset() }}>
      <DialogContent className="sm:max-w-[425px] bg-hyve-background" aria-describedby="subscribe-form-description">
        <DialogHeader>
          <DialogTitle className="text-2xl font-body font-light text-hyve-header">
            Subscribe to Newsletter
          </DialogTitle>
          <DialogDescription id="subscribe-form-description" className="text-hyve-text/80 font-body">
            Get the latest insights on sensor technology, aerodynamic innovation, and industry trends
            delivered directly to your inbox.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="sub-email" className="text-sm font-body font-medium text-hyve-text">
              Email *
            </Label>
            <Input
              id="sub-email"
              type="email"
              {...register('email')}
              placeholder="your@email.com"
              className={cn('font-body border-hyve-content focus:border-hyve-accent', errors.email && 'border-red-500 focus:border-red-500')}
              aria-invalid={!!errors.email}
            />
            {errors.email && (
              <p className="text-sm text-red-500 flex items-center gap-1 mt-1">
                <AlertCircle className="h-3 w-3" />
                {errors.email.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="sub-name" className="text-sm font-body font-medium text-hyve-text">
              Name (optional)
            </Label>
            <Input
              id="sub-name"
              {...register('name')}
              placeholder="Your name"
              className="font-body border-hyve-content focus:border-hyve-accent"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 font-body border-hyve-content text-hyve-text hover:bg-hyve-content"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-hyve-interactive-deep hover:bg-hyve-interactive-deeper text-white font-body"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Subscribing...
                </span>
              ) : (
                'Subscribe'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const FeaturedHero: React.FC<{ article: NewsArticle; onReadMore: (article: NewsArticle) => void }> = ({
  article,
  onReadMore,
}) => {
  const formattedDate = new Date(article.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const hasContent = article.content && article.content.length > 0

  return (
    <motion.div variants={itemVariants} className="group mb-2">
      <div
        role={hasContent ? 'button' : undefined}
        tabIndex={hasContent ? 0 : undefined}
        onClick={() => hasContent && onReadMore(article)}
        onKeyDown={(e) => { if (hasContent && (e.key === 'Enter' || e.key === ' ')) onReadMore(article) }}
        className={cn('block', hasContent && 'cursor-pointer')}
      >
        {article.image && (
          <div className="w-full h-64 md:h-80 overflow-hidden rounded-lg mb-6">
            <img src={article.image} alt={article.title} className="w-full h-full object-cover" loading="lazy" />
          </div>
        )}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className={getCategoryColor(article.category)}>
              {article.categoryLabel}
            </Badge>
            <Badge className="bg-hyve-interactive-deep text-white">Featured</Badge>
          </div>
          <ShareButtons
            url={`/insights/news#${article.id}`}
            title={article.title}
            description={article.description}
          />
        </div>
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-hyve-header group-hover:text-hyve-interactive-deep transition-colors mb-3 leading-tight">
          {article.title}
        </h2>
        <div className="flex items-center gap-4 text-sm text-hyve-text/80 mb-4">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            {formattedDate}
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {article.readTime}
          </div>
        </div>
        <p className="text-base md:text-lg text-hyve-text/80 leading-relaxed max-w-3xl">
          {article.description}
        </p>
        {hasContent && (
          <div className="flex items-center text-hyve-interactive-deep font-medium text-sm mt-4 group-hover:gap-2 transition-all">
            Read full article
            <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </div>
        )}
      </div>
      <div className="h-[2px] bg-hyve-header/20 mt-8" />
    </motion.div>
  )
}

const NewsCard: React.FC<{ article: NewsArticle; onReadMore: (article: NewsArticle) => void }> = ({
  article,
  onReadMore,
}) => {
  const formattedDate = new Date(article.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const hasContent = article.content && article.content.length > 0

  return (
    <motion.article variants={itemVariants} className="group pb-6 mb-6 border-b-2 border-hyve-header/15 last:border-b-0 last:mb-0 last:pb-0">
      <div
        role={hasContent ? 'button' : undefined}
        tabIndex={hasContent ? 0 : undefined}
        onClick={() => hasContent && onReadMore(article)}
        onKeyDown={(e) => { if (hasContent && (e.key === 'Enter' || e.key === ' ')) onReadMore(article) }}
        className={hasContent ? 'cursor-pointer' : ''}
      >
        {article.image && (
          <div className="w-full h-40 overflow-hidden rounded-lg mb-4">
            <img src={article.image} alt={article.title} className="w-full h-full object-cover" loading="lazy" />
          </div>
        )}
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary" className={getCategoryColor(article.category)}>
            {article.categoryLabel}
          </Badge>
          <ShareButtons
            url={`/insights/news#${article.id}`}
            title={article.title}
            description={article.description}
          />
        </div>
        <h3 className="text-lg md:text-xl font-heading font-semibold text-hyve-header group-hover:text-hyve-interactive-deep transition-colors mb-2 leading-snug">
          {article.title}
        </h3>
        <div className="flex items-center gap-3 text-xs text-hyve-text/80 mb-3">
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formattedDate}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {article.readTime}
          </div>
        </div>
        <p className="text-sm text-hyve-text/80 leading-relaxed">
          {article.description}
        </p>
        {hasContent && (
          <div className="flex items-center text-hyve-interactive-deep font-medium text-xs mt-3 group-hover:gap-1.5 transition-all">
            Read more
            <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
          </div>
        )}
      </div>
    </motion.article>
  )
}

export const NewsPage = () => {
  const [activeFilter, setActiveFilter] = useState<ArticleCategory>('all')
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null)
  const [subscribeOpen, setSubscribeOpen] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const filteredArticles =
    activeFilter === 'all'
      ? newsArticles
      : newsArticles.filter(article => article.category === activeFilter)

  const featuredArticle = filteredArticles.find(a => a.featured)
  const remainingArticles = filteredArticles.filter(a => !a.featured)
  const midpoint = Math.ceil(remainingArticles.length / 2)
  const leftColumn = remainingArticles.slice(0, midpoint)
  const rightColumn = remainingArticles.slice(midpoint)

  return (
    <>
      <SEO
        title="News & Blog"
        description="Stay updated with the latest news, press releases, and blog posts from Hyve Dynamics. Discover insights on sensor technology, aerospace innovation, and industry developments."
        keywords="Hyve Dynamics news, sensor technology blog, aerospace press releases, company updates, innovation insights, technology news"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'News & Blog | Hyve Dynamics',
          description: 'Latest news, press releases, and blog posts from Hyve Dynamics.',
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: newsArticles.slice(0, 5).map((article, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: {
                '@type': 'BlogPosting',
                headline: article.title,
                description: article.description,
                datePublished: article.date,
                author: { '@type': 'Organization', name: 'Hyve Dynamics' },
              },
            })),
          },
        }}
      />

      <div className="min-h-screen bg-hyve-background">
        {/* Header Section */}
        <section className="relative py-16 lg:py-20 pointer-events-auto">
          <div className="hyve-container">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-hyve-text hover:text-hyve-interactive-deep transition-colors font-body"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="text-center"
            >
              <motion.div variants={itemVariants} className="mb-6">
                <Badge variant="secondary" className="px-4 py-1 text-sm font-medium">
                  INSIGHTS & UPDATES
                </Badge>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-4xl md:text-5xl lg:text-6xl font-bold text-hyve-header mb-4 font-heading"
              >
                News & Blog
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-xl md:text-2xl text-hyve-text font-light mb-6 max-w-3xl mx-auto"
              >
                The Latest from Hyve Dynamics
              </motion.p>

              <motion.p
                variants={itemVariants}
                className="text-base md:text-lg text-hyve-text/80 leading-relaxed max-w-4xl mx-auto"
              >
                Stay informed with company news, press releases, and insights on sensor technology,
                aerospace innovation, and the future of real-world data acquisition.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Filter Section */}
        <section className="relative pb-8 pointer-events-auto">
          <div className="hyve-container">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-wrap justify-center gap-3"
            >
              {categoryFilters.map(filter => {
                const Icon = filter.icon
                return (
                  <motion.div key={filter.id} variants={itemVariants}>
                    <Button
                      variant={activeFilter === filter.id ? 'default' : 'outline'}
                      className={cn(
                        'flex items-center gap-2 transition-all',
                        activeFilter === filter.id
                          ? 'bg-hyve-interactive-deep text-white hover:bg-hyve-interactive-deeper'
                          : 'border-hyve-content text-hyve-text hover:border-hyve-interactive hover:text-hyve-interactive-deep'
                      )}
                      onClick={() => setActiveFilter(filter.id)}
                    >
                      <Icon className="h-4 w-4" />
                      {filter.label}
                    </Button>
                  </motion.div>
                )
              })}
            </motion.div>
          </div>
        </section>

        {/* Newspaper Layout */}
        <section className="relative py-8 lg:py-12 pointer-events-auto">
          <div className="hyve-container">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Featured Hero */}
              {featuredArticle && (
                <FeaturedHero article={featuredArticle} onReadMore={setSelectedArticle} />
              )}

              {/* Two-column newspaper layout */}
              {remainingArticles.length > 0 && (
                <div className="grid md:grid-cols-2 gap-0">
                  <div className="md:pr-8 md:border-r-2 border-hyve-header/15">
                    {leftColumn.map(article => (
                      <NewsCard key={article.id} article={article} onReadMore={setSelectedArticle} />
                    ))}
                  </div>
                  <div className="md:pl-8">
                    {rightColumn.map(article => (
                      <NewsCard key={article.id} article={article} onReadMore={setSelectedArticle} />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {filteredArticles.length === 0 && (
              <motion.div
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                className="text-center py-16"
              >
                <Newspaper className="h-16 w-16 text-hyve-content mx-auto mb-4" />
                <p className="text-hyve-text/80 text-lg">
                  No articles found in this category.
                </p>
              </motion.div>
            )}

            {/* Newsletter CTA */}
            <motion.div
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              className="mt-16 text-center"
            >
              <Card className="bg-gradient-to-r from-hyve-interactive/10 to-hyve-accent/10 border-hyve-accent/30 max-w-2xl mx-auto">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <div className="p-3 rounded-full bg-hyve-interactive/20">
                      <Rss className="h-6 w-6 text-hyve-interactive" />
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-heading text-hyve-header">
                    Stay Updated
                  </CardTitle>
                  <CardDescription className="text-hyve-text/80 font-body">
                    Subscribe to receive the latest news and insights directly to your inbox.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/insights/newsletter">
                    <Button
                      variant="outline"
                      className="border-hyve-interactive text-hyve-interactive-deep hover:bg-hyve-interactive-deep hover:text-white"
                    >
                      <Newspaper className="h-4 w-4 mr-2" />
                      View Newsletters
                    </Button>
                  </Link>
                  <Button
                    className="bg-hyve-interactive-deep hover:bg-hyve-interactive-deeper text-white"
                    onClick={() => setSubscribeOpen(true)}
                  >
                    <Rss className="h-4 w-4 mr-2" />
                    Subscribe
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        <div className="h-16" />
      </div>

      {/* Article Drawer */}
      <ArticleDrawer
        article={selectedArticle}
        open={selectedArticle !== null}
        onClose={() => setSelectedArticle(null)}
      />

      <SubscribeDialog open={subscribeOpen} onOpenChange={setSubscribeOpen} />
    </>
  )
}
