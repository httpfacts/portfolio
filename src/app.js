"use strict";
const $ = (q, r = document) => r.querySelector(q),
  $$ = (q, r = document) => [...r.querySelectorAll(q)];
const email = "shuklaanjali059@gmail.com";
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(email);
    toast("Email copied");
  } catch {
    const t = document.createElement("textarea");
    t.value = email;
    document.body.append(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    toast(ok ? "Email copied" : email);
  }
}
$$(".copy").forEach((b) => b.addEventListener("click", copyEmail));
const updateClock = () => {
  $("#clock").textContent =
    "· " +
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date()) +
    " IST";
};
updateClock();
setInterval(updateClock, 15000);
const modes = {
  cloud: {
    title: "01 / CLOUD INFRASTRUCTURE",
    heading: "Make infrastructure dependable.",
    copy: "I've built AWS labs around networks, compute, load balancing and data resilience: VPCs, private/public subnets, ALB and EC2 Auto Scaling, RDS Multi-AZ, and site-to-site VPNs.",
    chips: ["AWS", "Linux", "VPC", "EC2", "CloudWatch"],
    nodes: ["Traffic", "ALB", ["EC2", "EC2", "EC2"], "RDS"],
  },
  devops: {
    title: "02 / DELIVERY AUTOMATION",
    heading: "Ship with confidence.",
    copy: "I containerized and deployed NEXUS on AWS EC2 using Docker Compose and Nginx. I'm building hands-on experience in GitHub Actions, deployment automation, Linux troubleshooting and container orchestration.",
    chips: ["Docker", "Git", "GitHub Actions", "Nginx", "Kubernetes"],
    nodes: ["Commit", "CI", ["Build", "Test", "Image"], "Deploy"],
  },
  ai: {
    title: "03 / INTELLIGENT GOVERNANCE",
    heading: "Automate with boundaries.",
    copy: "NEXUS combines AI-generated remediation suggestions with a readable policy classifier. Routine fixes can be eligible for automated PRs while sensitive workflow changes are routed to humans.",
    chips: ["NEXUS", "Gemini", "GitHub MCP", "Policy YAML", "Node.js"],
    nodes: ["Failure", "Policy", ["Safe", "Review", "Audit"], "PR"],
  },
};
function selectMode(key, notify = true) {
  const d = modes[key];
  if (!d) return;
  window.addEventListener("engine:select", (e) => selectMode(e.detail, false));
  $$(".layer-tab").forEach((b) => {
    const match = b.dataset.mode === key;
    b.classList.toggle("selected", match);
    b.setAttribute("aria-selected", String(match));
  });
  $("#layerKicker").textContent = d.title;
  $("#layerHeading").textContent = d.heading;
  $("#layerCopy").textContent = d.copy;
  $("#layerChips").innerHTML = d.chips
    .map((c) => "<span>" + c + "</span>")
    .join("");
  const art = $("#layerArt");
  art.className = "layer-art " + key;
  art.innerHTML =
    '<div class="cloud-graphic">' +
    d.nodes
      .map((n) =>
        Array.isArray(n)
          ? '<div class="g-stack">' +
            n.map((a) => "<div>" + a + "</div>").join("") +
            "</div>"
          : '<div class="g-node">' + n + "</div>",
      )
      .join('<div class="g-line"></div>') +
    "</div>";
  if (notify)
    window.dispatchEvent(new CustomEvent("portfolio:mode", { detail: key }));
}
$$(".layer-tab").forEach((b) => {
  b.addEventListener("click", () => selectMode(b.dataset.mode));
  b.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const tabs = $$(".layer-tab"),
      i = tabs.indexOf(b),
      next = tabs[(i + (e.key === "ArrowRight" ? 1 : 2)) % 3];
    next.focus();
    selectMode(next.dataset.mode);
  });
});
const demo = $("#demoDialog"),
  command = $("#commandDialog");
