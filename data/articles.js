const articles = [
  {
    id: "safer-releases",
    category: "RELEASE ENGINEERING",
    title: "A deployment is a process, not a button",
    summary: "A few calm checks that make shipping changes to production more predictable.",
    date: "Field note 01",
    image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1100&q=85",
    imageAlt: "Code on a computer display",
    paragraphs: [
      "A reliable release starts well before the deploy command. Keep the change small, make the pipeline repeatable, and agree on what a healthy rollout looks like before traffic moves.",
      "For a service update, I like to check that the artifact is immutable, configuration is validated, and someone can explain the rollback path without opening a second tab. Those checks turn a stressful release window into a routine handoff.",
      "The goal is not to eliminate every surprise. It is to make the system observable enough that a surprise is spotted early and reversible without guesswork.",
    ],
  },
  {
    id: "kubernetes-signals",
    category: "KUBERNETES",
    title: "The first three signals I look for in a cluster",
    summary: "Start with workload health, resource pressure, and the events that explain what changed.",
    date: "Field note 02",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1100&q=85",
    imageAlt: "Server racks lit up in a data center",
    paragraphs: [
      "When an application feels unhealthy, I start at the workload rather than the dashboard. Pod readiness and restart counts tell me whether Kubernetes can keep the requested replicas available.",
      "Next I check resource pressure. CPU throttling, memory use, and pending pods often explain why a rollout is slow or why a service becomes uneven under load.",
      "Then I read the recent events. They provide useful context around scheduling, image pulls, and probes, and help connect a symptom to the change that caused it.",
    ],
  },
  {
    id: "useful-alerts",
    category: "OBSERVABILITY",
    title: "An alert should tell you what to do next",
    summary: "Less alert noise, more context, and a clear first action for whoever is on call.",
    date: "Field note 03",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1100&q=85",
    imageAlt: "Analytics charts on a desktop screen",
    paragraphs: [
      "A useful alert describes a user-visible symptom, not just a metric that crossed a line. The message should identify the affected service and link to the dashboard that gives the next piece of context.",
      "Thresholds are starting points, not permanent truths. Review them after incidents and quiet periods so the team can tune out noise without missing real degradation.",
      "I also like to include one safe first action. It might be checking recent deployments, comparing error rates, or following a runbook. That small bit of direction helps people respond clearly under pressure.",
    ],
  },
];

export default articles;