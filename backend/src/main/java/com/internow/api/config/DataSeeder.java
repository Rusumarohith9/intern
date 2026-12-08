package com.internow.api.config;

import com.internow.api.entity.*;
import com.internow.api.repository.*;
import com.internow.api.service.TokenService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserAccountRepository userRepo;
    private final ClientProfileRepository clientRepo;
    private final StudentProfileRepository studentRepo;
    private final StudentProjectRepository projectRepo;
    private final CertificateRepository certRepo;
    private final AchievementRepository achievementRepo;
    private final InternshipPostingRepository postingRepo;
    private final ApplicationRepository appRepo;
    private final StudentInviteRepository inviteRepo;
    private final NotificationRepository notifRepo;
    private final ContentItemRepository contentRepo;
    private final TokenService tokenService;

    public DataSeeder(
            UserAccountRepository userRepo,
            ClientProfileRepository clientRepo,
            StudentProfileRepository studentRepo,
            StudentProjectRepository projectRepo,
            CertificateRepository certRepo,
            AchievementRepository achievementRepo,
            InternshipPostingRepository postingRepo,
            ApplicationRepository appRepo,
            StudentInviteRepository inviteRepo,
            NotificationRepository notifRepo,
            ContentItemRepository contentRepo,
            TokenService tokenService
    ) {
        this.userRepo = userRepo;
        this.clientRepo = clientRepo;
        this.studentRepo = studentRepo;
        this.projectRepo = projectRepo;
        this.certRepo = certRepo;
        this.achievementRepo = achievementRepo;
        this.postingRepo = postingRepo;
        this.appRepo = appRepo;
        this.inviteRepo = inviteRepo;
        this.notifRepo = notifRepo;
        this.contentRepo = contentRepo;
        this.tokenService = tokenService;
    }

    @Override
    public void run(String... args) {
        if (userRepo.count() > 0) return;

        // 1. Admin
        UserAccount admin = new UserAccount();
        admin.setEmail("admin@internow.io");
        admin.setPasswordHash(tokenService.hashPassword("admin123"));
        admin.setFullName("Riya Kapoor");
        admin.setRole("ADMIN");
        admin.setPhone("+91 98000 00001");
        admin.setAvatarUrl("https://api.dicebear.com/9.x/notionists/svg?seed=Riya");
        admin = userRepo.save(admin);

        // 2. Clients
        UserAccount client1 = createUser("hiring@apexcloud.io", "client123", "Arjun Mehta", "CLIENT", "+91 98111 22334", "https://api.dicebear.com/9.x/notionists/svg?seed=Arjun");
        ClientProfile cp1 = new ClientProfile();
        cp1.setUserId(client1.getId());
        cp1.setCompanyName("Apex Cloud Systems");
        cp1.setIndustry("Cloud Infrastructure");
        cp1.setWebsite("https://apexcloud.io");
        cp1.setLocation("Bengaluru, IN");
        cp1.setDescription("Building next-gen Kubernetes observability and developer tooling.");
        cp1.setVerificationStatus("VERIFIED");
        cp1.setRegistrationDocUrl("https://apexcloud.io/verify/cin-9821");
        clientRepo.save(cp1);

        UserAccount client2 = createUser("talent@veloceai.com", "client123", "Elena Rostova", "CLIENT", "+1 415 555 0142", "https://api.dicebear.com/9.x/notionists/svg?seed=Elena");
        ClientProfile cp2 = new ClientProfile();
        cp2.setUserId(client2.getId());
        cp2.setCompanyName("Veloce AI Labs");
        cp2.setIndustry("Applied AI & ML");
        cp2.setWebsite("https://veloceai.com");
        cp2.setLocation("San Francisco / Remote");
        cp2.setDescription("Applied multimodal reasoning systems for enterprise engineering teams.");
        cp2.setVerificationStatus("VERIFIED");
        cp2.setRegistrationDocUrl("https://veloceai.com/legal/incorporation");
        clientRepo.save(cp2);

        UserAccount client3 = createUser("founders@novafintech.co", "client123", "Karan Malhotra", "CLIENT", "+91 99220 44556", "https://api.dicebear.com/9.x/notionists/svg?seed=Karan");
        ClientProfile cp3 = new ClientProfile();
        cp3.setUserId(client3.getId());
        cp3.setCompanyName("NovaFinTech");
        cp3.setIndustry("Fintech");
        cp3.setWebsite("https://novafintech.co");
        cp3.setLocation("Mumbai, IN");
        cp3.setDescription("Automated treasury and B2B cross-border settlement rails.");
        cp3.setVerificationStatus("PENDING");
        cp3.setRegistrationDocUrl("https://novafintech.co/docs/gst-cert.pdf");
        clientRepo.save(cp3);

        // 3. Students
        UserAccount s1 = createUser("ananya.sharma@iitd.ac.in", "student123", "Ananya Sharma", "STUDENT", "+91 98765 43210", "https://api.dicebear.com/9.x/notionists/svg?seed=Ananya");
        createStudentProfile(s1.getId(), "Full-Stack & Distributed Systems Intern", "IIT Delhi", "B.Tech Computer Science", "2027", "9.1 CGPA",
                "Passionate about backend reliability, React interfaces, and cloud-native architectures.", "Immediate", "New Delhi, IN",
                "React, TypeScript, Java, Spring Boot, PostgreSQL, Docker", "https://internow.io/resumes/ananya-sharma.pdf", "Ananya_Sharma_Resume.pdf", true);
        addProject(s1.getId(), "PulseQueue Distributed Broker", "High-throughput Java + Netty message broker with Raft consensus.", "Java, Netty, Docker", "https://github.com/ananya/pulsequeue", "https://pulsequeue.demo.dev");
        addProject(s1.getId(), "FinTrack AI", "Real-time expense anomaly detector built with React and Spring Boot.", "React, TypeScript, Spring Boot, MySQL", "https://github.com/ananya/fintrack", "https://fintrack.demo.dev");
        addCert(s1.getId(), "AWS Certified Cloud Practitioner", "Amazon Web Services", "2026-08-14", "https://aws.amazon.com/verification/AWS-9921", "VERIFIED");
        addCert(s1.getId(), "Oracle Certified Java 21 Developer", "Oracle", "2026-10-02", "https://catalog.oracle.com/cert/OCJ-4412", "VERIFIED");
        addCert(s1.getId(), "Kubernetes Security Specialist", "CNCF", "2026-11-28", "https://training.linuxfoundation.org/verify/LF-772", "PENDING");
        addAchievement(s1.getId(), "HACKATHON", "Smart India Hackathon Winner", "Ministry of Education", "1st Place (FinTech Track)", "2026-09", "https://sih.gov.in/winners/2026");
        addAchievement(s1.getId(), "PUBLICATION", "Lightweight Consensus in Edge IoT Clusters", "IEEE Student Symposium", "Published Paper", "2026-06", "https://ieeexplore.ieee.org/document/99102");

        UserAccount s2 = createUser("rohan.verma@nitk.edu.in", "student123", "Rohan Verma", "STUDENT", "+91 98234 55112", "https://api.dicebear.com/9.x/notionists/svg?seed=Rohan");
        createStudentProfile(s2.getId(), "ML & Python Data Engineering Intern", "NIT Surathkal", "B.Tech AI & Data Science", "2027", "8.9 CGPA",
                "Building practical LLM evaluation pipelines and fast vector retrieval systems.", "Summer 2027", "Mangaluru, IN",
                "Python, PyTorch, FastAPI, SQL, Docker, React", "https://internow.io/resumes/rohan-verma.pdf", "Rohan_Verma_CV.pdf", true);
        addProject(s2.getId(), "EvalBench Open", "Automated RAG faithfulness benchmark suite with live leaderboard.", "Python, PyTorch, React", "https://github.com/rohan/evalbench", "https://evalbench.ai");
        addCert(s2.getId(), "DeepLearning.AI TensorFlow Developer", "Coursera / DeepLearning.AI", "2026-05-19", "https://coursera.org/verify/DL-8812", "VERIFIED");
        addCert(s2.getId(), "Google Cloud Data Engineer", "Google Cloud", "2026-09-10", "https://cloud.google.com/verify/GC-2019", "VERIFIED");
        addAchievement(s2.getId(), "COMPETITION_RANK", "Kaggle Tabular Playground", "Kaggle", "Top 2% Silver Medal", "2026-07", "https://kaggle.com/rohanv");

        UserAccount s3 = createUser("meera.iyer@bits-pilani.ac.in", "student123", "Meera Iyer", "STUDENT", "+91 97401 88221", "https://api.dicebear.com/9.x/notionists/svg?seed=Meera");
        createStudentProfile(s3.getId(), "Product Design & Frontend Engineering Intern", "BITS Pilani", "B.E. Computer Science", "2026", "9.3 CGPA",
                "Bridging Figma design systems with accessible, crisp TypeScript frontends.", "Immediate", "Hyderabad, IN",
                "TypeScript, React, Tailwind CSS, Figma, Next.js, GraphQL", "https://internow.io/resumes/meera-iyer.pdf", "Meera_Iyer_DesignEng.pdf", true);
        addProject(s3.getId(), "A11yKit UI", "Zero-dependency accessible React primitives library.", "TypeScript, React, Tailwind CSS", "https://github.com/meera/a11ykit", "https://a11ykit.dev");
        addCert(s3.getId(), "Meta Front-End Developer Professional", "Meta / Coursera", "2026-04-12", "https://coursera.org/verify/META-331", "VERIFIED");
        addAchievement(s3.getId(), "HACKATHON", "ETHIndia Design & UX Track", "ETHGlobal", "Best UI/UX Award", "2026-11", "https://ethglobal.com/showcase/a11ykit");

        UserAccount s4 = createUser("kabir.nair@iiith.ac.in", "student123", "Kabir Nair", "STUDENT", "+91 99100 77889", "https://api.dicebear.com/9.x/notionists/svg?seed=Kabir");
        createStudentProfile(s4.getId(), "Systems & Security Engineering Intern", "IIIT Hyderabad", "B.Tech + MS CSE", "2027", "9.4 CGPA",
                "Interested in Rust, Linux eBPF observability, and application security.", "Part-time", "Hyderabad, IN",
                "Java, Rust, Go, Linux, Kubernetes, Security", "https://internow.io/resumes/kabir-nair.pdf", "Kabir_Nair_Resume.pdf", true);
        addCert(s4.getId(), "Certified Ethical Hacker (CEH)", "EC-Council", "2026-07-22", "https://eccouncil.org/verify/CEH-910", "VERIFIED");
        addAchievement(s4.getId(), "COMPETITION_RANK", "ICPC Asia West Regionalist", "ICPC", "Rank 14 Overall", "2026-10", "https://icpc.global");

        UserAccount s5 = createUser("diya.patel@dtu.ac.in", "student123", "Diya Patel", "STUDENT", "+91 98990 11223", "https://api.dicebear.com/9.x/notionists/svg?seed=Diya");
        createStudentProfile(s5.getId(), "Backend & API Platform Intern", "DTU Delhi", "B.Tech Software Engineering", "2027", "8.7 CGPA",
                "Focused on clean REST APIs, Spring Boot microservices, and automated testing.", "Immediate", "Delhi, IN",
                "Java, Spring Boot, MySQL, Redis, JUnit, React", "https://internow.io/resumes/diya-patel.pdf", "Diya_Patel_Resume.pdf", true);
        addCert(s5.getId(), "Spring Professional Certification", "VMware / Broadcom", "2026-08-30", "https://spring.io/verify/SP-104", "VERIFIED");

        UserAccount s6 = createUser("vikram.rao@vit.ac.in", "student123", "Vikram Rao", "STUDENT", "+91 98450 66778", "https://api.dicebear.com/9.x/notionists/svg?seed=Vikram");
        createStudentProfile(s6.getId(), "DevOps & Cloud Intern (Private Profile)", "VIT Vellore", "B.Tech IT", "2027", "8.5 CGPA",
                "Privacy-conscious student who prefers applying directly rather than appearing in discovery carousels.", "Summer 2027", "Chennai, IN",
                "Docker, Terraform, AWS, Python, Linux", "https://internow.io/resumes/vikram-rao.pdf", "Vikram_Rao_Resume.pdf", false);

        // 4. Internship Postings
        InternshipPosting p1 = createPosting(client1.getId(), "Apex Cloud Systems", "Backend Engineering Intern (Java / Spring Boot)",
                "Work with our core platform team to build high-throughput telemetry ingestion APIs, optimize MySQL query plans, and ship production microservices.",
                "Java, Spring Boot, MySQL, Docker", "6 Months", "HYBRID", "Bengaluru, IN", "₹45,000 / month", 45000, 3,
                "B.Tech / B.E. CS/IT students graduating 2026 or 2027 with strong DSA & REST API fundamentals.", "2027-01-31", "OPEN");

        InternshipPosting p2 = createPosting(client1.getId(), "Apex Cloud Systems", "Frontend & Design Systems Intern",
                "Craft fast, accessible dashboards for Kubernetes cluster observability using React, TypeScript, and Tailwind CSS.",
                "React, TypeScript, Tailwind CSS, Figma", "3 Months", "REMOTE", "Remote (India)", "₹35,000 / month", 35000, 2,
                "Portfolio with live React/TypeScript projects required.", "2027-01-20", "OPEN");

        InternshipPosting p3 = createPosting(client2.getId(), "Veloce AI Labs", "Applied ML & Evaluation Intern",
                "Design automated evaluation harnesses for multimodal agents, curate golden datasets, and collaborate with research scientists.",
                "Python, PyTorch, SQL, FastAPI", "6 Months", "REMOTE", "Remote (Global)", "$1,500 / month", 120000, 2,
                "Prior ML project or publication preferred.", "2027-02-15", "OPEN");

        InternshipPosting p4 = createPosting(client2.getId(), "Veloce AI Labs", "Full-Stack Product Engineering Intern",
                "Build customer-facing AI workflow builders end-to-end with React, TypeScript, and Java/Python services.",
                "React, TypeScript, Java, PostgreSQL", "4 Months", "ONSITE", "San Francisco / Hybrid", "$2,200 / month", 180000, 1,
                "Strong full-stack shipping velocity.", "2027-02-01", "OPEN");

        InternshipPosting p5 = createPosting(client3.getId(), "NovaFinTech", "Fintech Core Ledger Intern",
                "Assist in building reconciliation pipelines and real-time webhook processors for B2B payments.",
                "Java, Spring Boot, MySQL, Redis", "6 Months", "ONSITE", "Mumbai, IN", "₹40,000 / month", 40000, 2,
                "Final or pre-final year engineering students.", "2027-02-28", "UNDER_REVIEW");

        InternshipPosting p6 = createPosting(client1.getId(), "Apex Cloud Systems", "Developer Advocacy Intern (Draft)",
                "Write technical tutorials, sample apps, and host community workshops.",
                "Technical Writing, Docker, React", "3 Months", "REMOTE", "Remote", "₹25,000 / month", 25000, 1,
                "Active technical blog or GitHub portfolio.", "2027-03-10", "DRAFT");

        // 5. Applications
        Application a1 = new Application();
        a1.setPostingId(p1.getId());
        a1.setStudentUserId(s1.getId());
        a1.setStatus("INTERVIEW");
        a1.setCoverNote("Built PulseQueue in Java/Netty and excited to scale Apex Cloud telemetry APIs.");
        a1.setInterviewAt("2026-12-14 15:00 IST");
        a1.setInterviewLink("https://meet.internow.io/apex-ananya");
        appRepo.save(a1);

        Application a2 = new Application();
        a2.setPostingId(p2.getId());
        a2.setStudentUserId(s3.getId());
        a2.setStatus("SHORTLISTED");
        a2.setCoverNote("Creator of A11yKit UI with strong TypeScript & Tailwind CSS experience.");
        appRepo.save(a2);

        Application a3 = new Application();
        a3.setPostingId(p1.getId());
        a3.setStudentUserId(s5.getId());
        a3.setStatus("APPLIED");
        a3.setCoverNote("Spring Professional certified and built microservices at DTU.");
        appRepo.save(a3);

        Application a4 = new Application();
        a4.setPostingId(p3.getId());
        a4.setStudentUserId(s2.getId());
        a4.setStatus("SELECTED");
        a4.setCoverNote("Built EvalBench Open for automated RAG evaluation.");
        appRepo.save(a4);

        // 6. Invite
        StudentInvite inv = new StudentInvite();
        inv.setClientUserId(client1.getId());
        inv.setPostingId(p1.getId());
        inv.setStudentUserId(s4.getId());
        inv.setMessage("Hi Kabir, we were impressed by your ICPC rank and systems work. Would love to invite you to interview for our Backend Intern role.");
        inv.setStatus("PENDING");
        inviteRepo.save(inv);

        // 7. Notifications
        notifRepo.saveAll(List.of(
                createNotif(s1.getId(), "STATUS_CHANGE", "Interview Scheduled at Apex Cloud Systems",
                        "Your application for Backend Engineering Intern moved to Interview (2026-12-14 15:00 IST).", "/internships?tab=internships"),
                createNotif(s4.getId(), "INVITE", "New Internship Invite from Apex Cloud Systems",
                        "Apex Cloud Systems invited you to apply for Backend Engineering Intern.", "/internships?tab=internships"),
                createNotif(client1.getId(), "NEW_APPLICANT", "New Applicant: Diya Patel",
                        "Diya Patel applied for Backend Engineering Intern (Java / Spring Boot).", "/clients"),
                createNotif(admin.getId(), "ADMIN_UPDATE", "Pending Verifications",
                        "1 client (NovaFinTech), 1 posting, and 1 certificate await admin review.", "/admin")
        ));

        // 8. Company Content (Blogs, Research, Spotlight, Events, Announcements, Careers)
        createContent("BLOG", "Career Tips", "How to Structure Engineering Projects That Actually Get You Shortlisted",
                "5 min read", "Internow Editorial Team",
                "Recruiters spend less than 45 seconds scanning a student portfolio. Instead of listing ten toy clones, highlight two deep projects with measurable metrics, architecture diagrams, a clean README, and live deployment links. Explain the trade-offs you made—such as choosing MySQL indexing over in-memory caching—and link verified credentials where relevant.",
                null, "2026-12-01", "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80", true, "PUBLISHED", "5 min read");

        createContent("BLOG", "Internship Stories", "From Campus Hackathon to Production Deployments in 8 Weeks",
                "6 min read", "Ananya Sharma (IIT Delhi)",
                "During my summer internship, my first ticket wasn't a sandbox exercise—it was improving p99 latency on a live notification service. Having verified certificates and a documented distributed systems project helped my mentor trust me with real production ownership from week two.",
                null, "2026-11-22", "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80", true, "PUBLISHED", "6 min read");

        createContent("BLOG", "Product Updates", "Introducing Verified Credentials & Zero-Spam Privacy Controls",
                "4 min read", "Riya Kapoor (Product, Internow)",
                "Today we're rolling out two major trust upgrades: Admin-verified certificates and company verification badges to eliminate fake internship postings, alongside granular student privacy controls that keep phone numbers and emails hidden until a student applies or accepts an invite.",
                null, "2026-12-05", "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80", true, "PUBLISHED", "4 min read");

        createContent("RESEARCH", "Hiring & Talent Analytics", "Signal vs. Noise: Do Verified Skill Credentials Predict Internship Conversion?",
                "Internow Research Paper #2026-04", "Dr. Siddharth Rao & Internow Data Lab",
                "We analyzed 14,200 internship applications across 180 engineering teams to measure how verified project repositories and audited certificates impact interview-to-offer conversion. Candidates with at least two verified credentials and live project demos converted 2.4x faster with 38% fewer screening rounds.",
                "1. Rao, S. (2025). Credential Verification in Early-Career Hiring. Journal of Talent Systems.\n2. Chen, L. & Patel, A. (2026). Reducing Screening Bias via Structured Skill Signals. ACM Workforce Studies.\n3. Internow Platform Telemetry Dataset (Q1-Q3 2026).",
                "2026-11-18", null, true, "PUBLISHED", "18 pages • PDF");

        createContent("RESEARCH", "Trust & Safety", "Preventing Fraudulent Internship Listings Through Multi-Stage Verification",
                "Internow Whitepaper #2026-05", "Internow Trust & Safety Group",
                "Fake internship postings disproportionately target first-time student applicants. This paper outlines our three-tier verification pipeline—domain & corporate registration checks, pre-publish posting review, and contact-gating—resulting in a 99.4% reduction in reported spam.",
                "1. NIST Digital Identity Guidelines (SP 800-63).\n2. Internow Abuse Prevention Metrics Report (2026).",
                "2026-12-02", null, true, "PUBLISHED", "12 pages • PDF");

        createContent("SPOTLIGHT", "Student", "Ananya Sharma", "B.Tech CS, IIT Delhi • SIH Winner",
                "Ananya Sharma",
                "Featured for shipping an open-source Raft-based message broker and mentoring 40+ freshmen in systems programming.",
                null, "2026-12-01", "https://api.dicebear.com/9.x/notionists/svg?seed=Ananya", true, "PUBLISHED", "Published with written student consent");

        createContent("SPOTLIGHT", "Mentor", "Vikramaditya Sen", "Principal Architect, Apex Cloud Systems",
                "Vikramaditya Sen",
                "Featured for mentoring 18 Internow interns over the past 3 cohorts with an 88% full-time conversion rate.",
                null, "2026-11-25", "https://api.dicebear.com/9.x/notionists/svg?seed=Vikramaditya", true, "PUBLISHED", "Published with written mentor consent");

        createContent("SPOTLIGHT", "Industry", "Elena Rostova", "VP of Engineering, Veloce AI Labs",
                "Elena Rostova",
                "Featured for pioneering structured, paid 6-month AI research internships for undergraduate engineers.",
                null, "2026-11-15", "https://api.dicebear.com/9.x/notionists/svg?seed=Elena", true, "PUBLISHED", "Published with written executive consent");

        createContent("EVENT", "Webinar", "Live AMA: Cracking Backend & Systems Internships in 2027",
                "Dec 18, 2026 • 6:00 PM IST", "Apex Cloud & Internow",
                "Join engineering leads from Apex Cloud Systems for a live portfolio teardown and Q&A on Java, Spring Boot, and distributed systems interviews.",
                null, "2026-12-18", null, true, "PUBLISHED", "Online • Free RSVP");

        createContent("ANNOUNCEMENT", "Platform", "Spring 2027 Verified Internship Cohort Now Open",
                "Platform Announcement", "Internow Team",
                "Over 120 verified engineering and product teams are now actively reviewing Spring & Summer 2027 internship applications on Internow.",
                null, "2026-12-06", null, true, "PUBLISHED", "Cohort 2027");

        createContent("CAREER", "Engineering", "Full-Stack Product Engineer (Trust & Verification)",
                "Bengaluru / Remote • Full-Time", "Internow Core Team",
                "Help us build fraud-detection workflows, real-time messaging, and verification pipelines that protect millions of students.",
                null, "2026-12-01", null, true, "PUBLISHED", "₹22L–₹32L + Equity");
    }

    private UserAccount createUser(String email, String rawPass, String name, String role, String phone, String avatar) {
        UserAccount u = new UserAccount();
        u.setEmail(email);
        u.setPasswordHash(tokenService.hashPassword(rawPass));
        u.setFullName(name);
        u.setRole(role);
        u.setPhone(phone);
        u.setAvatarUrl(avatar);
        return userRepo.save(u);
    }

    private void createStudentProfile(Long userId, String headline, String college, String degree, String gradYear, String gpa,
                                      String bio, String availability, String location, String skills, String resumeUrl, String resumeName, boolean showInCarousel) {
        StudentProfile sp = new StudentProfile();
        sp.setUserId(userId);
        sp.setHeadline(headline);
        sp.setCollege(college);
        sp.setDegree(degree);
        sp.setGraduationYear(gradYear);
        sp.setGpa(gpa);
        sp.setBio(bio);
        sp.setAvailability(availability);
        sp.setLocation(location);
        sp.setSkills(skills);
        sp.setResumeUrl(resumeUrl);
        sp.setResumeName(resumeName);
        sp.setShowInCarousel(showInCarousel);
        studentRepo.save(sp);
    }

    private void addProject(Long studentUserId, String title, String desc, String stack, String github, String live) {
        StudentProject p = new StudentProject();
        p.setStudentUserId(studentUserId);
        p.setTitle(title);
        p.setDescription(desc);
        p.setTechStack(stack);
        p.setGithubUrl(github);
        p.setLiveUrl(live);
        projectRepo.save(p);
    }

    private void addCert(Long studentUserId, String name, String issuer, String date, String url, String status) {
        Certificate c = new Certificate();
        c.setStudentUserId(studentUserId);
        c.setName(name);
        c.setIssuer(issuer);
        c.setIssueDate(date);
        c.setFileOrVerifyUrl(url);
        c.setVerificationStatus(status);
        certRepo.save(c);
    }

    private void addAchievement(Long studentUserId, String category, String title, String org, String rank, String date, String link) {
        Achievement a = new Achievement();
        a.setStudentUserId(studentUserId);
        a.setCategory(category);
        a.setTitle(title);
        a.setOrganization(org);
        a.setRankOrOutcome(rank);
        a.setDate(date);
        a.setLink(link);
        achievementRepo.save(a);
    }

    private InternshipPosting createPosting(Long clientUserId, String companyName, String title, String desc, String skills,
                                            String duration, String workMode, String location, String stipend, int stipendNumeric,
                                            int openings, String eligibility, String deadline, String status) {
        InternshipPosting p = new InternshipPosting();
        p.setClientUserId(clientUserId);
        p.setCompanyName(companyName);
        p.setTitle(title);
        p.setDescription(desc);
        p.setSkills(skills);
        p.setDuration(duration);
        p.setWorkMode(workMode);
        p.setLocation(location);
        p.setStipend(stipend);
        p.setStipendNumeric(stipendNumeric);
        p.setOpenings(openings);
        p.setEligibility(eligibility);
        p.setDeadline(deadline);
        p.setStatus(status);
        return postingRepo.save(p);
    }

    private Notification createNotif(Long userId, String type, String title, String message, String link) {
        Notification n = new Notification();
        n.setUserId(userId);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setLink(link);
        n.setRead(false);
        return n;
    }

    private void createContent(String type, String category, String title, String subtitleOrRole, String author,
                               String body, String refs, String date, String imageUrl, boolean permission, String status, String extraMeta) {
        ContentItem item = new ContentItem();
        item.setType(type);
        item.setCategory(category);
        item.setTitle(title);
        item.setSubtitleOrRole(subtitleOrRole);
        item.setAuthor(author);
        item.setAbstractOrBody(body);
        item.setReferencesText(refs);
        item.setPublishedDate(date);
        item.setImageUrl(imageUrl);
        item.setPermissionGranted(permission);
        item.setStatus(status);
        item.setExtraMeta(extraMeta);
        contentRepo.save(item);
    }
}
