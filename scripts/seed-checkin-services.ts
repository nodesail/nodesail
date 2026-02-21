import { PrismaClient } from '../generated/business-client';

const prisma = new PrismaClient();

const services = [
  {
    title: 'Server Setup and Configuration',
    description: 'Complete server provisioning across AWS, Google Cloud, DigitalOcean, and other cloud providers. We configure your servers with optimal security settings, performance tuning, and automated backup systems to ensure your infrastructure runs smoothly from day one.'
  },
  {
    title: 'CI/CD Pipeline Implementation',
    description: 'Automated deployment pipelines using GitHub Actions, GitLab CI, Jenkins, or CircleCI. We set up continuous integration and deployment workflows that automatically test and deploy your code changes, reducing manual work and deployment errors.'
  },
  {
    title: 'Monitoring and Alerting',
    description: 'Real-time monitoring with Prometheus, Grafana, and custom dashboards. Get instant alerts for system issues, performance degradation, or security threats before they impact your users. We provide comprehensive visibility into your infrastructure health.'
  },
  {
    title: 'Security Hardening',
    description: 'Comprehensive security implementation including firewall configuration, SSL/TLS setup, intrusion detection, regular security audits, and compliance with industry standards. We protect your infrastructure from vulnerabilities and cyber threats.'
  },
  {
    title: 'Performance Optimization',
    description: 'Database query optimization, caching strategies, load balancing, and auto-scaling configurations to ensure your applications handle traffic spikes efficiently. We analyze and improve every aspect of your application performance.'
  },
  {
    title: 'Container Orchestration',
    description: 'Docker containerization and Kubernetes orchestration for scalable, portable applications. We manage container deployments, scaling, service discovery, and ensure your containerized applications run reliably in production.'
  },
  {
    title: 'High-Performance Web Hosting',
    description: 'Lightning-fast NVMe SSD storage with RAID configurations for maximum speed and reliability. Your websites and applications load faster, improving user experience and SEO rankings. We provide 99.9% uptime guarantee with redundant systems.'
  },
  {
    title: 'SSL Certificate Management',
    description: 'Automatic SSL certificate installation and renewal using Let\'s Encrypt or commercial certificates. Secure your website with HTTPS encryption at no additional cost, building trust with your visitors and improving search rankings.'
  },
  {
    title: 'Backup and Recovery',
    description: 'Automated daily backups with 30-day retention and one-click restore functionality. We ensure you can recover your data quickly in case of any issues, with multiple backup locations for redundancy.'
  },
  {
    title: 'DDoS Protection',
    description: 'Advanced DDoS mitigation and web application firewall (WAF) to protect your website from malicious attacks and ensure continuous availability. We monitor and block suspicious traffic in real-time.'
  },
  {
    title: '24/7 Technical Support',
    description: 'Round-the-clock expert support via email, chat, and phone. Our team is always available to help you resolve any technical issues quickly, ensuring minimal downtime for your business.'
  },
  {
    title: 'Python Web Development',
    description: 'Build robust web applications using Django for full-featured projects, Flask for lightweight APIs, or FastAPI for high-performance asynchronous applications. Perfect for data-driven applications and machine learning integrations.'
  },
  {
    title: 'Node.js Development',
    description: 'Create scalable real-time applications with Express.js for flexibility, or NestJS for enterprise-grade architecture. Ideal for chat applications, streaming services, microservices, and APIs that require high concurrency.'
  },
  {
    title: 'PHP Development',
    description: 'Develop powerful web applications with Laravel framework or custom WordPress solutions. We build everything from e-commerce platforms to content management systems with modern PHP best practices.'
  },
  {
    title: 'RESTful & GraphQL API Development',
    description: 'Design and implement secure, well-documented APIs for seamless integration with mobile apps, third-party services, and frontend applications. Support for both REST and GraphQL architectures with proper authentication and rate limiting.'
  },
  {
    title: 'Database Design and Optimization',
    description: 'Expert database architecture using PostgreSQL, MySQL, MongoDB, or Redis. We design efficient schemas, optimize queries, implement caching strategies, and ensure data integrity for maximum performance and scalability.'
  },
  {
    title: 'Responsive Frontend Development',
    description: 'Modern, responsive user interfaces built with React, Vue.js, or Next.js. We create intuitive, accessible designs that work perfectly on all devices and screen sizes, following the latest web standards.'
  },
  {
    title: 'E-commerce Development',
    description: 'Complete e-commerce solutions with shopping cart, payment gateway integration, inventory management, and order processing. We build custom online stores using WooCommerce, Shopify, or custom platforms.'
  },
  {
    title: 'Content Management Systems',
    description: 'Custom CMS development or WordPress customization for easy content management. We create user-friendly admin panels that allow you to update your website content without technical knowledge.'
  },
  {
    title: 'Custom Chatbot Development',
    description: 'Build intelligent chatbots for websites, WhatsApp, Telegram, Facebook Messenger, and other platforms. Our chatbots handle customer inquiries, provide product recommendations, and automate support tasks 24/7.'
  },
  {
    title: 'AI Workflow Automation',
    description: 'Automate repetitive business processes using AI-powered workflows. From document processing to data entry, we help you reduce manual work and increase efficiency with intelligent automation.'
  },
  {
    title: 'Natural Language Processing',
    description: 'Implement advanced NLP capabilities to understand customer intent, sentiment analysis, language translation, and text classification. Make your applications understand and respond to human language naturally.'
  },
  {
    title: 'AI System Integration',
    description: 'Seamlessly integrate AI solutions with your existing CRM, helpdesk, e-commerce platform, or business tools. We ensure smooth data flow and unified customer experiences across all systems.'
  },
  {
    title: 'Machine Learning Model Training',
    description: 'Train custom machine learning models on your specific data or fine-tune existing models for better accuracy. We work with GPT, BERT, and other state-of-the-art AI models for various use cases.'
  },
  {
    title: 'AI Analytics and Insights',
    description: 'Track AI system performance, user interactions, and conversation patterns. Get actionable insights to continuously improve your AI systems and customer satisfaction with detailed analytics dashboards.'
  },
  {
    title: 'Instagram Growth Campaigns',
    description: 'Targeted follower acquisition through strategic hashtag use, engaging content, story campaigns, and community interaction. We help you build an authentic Instagram presence that converts followers into customers.'
  },
  {
    title: 'Facebook Page Management',
    description: 'Complete Facebook page management including content creation, community engagement, group management, and Facebook Ads integration. Build a loyal community around your brand with consistent posting and interaction.'
  },
  {
    title: 'YouTube Channel Optimization',
    description: 'Optimize your YouTube channel for maximum visibility with SEO-friendly titles, descriptions, tags, and thumbnails. We help increase views, watch time, and subscriber growth through proven strategies.'
  },
  {
    title: 'Content Strategy Development',
    description: 'Create a comprehensive content calendar aligned with your brand voice and business goals. We plan, create, and schedule content that engages your audience and drives results across all platforms.'
  },
  {
    title: 'Hashtag Research and Trend Analysis',
    description: 'Identify trending hashtags and topics in your niche. We research and implement hashtag strategies that increase your content\'s discoverability and reach to the right audience.'
  },
  {
    title: 'Social Media Analytics',
    description: 'Detailed monthly reports showing follower growth, engagement rates, reach, and ROI. We track key metrics and adjust strategies based on data-driven insights to maximize your social media performance.'
  },
  {
    title: 'Google Ads Management',
    description: 'Comprehensive Google Ads campaign management including Search, Display, Shopping, and Video ads. We create data-driven strategies that target the right audience at the right time for maximum ROI.'
  },
  {
    title: 'Facebook Ads Management',
    description: 'Expert Facebook and Instagram advertising campaigns with advanced targeting, creative optimization, and conversion tracking. We maximize your ad spend efficiency and drive qualified leads to your business.'
  },
  {
    title: 'Ad Creative Development',
    description: 'Professional ad copywriting and visual design that captures attention and drives action. We create multiple ad variations for testing and optimization to find the best performing creatives.'
  },
  {
    title: 'Advanced Audience Targeting',
    description: 'Advanced audience segmentation using demographics, interests, behaviors, and custom audiences. We use lookalike audiences and retargeting to reach your ideal customers and improve conversion rates.'
  },
  {
    title: 'A/B Testing and Optimization',
    description: 'Systematic testing of ad creatives, headlines, descriptions, landing pages, and audience segments. We continuously test and optimize to improve campaign performance and reduce cost per acquisition.'
  },
  {
    title: 'Conversion Tracking Setup',
    description: 'Implement comprehensive conversion tracking using Google Analytics, Facebook Pixel, and custom tracking solutions. We ensure accurate attribution and provide detailed insights into your marketing funnel.'
  },
  {
    title: 'Technical SEO Audit',
    description: 'In-depth analysis of your website\'s technical health including site speed, mobile-friendliness, crawlability, indexation issues, and structured data. We identify and fix technical issues that prevent search engines from properly indexing your site.'
  },
  {
    title: 'On-Page SEO Optimization',
    description: 'Optimize title tags, meta descriptions, header tags, content structure, internal linking, and image alt text. We ensure every page is optimized for target keywords while maintaining readability and user experience.'
  },
  {
    title: 'Google My Business Setup',
    description: 'Complete Google My Business profile setup and optimization including business information, photos, posts, and review management. Get your business visible in Google Maps and local search results.'
  },
  {
    title: 'Local SEO Services',
    description: 'Dominate local search results with location-specific optimization, local citations, NAP consistency, and local link building. Perfect for businesses serving specific geographic areas and wanting to attract local customers.'
  },
  {
    title: 'Keyword Research and Analysis',
    description: 'Comprehensive keyword research to identify high-value search terms your target audience uses. We analyze search volume, competition, and user intent to target the right keywords for your business.'
  },
  {
    title: 'Link Building Services',
    description: 'Ethical white-hat link building strategies to increase your domain authority. We acquire high-quality backlinks from relevant, authoritative websites in your industry through content marketing and outreach.'
  },
  {
    title: 'SEO Content Writing',
    description: 'Professional SEO-optimized content creation for blogs, articles, product descriptions, and landing pages. We write engaging content that ranks well in search engines and converts visitors into customers.'
  },
  {
    title: 'Network Design and Architecture',
    description: 'Custom network design tailored to your business needs including LAN/WAN setup, network topology planning, IP addressing schemes, and scalability considerations. We create efficient network architectures that support current and future growth.'
  },
  {
    title: 'Network Infrastructure Setup',
    description: 'Complete installation and configuration of routers, switches, firewalls, access points, and other network equipment. We handle cabling, rack mounting, and physical infrastructure setup for optimal performance.'
  },
  {
    title: 'Network Security Implementation',
    description: 'Comprehensive network security including firewall configuration, VPN setup, intrusion detection/prevention systems, network segmentation, and access control. We protect your network from unauthorized access and cyber threats.'
  },
  {
    title: 'Network Monitoring and Management',
    description: 'Proactive network monitoring with real-time alerts for performance issues, bandwidth utilization, and security threats. We provide 24/7 monitoring to ensure your network runs smoothly and efficiently.'
  },
  {
    title: 'Network Troubleshooting',
    description: 'Expert troubleshooting for network connectivity issues, performance problems, and configuration errors. Our engineers quickly diagnose and resolve network problems to minimize downtime and business disruption.'
  },
  {
    title: 'Network Performance Optimization',
    description: 'Performance tuning and optimization including bandwidth management, QoS configuration, load balancing, and traffic analysis. We ensure your network delivers optimal performance for critical applications.'
  },
  {
    title: 'VPN Setup and Configuration',
    description: 'Secure VPN implementation for remote access and site-to-site connectivity. We configure VPN solutions that allow your team to work securely from anywhere while maintaining network security.'
  },
  {
    title: 'WiFi Network Setup',
    description: 'Professional WiFi network design and installation with optimal coverage, security, and performance. We configure enterprise-grade wireless networks with multiple access points and seamless roaming.'
  },
  {
    title: 'Cloud Migration Services',
    description: 'Seamless migration of your applications and data to AWS, Google Cloud, Azure, or other cloud platforms. We plan and execute migrations with minimal downtime and ensure optimal cloud architecture.'
  },
  {
    title: 'Cloud Infrastructure Management',
    description: 'Ongoing management and optimization of your cloud infrastructure. We handle resource provisioning, cost optimization, security updates, and performance monitoring to ensure efficient cloud operations.'
  },
  {
    title: 'Disaster Recovery Planning',
    description: 'Comprehensive disaster recovery and business continuity planning. We design and implement backup strategies, failover systems, and recovery procedures to protect your business from data loss and downtime.'
  },
  {
    title: 'Email Hosting and Management',
    description: 'Professional email hosting with custom domain, spam filtering, and webmail access. We provide reliable email services with high deliverability and security features to protect your business communications.'
  },
  {
    title: 'Domain Registration and Management',
    description: 'Domain registration, transfer, and DNS management services. We help you secure the perfect domain name for your business and manage all DNS configurations for optimal performance.'
  },
  {
    title: 'Load Balancing Solutions',
    description: 'Implement load balancing to distribute traffic across multiple servers for improved performance and reliability. We configure hardware or software load balancers to ensure high availability of your applications.'
  },
  {
    title: 'CDN Setup and Configuration',
    description: 'Content Delivery Network setup to accelerate your website globally. We configure CDN services like Cloudflare, AWS CloudFront, or Akamai to reduce latency and improve user experience worldwide.'
  },
  {
    title: 'Mobile App Development',
    description: 'Native and cross-platform mobile app development for iOS and Android. We build feature-rich mobile applications using React Native, Flutter, or native technologies tailored to your business needs.'
  },
  {
    title: 'Third-Party API Integration',
    description: 'Integration with payment gateways, shipping providers, CRM systems, marketing tools, and other third-party services. We connect your applications with external APIs for enhanced functionality.'
  },
  {
    title: 'Payment Gateway Integration',
    description: 'Secure payment processing integration with Stripe, PayPal, Square, and other payment providers. We implement PCI-compliant payment solutions for safe and reliable online transactions.'
  },
  {
    title: 'CRM Integration',
    description: 'Integration with Salesforce, HubSpot, Zoho, and other CRM platforms. We connect your website and applications with your CRM for seamless lead management and customer relationship tracking.'
  },
  {
    title: 'Marketing Automation Setup',
    description: 'Implementation of marketing automation tools like Mailchimp, ActiveCampaign, or HubSpot. We set up automated email campaigns, lead nurturing workflows, and customer segmentation for effective marketing.'
  },
  {
    title: 'Analytics and Tracking Setup',
    description: 'Comprehensive analytics implementation with Google Analytics, Google Tag Manager, and custom tracking. We set up conversion tracking, event tracking, and custom reports for data-driven decision making.'
  },
  {
    title: 'Security Audit and Penetration Testing',
    description: 'Comprehensive security assessment to identify vulnerabilities in your applications and infrastructure. We perform penetration testing and provide detailed reports with remediation recommendations.'
  },
  {
    title: 'Compliance Consulting',
    description: 'GDPR, HIPAA, PCI-DSS, and other compliance consulting services. We help you understand and implement necessary security measures and documentation to meet regulatory requirements.'
  },
  {
    title: 'Code Review and Optimization',
    description: 'Professional code review to identify bugs, security issues, and performance bottlenecks. We provide detailed feedback and recommendations to improve code quality and maintainability.'
  },
  {
    title: 'Legacy System Modernization',
    description: 'Modernize outdated applications and systems with current technologies. We refactor legacy code, migrate to modern frameworks, and improve architecture while maintaining business continuity.'
  },
  {
    title: 'DevOps Consulting',
    description: 'Strategic DevOps consulting to improve your development and deployment processes. We assess your current workflows and implement best practices for automation, collaboration, and continuous delivery.'
  },
  {
    title: 'Technical Training and Workshops',
    description: 'Customized training sessions for your team on various technologies, tools, and best practices. We provide hands-on workshops to upskill your developers and IT staff.'
  }
];

async function main() {
  console.log('Starting to seed check-in services...');

  for (let i = 0; i < services.length; i++) {
    const service = services[i];
    await prisma.checkInService.create({
      data: {
        title: service.title,
        description: service.description,
        order: i + 1,
      },
    });
    console.log(`Created: ${service.title}`);
  }

  console.log(`Successfully seeded ${services.length} check-in services!`);
}

main()
  .catch((e) => {
    console.error('Error seeding check-in services:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