$("#openDemo").addEventListener("click", () => demo.showModal());
$$("[data-close]").forEach((b) =>
  b.addEventListener("click", () =>
    document.getElementById(b.dataset.close).close(),
  ),
);
[demo, command].forEach((d) =>
  d.addEventListener("click", (e) => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  }),
);
let sequence = 0;
demo.addEventListener("close", () => {
  sequence++;
  $("#runNexus").disabled = false;
});
$("#runNexus").addEventListener("click", async () => {
  const seq = ++sequence,
    b = $("#runNexus"),
    log = $("#nexusLog"),
    verdict = $("#nexusVerdict"),
    value = $("#failure").value,
    safe = value === "test";
  const file = safe
    ? "src/order.test.js"
    : value === "workflow"
      ? ".github/workflows/deploy.yml"
      : "config/secrets.env";
  b.disabled = true;
  verdict.className = "verdict";
  verdict.textContent = "ANALYZING…";
  log.textContent = "";
  const logs = [
    "[ci] Failure received",
    "[analysis] Proposed fix: " + file,
    "[policy] Classifying change",
    safe
      ? "[policy] Data-plane · low risk"
      : "[policy] Control-plane · high risk",
    safe
      ? "[simulation] Eligible to open PR"
      : "[simulation] Automatic change blocked; human review",
  ];
  for (const line of logs) {
    if (seq !== sequence || !demo.open) return;
    log.textContent += line + "\n";
    await new Promise((r) => setTimeout(r, 300));
  }
  if (seq !== sequence || !demo.open) return;
  verdict.className = "verdict " + (safe ? "safe" : "unsafe");
  verdict.textContent = safe
    ? "LOW RISK · AUTO-PR ELIGIBLE"
    : "HIGH RISK · HUMAN REVIEW";
  b.disabled = false;
});
const input = $("#commandInput"),
  list = $("#commandList"),
  out = $("#commandOutput");
let shown = [],
  active = 0;
const jump = (id) => {
  command.close();
  document.getElementById(id).scrollIntoView({ behavior: "smooth" });
};
const commands = [
  ["Explore the engine", "engine", () => jump("engine")],
  ["NEXUS project", "projects", () => jump("nexus")],
  [
    "Open NEXUS simulator",
    "demo",
    () => {
      command.close();
      demo.showModal();
    },
  ],
  ["AWS labs", "labs", () => jump("fieldwork")],
  ["Credentials", "certifications", () => jump("credentials")],
  ["About Anjali", "about", () => jump("about")],
  ["Contact", "contact", () => jump("contact")],
  [
    "Copy email",
    "email",
    () => {
      command.close();
      copyEmail();
    },
  ],
  [
    "Download résumé",
    "resume",
    () => {
      command.close();
      document.querySelector("a[download]").click();
    },
  ],
  [
    "whoami",
    "terminal",
    "anjali.shukla\nCloud & DevOps Engineer\nAWS Certified Cloud Practitioner · AWS Certified AI Practitioner\nMumbai, India · AI-assisted automation",
  ],
  [
    "certs",
    "terminal",
    "AWS Certified Cloud Practitioner\nAWS Certified AI Practitioner\nOracle Cloud Infrastructure Foundations\nGoogle Cloud Associate Cloud Engineer",
  ],
  [
    "projects",
    "terminal",
    "NEXUS — AI-assisted CI/CD governance\nReact · Node.js · Docker · AWS EC2",
  ],
  [
    "stack",
    "terminal",
    "AWS, Linux, Docker, GitHub Actions, Python, Bash\nDeepening: Kubernetes, infrastructure as code, observability",
  ],
];
function execute(c) {
  if (!c) return;
  if (typeof c[2] === "function") c[2]();
  else {
    out.hidden = false;
    out.textContent = "$ " + c[0] + "\n" + c[2];
  }
}
function render() {
  const q = input.value.trim().toLowerCase();
  shown = commands.filter((c) => (c[0] + " " + c[1]).toLowerCase().includes(q));
  active = Math.min(active, Math.max(0, shown.length - 1));
  list.replaceChildren();
  if (!shown.length) {
    list.textContent = "No matching commands";
    return;
  }
  shown.forEach((c, i) => {
    const b = document.createElement("button");
    b.className = "command-item" + (i === active ? " selected" : "");
    let title = document.createElement("span"),
      hint = document.createElement("span");
    title.textContent = c[0];
    hint.textContent = c[1];
    b.append(title, hint);
    b.addEventListener("click", () => execute(c));
    list.append(b);
  });
}
function openCommands() {
  if (demo.open) demo.close();
  if (command.open) return;
  input.value = "";
  out.hidden = true;
  active = 0;
  render();
  command.showModal();
  input.focus();
}
$("#openCommand").addEventListener("click", openCommands);
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    command.open ? command.close() : openCommands();
  }
});
input.addEventListener("input", () => {
  active = 0;
  out.hidden = true;
  render();
});
input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (shown.length) {
      active =
        (active + (e.key === "ArrowDown" ? 1 : -1) + shown.length) %
        shown.length;
      render();
      list.querySelector(".selected")?.scrollIntoView({ block: "nearest" });
    }
  } else if (e.key === "Enter") {
    e.preventDefault();
    let exact = shown.find(
      (c) =>
        typeof c[2] === "string" && c[0] === input.value.trim().toLowerCase(),
    );
    execute(exact || shown[active]);
  }
});
