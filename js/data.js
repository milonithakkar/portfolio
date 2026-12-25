// ============================================================
// Content data — sourced from Miloni's University Resume + CV
// ============================================================

// Layer stack shown in the hero portrait (top -> bottom, matches the artwork)
const LAYERS = [
  { key: "ai", label: "AI / ML", sub: "Learning · Intelligence", color: "#8b6bf0" },
  { key: "sde", label: "Software Eng.", sub: "Code · Engineering", color: "#4d7cf0" },
  { key: "systems", label: "Systems", sub: "Architecture · Performance", color: "#17c9c0" },
  { key: "cybersec", label: "Cybersecurity", sub: "Security · Resilience", color: "#3ecf6a" },
  { key: "db", label: "Databases", sub: "Storage · Optimization", color: "#e0c23e" },
  { key: "hw", label: "Embedded / Hardware", sub: "FPGA · Silicon", color: "#f0913e" },
  { key: "mlops", label: "MLOps & Research", sub: "Deployment · Innovation", color: "#f05fa0" }
];

const STATS = [
  { num: "8.65", label: "CPI / 10" },
  { num: "99.88%", label: "JEE Main Percentile" },
  { num: "2427", label: "JEE Advanced AIR" },
  { num: "7+", label: "Projects Built" }
];

const PROJECTS = [
  {
    flagship: true,
    tags: ["Python", "OpenVINO", "Intel NPU", "TPM 2.0"],
    title: "TrustGate: Real-Time Cyber-Physical Attack Detection",
    meta: "Intel Embedded Systems Design Challenge (ESDC) Cup 2026, IIT Gandhinagar · Apr '26 – Jul '26",
    desc: "Co-designed a dual-stream BiLSTM with cross-modal attention across 90 fused network & physical sensor features — 0.96 AUC (+0.22 over baseline). Cut false alarm rate to 2.97%, beating 3 classical baselines. Quantized to 2.2MB with sub-2ms inference via OpenVINO FP16 for real-time edge deployment. Selected to represent IIT Gandhinagar at the Intel Embedded Challenge China Cup 2026.",
    link: "https://github.com/milonithakkar",
    linkLabel: "GH"
  },
  {
    tags: ["Python", "Optuna", "hnswlib"],
    title: "Learned Graph Construction for HNSW",
    meta: "Prof. Anirban Dasgupta, IIT Gandhinagar · Mar – Apr '26",
    desc: "Two-level learning framework on HNSW for ANN search. Bayesian optimization (TPE via Optuna, 60 trials) improved recall-QPS AUC from 0.9850 → 0.9908. Achieved a 69× speedup — full-scale build time cut from 27+ hours to 24 minutes on 60K vectors.",
    link: "https://github.com/milonithakkar/HNSW",
    linkLabel: "GH"
  },
  {
    tags: ["Python", "SQLite", "MongoDB", "FastAPI", "Flask"],
    title: "Hybrid Database Framework",
    meta: "Prof. Yogesh Meena, IIT Gandhinagar · Jan – Apr '26",
    desc: "Metadata-driven abstraction layer routing queries across heterogeneous backends (SQLite & MongoDB) with a custom Two-Phase Commit protocol guaranteeing cross-database atomicity — verified via a Flask + SocketIO dashboard.",
    link: "https://github.com/milonithakkar/DBMS-Project",
    linkLabel: "GH"
  },
  {
    tags: ["Verilog", "ZYNQ-7000", "Basys3"],
    title: "Hardware CNN Accelerator for Secure IoT Devices",
    meta: "Prof. Joycee Mekie, IIT Gandhinagar · Jan '26 – Ongoing",
    desc: "End-to-end FCNN on Basys3 & Nexys 4 DDR FPGAs for on-chip MNIST digit classification. Developing a CNN pipeline on ZYNQ-7000 SOC targeting secure embedded inference via ARM–FPGA co-design.",
    link: "https://github.com/milonithakkar/Hardware-CNN",
    linkLabel: "GH"
  },
  {
    tags: ["Python", "Scikit-learn", "Docker", "Streamlit"],
    title: "MLOps Pipeline: Rent Prediction Engine",
    meta: "Personal Project · Apr '26",
    desc: "Complete MLOps pipeline comparing three hyperparameter optimization strategies (Grid Search, Random Search, Bayesian/Optuna) over 60 trials each for a Random Forest rent predictor across 4 Indian cities. Containerized with Docker and deployed to Hugging Face Spaces.",
    link: "https://github.com/milonithakkar",
    linkLabel: "GH",
    demo: "https://huggingface.co/spaces/vedantb7/PropTech",
    demoLabel: "Demo"
  },
  {
    tags: ["Verilog", "Nexys 4 DDR", "Basys3"],
    title: "Image Processing Pipeline on FPGA",
    meta: "Prof. Joycee Mekie, IIT Gandhinagar · Dec '25",
    desc: "End-to-end image enhancement pipeline in Verilog for 128×128 grayscale images — smoothening, sharpening, addition & pixel normalization — validated on two FPGA boards against software reference outputs.",
    link: "https://github.com/milonithakkar",
    linkLabel: "GH"
  },
  {
    tags: ["Python", "Raspberry Pi 3B+"],
    title: "Adaptive Smart Headlight System",
    meta: "Prof. Arup Chakraborty, IIT Gandhinagar · Jan – Apr '25",
    desc: "Adaptive automotive lighting prototype using an LDR for real-time ambient brightness sensing with PWM-based sinusoidal LED modulation for smooth, human-perceptible brightness transitions.",
    link: "https://github.com/milonithakkar",
    linkLabel: "GH"
  }
];

const SKILLS = [
  { title: "Languages", tags: ["Python", "C++", "C", "Verilog", "SQL"] },
  { title: "Tools", tags: ["Git", "Docker", "Linux", "Flask", "FastAPI", "MATLAB"] },
  { title: "Libraries", tags: ["NumPy", "Pandas", "Scikit-learn", "Optuna", "Streamlit"] },
  { title: "Hardware", tags: ["FPGA (Basys3, Nexys 4 DDR, ZYNQ-7000)", "Raspberry Pi 3B+", "Arduino Uno"] }
];

const ACHIEVEMENTS = [
  { num: "01", title: "Intel China Cup 2026", text: "Selected to represent IIT Gandhinagar (AI & Applications track) with project TrustGate; competition scheduled July 2026." },
  { num: "02", title: "Academic Citation", text: "Awarded Academic Citation for ranking in the top 15% in Computer Science, Semester I 2025–26, IIT Gandhinagar." },
  { num: "03", title: "JEE Main", text: "99.88 percentile — AIR 2012 among ~1.5 million candidates." },
  { num: "04", title: "JEE Advanced", text: "Top 1.05% — AIR 2427 among ~180,000 qualified candidates." }
];

const POR = [
  { date: "2024 – Present", text: "B.Tech. Computer Science & Engineering, IIT Gandhinagar — CPI 8.65." },
  { date: "Apr '25 – Jan '26", text: "Digital Marketing Senior Executive, Amalthea Tech Fest, IIT Gandhinagar — hosted 5 episodes of the 'Beyond The Gates' podcast series and led cross-functional outreach." },
  { date: "2023 – 2024", text: "Class XII, Divya Jyot School — Physics, Chemistry, Maths, CS — 93.8%." },
  { date: "2021 – 2022", text: "Class X, Udgam School for Children — 96.2%." }
];

const CONTACT = {
  email: "milonithakkar03@gmail.com",
  github: "https://github.com/milonithakkar",
  linkedin: "https://linkedin.com/in/milonithakkar"
};
