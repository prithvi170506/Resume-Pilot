export interface SamplePreset {
  id: string;
  label: string;
  role: string;
  company: string;
  resumeText: string;
  jobDescription: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "tech-lead",
    label: "Senior Software Engineer → Senior Full Stack Lead",
    role: "Senior Full Stack Lead",
    company: "TechCorp Global",
    resumeText: `ALEX RIVERA
San Francisco, CA | alex.rivera@email.com | (555) 234-5678 | linkedin.com/in/alexrivera-tech

PROFESSIONAL SUMMARY
Results-oriented Senior Software Engineer with 6+ years of experience engineering high-throughput web applications and microservices using React, TypeScript, Node.js, and Cloud Infrastructure. Passionate about system performance, developer velocity, and scalable API design.

WORK EXPERIENCE
Senior Frontend Engineer | CloudMatrix Inc. | 2022 - Present
• Engineered a real-time analytics dashboard in React and TypeScript serving 150,000 daily active users, reducing render latency by 42%.
• Built micro-frontend architecture using Webpack Module Federation, enabling independent deployments for 4 cross-functional teams.
• Mentored 5 junior and mid-level engineers, leading weekly code reviews and architecture design sessions.
• Implemented automated CI/CD pipelines with GitHub Actions and Docker, reducing build times from 25 minutes to 8 minutes.

Full Stack Developer | Nexa Tech Solutions | 2019 - 2022
• Developed RESTful and GraphQL backend microservices in Node.js and Express with PostgreSQL database storage.
• Spearheaded migration from legacy monolithic jQuery application to Next.js SPA, improving SEO scores by 35% and conversion rates by 18%.
• Integrated Stripe payment processor and subscription billing workflows handling over $2M in annual recurring revenue.
• Wrote comprehensive unit and integration test suites using Jest and Cypress, achieving 88% test code coverage.

TECHNICAL SKILLS
Languages & Frameworks: TypeScript, JavaScript (ES6+), React, Node.js, Express, HTML5, CSS3, Tailwind CSS, Python
Databases & Cloud: PostgreSQL, MongoDB, Redis, Docker, AWS (S3, EC2, Lambda), CI/CD, Git
Tools & Practices: REST APIs, GraphQL, Microservices, Agile/Scrum, Jest, Cypress, Vite

EDUCATION
B.S. in Computer Science | University of California, Berkeley | 2015 - 2019`,
    jobDescription: `Job Title: Senior Full Stack Engineering Lead
Company: TechCorp Global
Location: Remote / Hybrid

ABOUT THE ROLE:
TechCorp Global is seeking an exceptional Senior Full Stack Engineering Lead to direct our Core Platform team. You will be responsible for architecting scalable cloud infrastructure, guiding frontend and backend engineering best practices, and mentoring a high-performing agile squad.

KEY RESPONSIBILITIES:
• Architect, build, and maintain resilient microservices in Node.js, TypeScript, and Go.
• Lead high-impact frontend applications using React and modern CSS frameworks.
• Partner with Product Managers and UX Designers to define technical roadmaps and system SLAs.
• Optimize Kubernetes and AWS serverless infrastructure for high availability and low latency.
• Establish GraphQL schema governance and API security standards across the organization.

REQUIRED QUALIFICATIONS:
• 6+ years of software engineering experience building scalable web applications.
• Expert proficiency in TypeScript, React, and Node.js backend services.
• Hands-on experience with Kubernetes, Docker, and AWS cloud architecture.
• Proven track record with GraphQL, RESTful APIs, and relational databases (PostgreSQL/MySQL).
• Deep understanding of CI/CD pipelines, automated testing, and performance optimization.
• Strong cross-functional leadership, mentoring skills, and clear technical communication.

BONUS POINTS:
• Experience with Kafka or event-driven streaming architectures.
• AWS Solutions Architect certification.`
  },
  {
    id: "product-mgr",
    label: "Product Manager → Principal Product Lead",
    role: "Principal Product Lead",
    company: "GrowthCo Ventures",
    resumeText: `JORDAN TAYLOR
New York, NY | jordan.taylor@email.com | (555) 987-6543 | linkedin.com/in/jordantaylor-pm

PROFESSIONAL SUMMARY
Data-driven Product Manager with 5+ years of experience scaling B2B SaaS products from 0 to 1 and driving retention across enterprise accounts. Proven history of collaborating with design, engineering, and sales to launch customer-centric features.

WORK EXPERIENCE
Senior Product Manager | SaaSFlow | 2021 - Present
• Owned the product roadmap for core enterprise collaboration tools, driving a 28% increase in Monthly Active Users (MAU).
• Conducted over 100 customer interviews and user testing sessions to define high-priority feature requirements.
• Launched self-serve onboarding flow that boosted trial-to-paid conversion by 19% within 3 months.
• Analyzed product telemetry using Amplitude and Mixpanel to optimize user funnel drop-offs.

Product Manager | InnovateX | 2018 - 2021
• Managed product backlog and sprint prioritization for a team of 10 engineers using Agile/Scrum methodologies.
• Defined product requirements documents (PRDs) and wireframes for mobile and web product lines.
• Collaborated with Marketing and Customer Success to orchestrate quarterly go-to-market (GTM) launches.

SKILLS & CERTIFICATIONS
Product Strategy, User Research, Roadmapping, Agile/Scrum, Amplitude, Mixpanel, Jira, Figma, A/B Testing, SQL
Certified Scrum Product Owner (CSPO)

EDUCATION
B.A. in Business Administration | NYU Stern School of Business`,
    jobDescription: `Job Title: Principal Product Lead - Growth & Engagement
Company: GrowthCo Ventures
Location: New York, NY

GROWTHCO IS LOOKING FOR:
A strategic, analytical Principal Product Lead to lead our Growth & Monetization team. You will drive product strategy, experiment with viral acquisition funnels, and optimize monetization models for 5M+ active subscribers.

RESPONSIBILITIES:
• Formulate 12-month growth product roadmaps aligned with executive business metrics ($50M+ ARR).
• Lead growth experimentation squads executing rigorous A/B testing and multivariate hypothesis testing.
• Partner closely with Data Science and Engineering to build predictive churn and LTV models.
• Drive monetization strategy including pricing tier optimization and freemium feature packaging.

REQUIREMENTS:
• 7+ years of experience in product management, specifically focused on B2B/B2C SaaS growth and monetization.
• Demonstrated success running rapid product experimentation loops and statistical A/B tests.
• Advanced fluency in SQL, Mixpanel, Amplitude, and product analytics platforms.
• Exceptional executive presentation and cross-functional leadership skills.`
  },
  {
    id: "marketing-dir",
    label: "Marketing Specialist → Head of Growth Marketing",
    role: "Head of Growth Marketing",
    company: "BrandFlow Media",
    resumeText: `MORGAN LEE
Austin, TX | morgan.lee@email.com | (555) 345-6789

EXPERIENCE
Growth Marketing Manager | BrandBoost | 2021 - Present
• Managed $1.2M annual performance marketing budget across Google Ads, Meta, and LinkedIn Ads, achieving 3.4x ROAS.
• Executed email marketing campaigns for 250,000 subscribers, improving open rates by 22% through automated segmentation.
• Oversaw SEO content production team delivering 40 articles/month, increasing organic search traffic by 85%.

SKILLS
Performance Marketing, Paid Search, Social Ads, Google Analytics 4, HubSpot, Copywriting, SEO, Email Marketing

EDUCATION
B.S. in Communication | University of Texas at Austin`,
    jobDescription: `Job Title: Head of Growth Marketing
Company: BrandFlow Media

WE ARE HIRING:
Head of Growth Marketing to manage multi-channel customer acquisition, funnel conversion, brand positioning, and attribution modeling.

QUALIFICATIONS:
• 6+ years in growth marketing leading paid media, organic SEO, content marketing, and lifecycle retention.
• Expertise in GA4, Multi-touch Attribution modeling, SQL analysis, and budget forecasting.
• Proven leadership of creative and demand generation teams.`
  }
];
