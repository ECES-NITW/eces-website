import type { Article } from "./articles";

// Verified, dated editorial picks. Used only to supplement sparse or unavailable live feeds.
// Dates and links are the original publication's; summaries are written for ECES readers.
export const curatedArticles: Omit<Article, "id">[] = [
  {
    title: "Build Your Next AI Project Using Open Models on NVIDIA Jetson",
    summary: "Four edge AI projects combine open models with Jetson hardware for camera-based understanding, conversational robots, robot learning and video analysis.",
    url: "https://developer.nvidia.com/blog/build-your-next-ai-project-using-open-models-on-nvidia-jetson/",
    cover: null, author: "NVIDIA Technical Blog", date: "2026-12-16", readingTime: 11, tags: ["NVIDIA Technical Blog", "Embedded", "AI", "Robotics", "IoT"],
  },
  {
    title: "Chip Industry Technical Paper Roundup: Dec. 15",
    summary: "Recent semiconductor research spans gain-cell memory for LLM inference, high-bandwidth memory systems, wafer-scale RTL simulation and microLED chiplet integration.",
    url: "https://semiengineering.com/chip-industry-technical-paper-roundup-dec-15/",
    cover: null, author: "Semiconductor Engineering", date: "2026-12-15", readingTime: 3, tags: ["Semiconductor Engineering", "VLSI", "AI hardware"],
  },
  {
    title: "New Approaches Open The Door To Mass-Market Chiplets",
    summary: "Packaging innovations and standardized die-to-die interfaces are enabling reusable chiplets, while verification, interoperability and reliability remain key engineering challenges.",
    url: "https://semiengineering.com/new-approaches-open-the-door-to-mass-market-chiplets/",
    cover: null, author: "Semiconductor Engineering", date: "2026-12-14", readingTime: 6, tags: ["Semiconductor Engineering", "VLSI", "Electronics"],
  },
  {
    title: "Reasoning system guides LLMs to choose the best problem-solving strategy",
    summary: "AlgoPilot directs language models toward suitable computational methods, including optimization solvers, for complex tasks that require more than text-based reasoning.",
    url: "https://news.mit.edu/2026/reasoning-system-guides-llms-choose-best-problem-solving-strategy-1210",
    cover: null, author: "MIT News", date: "2026-12-10", readingTime: 5, tags: ["MIT News", "AI", "Machine learning"],
  },
  {
    title: "Training the next Olmo with Google Cloud TPUs",
    summary: "Ai2 and Google Cloud are investigating the next generation of open models and the infrastructure that supports their pretraining, including TPU-based training runs.",
    url: "https://huggingface.co/blog/allenai/google-cloud-neurips",
    cover: null, author: "Ai2 / Hugging Face", date: "2026-12-10", readingTime: 4, tags: ["Hugging Face", "AI", "Accelerators"],
  },
  {
    title: "A new protocol “purifies” qubits to preserve their fragile states",
    summary: "MIT researchers tested a technique for reducing noise in quantum states on actual quantum processors, addressing a barrier to reliable quantum computation.",
    url: "https://news.mit.edu/index.php/2026/new-protocol-purifies-qubits-to-preserve-their-fragile-states-1209",
    cover: null, author: "MIT News", date: "2026-12-09", readingTime: 5, tags: ["MIT News", "Quantum", "Electronics"],
  },
  {
    title: "Quantum computing startup AnharmoniQ wins 2026 PITCH.nano competition",
    summary: "The MIT spinout is working toward an integrated analog readout processor that could simplify the discrete hardware used to measure superconducting qubits.",
    url: "https://news.mit.edu/2026/anharmoniq-wins-pitchnano-competition-1207",
    cover: null, author: "MIT News", date: "2026-12-07", readingTime: 4, tags: ["MIT News", "Quantum", "Analog circuits"],
  },
  {
    title: "A new form of memory helps robots learn complex skills",
    summary: "A lightweight workspace memory taught by vision-language models helps robots react to changes in their surroundings and retain task-relevant spatial information.",
    url: "https://news.mit.edu/2026/new-form-memory-helps-robots-learn-complex-skills-1201",
    cover: null, author: "MIT CSAIL", date: "2026-12-01", readingTime: 5, tags: ["MIT News", "Robotics", "AI"],
  },
  {
    title: "New study improves error correction in quantum systems",
    summary: "The SOGRAND decoding approach draws on ideas from communications and error correction to improve how errors are handled in quantum computations.",
    url: "https://news.mit.edu/2026/new-study-improves-error-correction-in-quantum-systems-1201",
    cover: null, author: "MIT News", date: "2026-12-01", readingTime: 5, tags: ["MIT News", "Quantum", "Communication"],
  },
];
