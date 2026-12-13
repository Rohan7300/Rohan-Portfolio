// Single source of truth. Edit this file to update the site and /api/profile.
const profile = {
  name: "Rohan Negi",
  role: "DevOps Engineer",
  focus: "Release management, Kubernetes and OpenShift",
  location: "Mohali, Punjab, India",
  email: "rohannegi8171@gmail.com",
  linkedin: "https://linkedin.com/in/rohannegi",
  summary:
    "DevOps engineer with 2.5+ years automating CI/CD pipelines, running containerized workloads on Kubernetes (EKS) and managing AWS and DigitalOcean infrastructure. I plan releases, coordinate deployment windows and design rollback strategies so production ships without downtime.",
  experience: [
    {
      company: "Macrew Technologies",
      title: "DevOps Engineer",
      start: "2026-03",
      end: "2026-08",
      place: "Mohali, India",
      points: [
        "Ran production workloads on DigitalOcean and Kubernetes (EKS): Deployments, Services, Ingress, ConfigMaps and Secrets.",
        "Automated deployments with custom Kubernetes manifests, cutting manual work and speeding up releases of web apps, including Flutter Web.",
        "Set up monitoring and logging across production and resolved alerts before they caused downtime.",
        "Coordinated release schedules and deployment windows across environments, reducing incidents from uncoordinated releases.",
      ],
    },
    {
      company: "Brucode Technologies Pvt. Ltd.",
      title: "DevOps Engineer",
      start: "2024-02",
      end: "2026-02",
      place: "Mohali, India",
      points: [
        "Built CI/CD workflows on GitLab Runners (Docker and Shell executors) deploying to AWS EC2 and Amazon EKS.",
        "Configured Route 53, Application Load Balancers, IAM policies and VPC networking.",
        "Monitored resource use with AWS CloudWatch to improve stability and response time.",
        "Planned release cycles with developers and tuned build steps, container configs and rollback procedures.",
      ],
    },
  ],
  skills: [
    { group: "Cloud", items: ["Amazon EC2", "Amazon S3", "Amazon EKS", "Amazon Route 53", "Application Load Balancer", "Amazon VPC", "AWS Identity and Access Management (IAM)", "DigitalOcean"] },
    { group: "Containers", items: ["Docker", "Kubernetes (EKS)", "Kubernetes manifests", "Docker Compose"] },
    { group: "CI/CD and releases", items: ["GitLab CI/CD", "GitHub Actions", "AWS CodeDeploy", "Release planning", "Rollback strategy"] },
    { group: "Scripting", items: ["Bash", "PowerShell", "YAML"] },
    { group: "Networking and security", items: ["Nginx", "Apache", "SSL/TLS", "DNS", "Security Groups", "Load balancers"] },
    { group: "Monitoring and admin", items: ["AWS CloudWatch", "Git", "GitHub", "GitLab", "Linux/Ubuntu", "Windows Server"] },
  ],
  education: [
    { school: "G.B. Pant Institute of Engineering and Technology", degree: "Master of Computer Applications", years: "2021 – 2023" },
    { school: "H.N.B. Garhwal University", degree: "B.Sc.", years: "2018 – 2021" },
  ],
};

export default profile;
