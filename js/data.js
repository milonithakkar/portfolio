// ============================================================
// THE SYSTEMS OBSERVATORY — content model
// Every project, concept, timeline entry and link used by the
// site lives here. Project copy is written from the supplied
// brief and verified against the public repositories.
// ============================================================

export const SITE = {
  name: "Miloni Thakkar",
  title: "Miloni Thakkar — The Systems Observatory",
  role: "Computer Science Undergraduate",
  org: "IIT Gandhinagar",
  grad: "Expected graduation 2028",
  email: "milonithakkar03@gmail.com",
  github: "https://github.com/milonithakkar",
  linkedin: "https://linkedin.com/in/milonithakkar",
  resume: "assets/resume-miloni-thakkar.pdf",
  hero: {
    eyebrow: "Computer Science Undergraduate · IIT Gandhinagar",
    headline: "I build systems that make information move, work and make sense.",
    supporting:
      "I'm Miloni Thakkar, a Computer Science undergraduate at IIT Gandhinagar. I explore systems engineering, networking, AI infrastructure and intelligent data systems — from understanding protocol internals to building retrieval pipelines and edge AI systems.",
    smallLine: "Exploring the layers beneath the interface.",
    primary: [
      { label: "Explore the Observatory", action: "observatory" },
      { label: "View Resume", href: "assets/resume-miloni-thakkar.pdf" },
      { label: "GitHub", href: "https://github.com/milonithakkar" }
    ],
    secondary: { label: "Contact", href: "#contact" }
  },
  heroStats: [
    { num: "2028", label: "Expected graduation" },
    { num: "8.65", label: "CPI / 10 · Semester I 2025–26" },
    { num: "6", label: "Merged open-source PRs" },
    { num: "8", label: "Systems on the die" }
  ],
  interests: [
    "Systems and infrastructure",
    "Networking",
    "AI infrastructure",
    "Retrieval and search",
    "Databases",
    "Security and reliability",
    "Quantitative modelling"
  ],
  about: {
    heading: "Curiosity lives beneath the interface.",
    paragraphs: [
      "I'm a Computer Science undergraduate at IIT Gandhinagar, interested in the systems that power modern software.",
      "My projects have taken me from packet-level networking and database coordination to retrieval systems, LLM evaluation and edge AI.",
      "What connects these areas is an interest in how information is represented, processed, transferred and validated.",
      "I enjoy understanding the decisions beneath an implementation: the data structures, state transitions, failure modes, performance trade-offs and assumptions that determine whether a system actually works.",
      "I'm still exploring where I can go deepest, and I want to keep building systems that challenge how I think."
    ]
  }
};

// ------------------------------------------------------------
// Projects — one per region on the die.
// status: short truthful state line. verdict: "verified" means
// traced to repository code/tests/docs; "reported" means taken
// from project records that could not be independently rerun here.
// ------------------------------------------------------------
export const PROJECTS = [
  {
    id: "trustgate",
    name: "TrustGate",
    dieLabel: "TrustGate",
    title: "TrustGate: Multimodal Security Monitoring for Cyber-Physical Systems",
    domain: "Edge AI · Cyber-Physical Security · Applied ML",
    color: "#2fd6a3",
    status: "ESDC 2026 · 2nd prize · team project",
    verdict: "reported",
    concepts: ["security", "networking", "data-processing", "reliability", "performance"],
    short:
      "An experimental edge-AI security system combining industrial sensor and network signals to identify suspicious behaviour in cyber-physical environments.",
    summary:
      "TrustGate is an experimental cyber-physical security system. It fuses two views of an industrial environment — physical sensor readings from a SWaT testbed and network-level Modbus features — into a dual-stream model that flags suspicious behaviour. A digital twin and a Modbus simulator generate realistic traffic, TPM/IMA integrity monitoring runs alongside the ML pipeline, and a dashboard exposes live system state.",
    problem:
      "Industrial control systems were designed for isolation, not observation. Attacks on them often leave traces in both physical processes and network traffic, but those signals live in different places and are usually monitored separately. A detector that only watches one stream misses attacks whose clearest evidence is in the other. TrustGate asks what a multimodal view can catch that a single stream cannot.",
    architecture: [
      "Industrial environment (SWaT digital twin + Modbus simulator)",
      "Sensor stream — 71 features",
      "Network / Modbus stream — 19 features",
      "Feature extraction & normalisation",
      "Dual-stream BiLSTM processing",
      "Cross-modal attention",
      "Attack classification",
      "Alert + dashboard",
      "Integrity path: TPM/IMA measurements → integrity checks → monitoring"
    ],
    implementation: [
      "Dual-stream BiLSTM over a 71-dimensional sensor stream and a 19-dimensional network stream, fused with cross-modal attention before classification.",
      "SWaT-derived preprocessing: cleaning, splitting, scaler refits and label verification scripts, with the final scaler persisted for inference.",
      "Digital twin physics simulation and a Modbus server/simulator so the pipeline can be exercised without a physical plant.",
      "TPM/IMA integrity monitoring implemented as a separate path that feeds the same security picture rather than the model.",
      "A dashboard (static frontend over the live pipeline) and an inference module that runs the fused model on-device.",
      "Baseline auto-rebuild and verification scripts so the normal-behaviour reference can be regenerated."
    ],
    contribution:
      "Core model, inference module, digital twin, dashboard and the majority of the repository's commits (33 of 36). Mitwa Goswami contributed later integration phases.",
    decisions: [
      "Sensor and network streams are modelled separately and fused with attention, so each modality keeps its own temporal structure before combination.",
      "Integrity monitoring is deliberately kept out of the neural model: TPM/IMA evidence is a different kind of signal and is surfaced as its own check.",
      "The digital twin exists so experiments are reproducible without access to a physical plant."
    ],
    results: [
      "Validation metrics recorded in the project's evaluation script and inference module: AUC 0.9620, F1 0.7389, false alarm rate 2.97%.",
      "Final result: 2nd prize at the Intel Embedded Systems Design Challenge (ESDC) 2026."
    ],
    limitations: [
      "Experimental system evaluated on a testbed, not deployed to a real plant; no industrial certification is claimed.",
      "Known implementation issue: the on-device inference module falls back to a zero network-feature vector when the network extractor is not running, which silently degrades fusion to the sensor stream. The canonical inference path has not been finally settled.",
      "Metrics are project-recorded on validation data; they are not independently reproduced."
    ],
    lessons:
      "Multimodal fusion is only as good as the weakest stream's plumbing: the zero-fill fallback taught me that a missing input should be a loud failure, not a quiet default.",
    links: [
      { label: "github.com/milonithakkar/Embed", href: "https://github.com/milonithakkar/Embed" },
      { label: "ESDC2026 showcase", href: "https://github.com/milonithakkar/ESDC2026" }
    ]
  },
  {
    id: "quic",
    name: "QUIC Initial Analysis",
    dieLabel: "QUIC",
    title: "Inside QUIC: Initial Packet Analysis and ClientHello Reconstruction",
    domain: "Networking · Protocol Engineering · C++20",
    color: "#35c4d6",
    status: "CS331 Computer Networks · Team T013 · Nov 2026",
    verdict: "verified",
    concepts: ["networking", "reliability", "data-processing", "performance"],
    short:
      "A C++20 protocol-analysis project that investigates QUIC Initial packets, reconstructs encrypted handshake information and validates ClientHello data.",
    summary:
      "A C++20 extractor that reads a packet capture, finds the client's QUIC v1 Initial packets, derives the Initial keys, removes header protection, decrypts the packets, reassembles the CRYPTO frames by offset and prints complete, validated ClientHello bytes. Output is compared byte-for-byte against TShark, and the connection-ID behaviour that makes QUIC hard to inspect is handled with a stateful mode.",
    problem:
      "QUIC encrypts almost everything from the very first packet. The ClientHello — the part a fingerprinting tool needs — travels inside encrypted CRYPTO frames whose keys derive from the connection ID. Worse, after the server replies, the client's later Initials carry the server's connection ID while still using keys from the first ID. Inspecting QUIC means deriving keys, tracking connection context and reassembling frames; a stateless packet filter cannot do it.",
    architecture: [
      "Captured packets",
      "QUIC long-header identification",
      "Initial key derivation (RFC 9001 §5.2)",
      "Header-protection removal",
      "AES-128-GCM decryption",
      "Frame parsing",
      "CRYPTO reassembly by offset",
      "ClientHello validation",
      "Fingerprinting evidence"
    ],
    implementation: [
      "QUIC variable-length integers and long headers parsed with bounds checks.",
      "Initial key derivation through OpenSSL 3, tested against the client Initial values in RFC 9001 Appendix A.1.",
      "Header protection removal, packet-number recovery and authenticated decryption.",
      "CRYPTO ranges placed by offset, so out-of-order pieces work; identical overlaps accepted, conflicting ones rejected, with a size limit.",
      "A ClientHello is printed only when every byte from offset 0 to its declared length is present and its structure checks out.",
      "Stateful mode (--stateful-initial-context): per UDP 4-tuple it remembers the first client connection ID and the server source IDs learned from server Initials, and only decrypts later packets whose destination ID matches; client and server packet numbers are tracked separately.",
      "Reproducibility tooling: a SHA-256 manifest for captures and a damaged-capture harness with a fixed seed."
    ],
    contribution:
      "C++ extractor, stateful connection-context mode and the verification harness. Team project (T013) with Suhani, Yash Goyal and Laxmidhar Panda; the extractor and its evidence record were authored and documented by me, with AI assistance recorded in the repository.",
    decisions: [
      "Reassembly by offset rather than arrival order, because QUIC CRYPTO frames may arrive out of order and overlap.",
      "Stateful context keyed on the first client Initial per 4-tuple, following RFC 9001 §5.2 — the server's new connection ID does not change the Initial keys.",
      "Validation gates: print a ClientHello only when it is complete and structurally valid, so partial data never looks like a result."
    ],
    results: [
      "curl capture: 20 client Initial packets — 20/20 decrypted in stateful mode, 10/20 stateless. Chromium: 16/16 stateful, 10/16 stateless.",
      "5/5 complete ClientHellos for each capture, byte-identical to TShark 4.6.4; server Initials 5/5 decrypted.",
      "Damaged captures (fixed seed): stateless matched TShark on 54/54 ClientHellos; stateful matched 42/54 — 0/5 on reversed packet order and 4/5 on shuffled order."
    ],
    limitations: [
      "The stateful mode assumes the first packet seen on a 4-tuple is the real first Initial, so reordered captures break it — a real, documented weakness.",
      "No pcapng, VLAN tags, IP fragments, IPv6 extension headers, QUIC v2, Retry, connection migration or 0-RTT.",
      "JA4 fingerprints are produced by FoxIO's tool, not by this extractor; it reconstructs and validates the ClientHello only."
    ],
    lessons:
      "Protocol state is part of the format: the same bytes mean different things depending on what the connection saw before them.",
    glossary: [
      ["Connection IDs", "Opaque identifiers carried in every QUIC header. Initial keys derive from the destination connection ID of the client's first Initial — and keep using it even after the server switches to its own ID."],
      ["Packet-number spaces", "Initial, Handshake and Application traffic keep independent packet-number sequences, so a packet number alone means nothing without its space."],
      ["CRYPTO frames", "Frames that carry the TLS handshake bytes. They carry an offset, so pieces can arrive out of order and must be reassembled before the ClientHello is complete."],
      ["ClientHello reconstruction", "Reassembling every byte from offset 0 to the declared length, then validating the structure before trusting it — the basis for any fingerprint computed downstream."]
    ],
    links: [{ label: "github.com/milonithakkar/CS331-Phase2", href: "https://github.com/milonithakkar/CS331-Phase2" }]
  },
  {
    id: "veritas",
    name: "Veritas",
    dieLabel: "Veritas",
    title: "Veritas: An Evaluation and Governance Layer for LLM Applications",
    domain: "AI Infrastructure · LLM Evaluation · Retrieval",
    color: "#8b7cf0",
    status: "Accenture hackathon project · Sep 2026 · experimental",
    verdict: "verified",
    concepts: ["retrieval", "reliability", "data-processing", "security"],
    short:
      "A model-agnostic middleware project exploring how LLM applications can be evaluated against policies, PII constraints and retrieved evidence.",
    summary:
      "Veritas is a FastAPI middleware layer that sits between an application and an LLM. Documents are chunked, embedded and indexed in ChromaDB; responses are retrieved against that evidence, checked against per-use-case policies, scanned for PII, and evaluated by a grounding judge. A Next.js dashboard provides a playground, an audit trail and model-health/cost analytics.",
    problem:
      "An LLM application needs more than a generated answer. It needs mechanisms to inspect outputs, enforce rules, detect sensitive information and evaluate whether a response is grounded in available evidence — and it needs to do this consistently across use cases with different risk profiles.",
    architecture: [
      "Documents → ingestion → chunking",
      "Embedding and indexing → ChromaDB",
      "Retrieval of relevant evidence",
      "Policy evaluation (per use case)",
      "PII detection and handling",
      "LLM output evaluation (grounding judge)",
      "Response + evidence + audit record"
    ],
    implementation: [
      "Policy engine driven by YAML per use case: customer support blocks PII, HR assistance requires human review, the financial tool blocks ungrounded claims with a strict 0.80 confidence threshold.",
      "Retrieval-augmented grounding against a ChromaDB index built from three knowledge-base documents.",
      "PII detection with anonymisation path, plus a blocklist checker and confidence scorer.",
      "Grounding judge calling an external provider through an OpenAI-compatible endpoint; deterministic verdict tests mock the provider.",
      "Audit trail with reasoning steps and an expandable record per decision, cost monitoring, bias evaluation and a reasoning-trail module.",
      "Next.js frontend wired to the backend with a playground, live data views and model-health/cost analytics."
    ],
    contribution:
      "Core pipeline and the Sep 2026 integration pass: frontend-backend wiring, audit-trail enhancements, crash fixes, model-health and cost analytics, seed tooling.",
    decisions: [
      "Policies are data, not code: each use case ships a YAML policy so behaviour changes do not require touching the pipeline.",
      "Deterministic tests mock the external judge so verdict logic can be tested without a live provider; the live path is kept separate.",
      "The financial policy fails closed: ungrounded claims are blocked rather than warned about."
    ],
    results: [
      "14 backend tests passing (WSL 2): 5 PII tests, 5 policy tests, 4 retrieval/grounding tests.",
      "Three knowledge-base files ingested into ChromaDB, producing 15 chunks; local retrieval exercised against the indexed data."
    ],
    limitations: [
      "Retrieval tests are conditional — they pass when the index is empty, so they prove the code path, not the retrieval quality.",
      "The external judge is mocked in deterministic tests; live provider integration is implemented but not covered by tests.",
      "Wildcard CORS is currently allowed; authentication boundaries, unknown-policy fallback behaviour and provider timeout handling need hardening.",
      "A Windows NumPy DLL issue affected Presidio during development, and a ChromaDB deprecation warning was observed."
    ],
    lessons:
      "Evaluation is a pipeline, not a metric: grounding, policy and PII checks fail in different ways and each needs its own observable outcome.",
    links: [{ label: "github.com/milonithakkar/veritas", href: "https://github.com/milonithakkar/veritas" }]
  },
  {
    id: "hnsw",
    name: "HNSW Research",
    dieLabel: "HNSW",
    title: "Exploring Graph-Based Approximate Nearest-Neighbour Search",
    domain: "Algorithms · Information Retrieval · Performance Engineering",
    color: "#e0b34a",
    status: "Research project · report published · source not public",
    verdict: "reported",
    concepts: ["retrieval", "performance"],
    short:
      "An experimental investigation into graph-based approximate nearest-neighbour search, focusing on retrieval quality and search performance.",
    summary:
      "HNSW is the most widely deployed approximate nearest-neighbour algorithm in production, yet its construction is governed by fixed heuristics and manually chosen parameters. This project asks whether those decisions can be learned from query workloads — at three levels: global parameters, layer assignment and neighbour selection.",
    problem:
      "Approximate search trades exactness for speed, and the size of that trade is set by construction choices (M, ef_construction, layer assignment, neighbour selection) that are usually fixed heuristics. If a system knows its query workload, those choices could be tuned or learned instead of guessed.",
    architecture: [
      "Global parameters — Bayesian optimization (Optuna TPE) over M and ef_construction",
      "Layer assignment — XGBoost regressor trained on node centrality",
      "Neighbour selection — XGBoost classifier trained on edge features from query traces",
      "Evaluation — ann-benchmarks suite, Recall@10 vs QPS frontier"
    ],
    implementation: [
      "Three-level learning framework over HNSW construction, evaluated on Fashion-MNIST (60,000 × 784 vectors) with the ann-benchmarks suite.",
      "Metric: area under the Recall@10 vs log-QPS frontier.",
      "Layer-distribution analysis against theoretical expectation, and feature-importance analysis for the neighbour-selection model.",
      "Reports, slides and result plots published in the repository."
    ],
    contribution:
      "Solo research project: framing, methods, experiments and written report.",
    decisions: [
      "Learn construction rather than query-time parameters, so inference cost stays at standard HNSW.",
      "Use a frontier AUC (recall vs QPS) rather than a single recall number, because the interesting trade-off is the whole curve."
    ],
    results: [
      "Reported in the project README and research report: vanilla HNSW AUC 0.9850 → Bayesian optimization 0.9908 (50 trials, converged on M=48, ef_construction=400) → grid search 0.9939 → random search 0.9947 → learned layer assignment 0.9958.",
      "Learned layer assignment: Pearson r = 0.9215 on validation, with a layer distribution matching theoretical expectation (1,224 nodes vs 1,250 expected).",
      "Learned neighbour selection: 89.3% validation accuracy; the most important feature was directional diversity (importance 0.596), independently confirming the original HNSW paper's diversity heuristic."
    ],
    limitations: [
      "The implementation source is not in the public repository (reports, slides and plots only), so these results are reported rather than independently reproducible.",
      "Earlier runtime comparisons contained inconsistencies and are deliberately not published.",
      "Single dataset (Fashion-MNIST); no claims about production vector databases."
    ],
    lessons:
      "A learned index is only useful if the evaluation measures the frontier, not a point: the same recall at different QPS is a different system.",
    links: [{ label: "github.com/milonithakkar/HNSW", href: "https://github.com/milonithakkar/HNSW" }]
  },
  {
    id: "hybriddb",
    name: "Hybrid Database",
    dieLabel: "Hybrid DB",
    title: "Hybrid Database: Metadata-Driven Query Routing Across SQLite and MongoDB",
    domain: "Databases · Storage Systems · Backend Engineering",
    color: "#5d8de8",
    status: "Team project (with Heet) · Jan–Apr 2026",
    verdict: "verified",
    concepts: ["reliability", "data-processing", "performance"],
    short:
      "A team database project exploring how structured metadata can guide operations across relational and document-oriented storage.",
    summary:
      "A metadata-driven framework that classifies data by field frequency and structure and routes operations across SQLite and MongoDB behind one logical query interface. It includes a staging buffer, dynamic reclassification and migration, a coordination layer for cross-database operations, an ACID reliability suite, benchmarks and a SocketIO dashboard.",
    problem:
      "Relational and document stores are good at different shapes of data, but applications increasingly hold both. A single query interface that routes each operation to the right backend — and keeps behaviour sane when data moves between them — avoids forcing every problem into one storage model.",
    architecture: [
      "Application query",
      "Metadata / schema registry",
      "Query classification",
      "Database routing",
      "SQLite or MongoDB",
      "Coordination and result handling"
    ],
    implementation: [
      "Schema registration into a metadata store; field frequency and structure drive classification into SQL, document or buffer backends.",
      "Staged writes: a SQLite insert is written but not committed, the MongoDB write follows, and failures trigger rollback or compensating restoration.",
      "Dynamic reclassification and migration of data between backends as its shape changes.",
      "Strict coercion of values against the schema, unknown-field detection for inserts and updates, and unique-path resolution.",
      "ACID reliability test runner, benchmark runner with charts (read/write latency, throughput, coordination overhead) and a live dashboard."
    ],
    contribution:
      "Initial framework, classification and routing core, dashboard enhancements and final changes and error fixes (6 of 8 commits). Heet built the login and session-tracking features.",
    decisions: [
      "Route by metadata, not by query text, so the application layer never names a backend.",
      "Coordinate across databases with staged writes and compensating rollback rather than claiming distributed atomicity."
    ],
    results: [
      "Benchmark suite with charts for read latency, throughput, update latency, coordination overhead and overhead breakdown.",
      "ACID reliability test suite runnable through the dashboard."
    ],
    limitations: [
      "The transaction coordinator is best-effort cross-database coordination with compensating rollback — not genuine distributed two-phase commit, and not full ACID across engines.",
      "Abstraction adds measurable coordination overhead; single-node deployment only."
    ],
    lessons:
      "Honest naming matters: calling staged writes '2PC' would overstate what the system guarantees, so the code and docs now describe the compensation model instead.",
    links: [{ label: "github.com/milonithakkar/DBMS-Project", href: "https://github.com/milonithakkar/DBMS-Project" }]
  },
  {
    id: "hedgelist",
    name: "Waiting-Hedgelist",
    dieLabel: "Hedgelist",
    title: "Waiting-Hedgelist: Simulation and Strategic Modelling of Waitlist Dynamics",
    domain: "Quantitative Modelling · Simulation · Decision Systems",
    color: "#e07fa0",
    status: "CS 329 course project · C0–C3 complete, C4 in progress",
    verdict: "verified",
    concepts: [],
    short:
      "A simulation and quantitative modelling project investigating capacity-constrained waitlist confirmation, cancellations and refund incentives.",
    summary:
      "A discrete-event, multi-train simulator of railway waitlists. Travellers choose sets of trains to book and when to release redundant tickets; each train has its own berth capacity and waitlist, and because allocations interact through shared capacity, one traveller's confirmation chance depends on everyone else's choices. The project compares a proposal's independent-probability decision rules against capacity-coupled simulation and a tractable type-based equilibrium.",
    problem:
      "Waitlist confirmation looks like an individual probability, but it is produced by a shared capacity constraint. Decision rules that treat confirmations as independent systematically misprice the value of holding redundant tickets — and of releasing them.",
    architecture: [
      "Train capacity and waitlist state",
      "Traveller types and booking choices",
      "Confirmation under shared capacity",
      "Cancellation, release and charting events",
      "Time-dependent refund incentives",
      "Pure-strategy type equilibrium (mean-field)"
    ],
    implementation: [
      "Standard-library-only Python simulator with seeded, reproducible runs and JSON output.",
      "Allocation policies as a seam (hedgers-first, lottery) so mechanisms can be swapped without touching the event engine.",
      "Equilibrium solver enumerating type-action profiles and returning mutual best responses under a mean-field approximation: p_k = min(1, capacity_k / expected demand_k), with confirmations treated as independent.",
      "Learning benchmark: each agent keeps independent Beta(4,1) posteriors per train, updated only from its own outcomes, with posterior means feeding the decision rule.",
      "Refund sweeps over incentive levels and release-friction sensitivity, with transfers reported separately from social cost.",
      "Test modules for the equilibrium solver, experiments, learning and the network model."
    ],
    contribution:
      "Course project: simulator, equilibrium solver, experiment harness and the decision record documenting modelling assumptions and alternatives.",
    decisions: [
      "Keep the mean-field approximation visible rather than hiding it: the equilibrium is a lens on the simulation, not a claim about the railway.",
      "Report refunds as transfers, not destroyed resources, and keep the proposal's objective function separate from the implementation's."
    ],
    results: [
      "C2 congestion and release-timing experiments isolate the gap between fixed-belief rules and capacity-coupled outcomes.",
      "C3 type equilibrium: in one computed equilibrium the aggregate confirmation rate matches 0.4 while high-value and price-sensitive types receive 1.0 and 0.0 — mean-field rates hide large type-level disparities.",
      "C4 refund sweep: the first refund level that triggers release improves allocation in the controlled profile, while a higher refund reduces the proposal's welfare objective through its explicit refund penalty."
    ],
    limitations: [
      "Static, pure-strategy mean-field equilibrium — not a dynamic private-information equilibrium model.",
      "Controlled experimental profiles only; not calibrated to railway data, and no production booking claims.",
      "C4 experiments and the final course report are still in progress."
    ],
    lessons:
      "The most interesting quantity in a coupled system is rarely the average — it is the distribution the average is hiding.",
    links: [{ label: "github.com/milonithakkar/Waiting-Hedgelist", href: "https://github.com/milonithakkar/Waiting-Hedgelist" }]
  },
  {
    id: "orderbook",
    name: "Order Book",
    dieLabel: "Order Book",
    title: "Building a Limit Order Book in C++",
    domain: "C++17 · Data Structures · Performance-Oriented Systems",
    color: "#e08a4a",
    status: "In progress · core matching implemented · tests and benchmarks pending",
    verdict: "verified",
    concepts: ["performance"],
    short:
      "An implementation project exploring price-time priority, matching and order management in a limit order book.",
    summary:
      "A single-threaded C++17 limit order book with price-time priority: FIFO matching within price levels, limit buy/sell handling, and cancellation through an order index. Market-order handling and latency benchmarking are the next increment.",
    problem:
      "A limit order book looks simple — match bids against asks — until you need correct price-time priority, sane cancellation, and data structures that do not fall apart under load.",
    architecture: [
      "Order input",
      "Validation",
      "Matching engine (best bid / best ask)",
      "Trade output + resting book",
      "Cancellation via order index"
    ],
    implementation: [
      "Price levels in std::map (bids descending, asks ascending) with std::deque FIFO queues per level.",
      "unordered_map from order ID to (side, price) for cancellation lookups.",
      "CMake build with a small CLI demo that crosses the spread and prints the book."
    ],
    contribution: "Solo implementation project.",
    decisions: [
      "Keep the matching core allocation-light and the book structure simple; optimise only after a correct baseline exists.",
      "Separate market-order semantics from limit matching so residual behaviour is explicit rather than implicit."
    ],
    results: [
      "Core limit-order matching with FIFO price-time priority and cancellation is implemented and runs through the CLI demo."
    ],
    limitations: [
      "No automated tests yet, so correctness is demonstrated by the demo rather than a suite.",
      "Cancellation is a linear scan of the price-level queue; market-order residual behaviour is not fully settled; latency benchmarks (p50/p99) and a synthetic order-flow generator are planned.",
      "Explicitly not presented as HFT-grade or production-ready."
    ],
    lessons:
      "Write the slow correct version first: a matching engine's invariants are only obvious once you can watch them hold.",
    links: [{ label: "github.com/milonithakkar/orderbook", href: "https://github.com/milonithakkar/orderbook" }]
  },
  {
    id: "oss",
    name: "Open Source",
    dieLabel: "Open Source",
    title: "Contributing to the Tools Developers Rely On",
    domain: "Open Source · Software Quality · Engineering Collaboration",
    color: "#9aa7bd",
    status: "6 merged PRs · Nov 2026",
    verdict: "verified",
    concepts: [],
    short:
      "Contributing fixes and improvements to open-source software, including package metadata handling, version parsing and SQL dialect support.",
    summary:
      "Merged contributions to OSSF's CVE Bin Tool and to SQLFluff: package-metadata edge cases in lockfile parsers, PURL version preservation, prerelease parsing, Rust Cargo.lock EOF handling, and PostgreSQL OPERATOR FAMILY grammar.",
    problem:
      "Package scanners and linters are only as correct as their parsers' edge cases — a version string that survives in one lockfile format but not another is a real vulnerability-detection gap.",
    architecture: [
      "Reproduce the edge case with a fixture",
      "Fix the parser / grammar without regressing existing cases",
      "Add regression tests",
      "Merged PR with review feedback"
    ],
    implementation: [
      "OSSF CVE Bin Tool (5 merged PRs): case-insensitive extension handling in the output engine; package version included in package-lock.json PURLs; PURL preserved on mismatch with empty vendor lists handled; abbreviated alpha/beta prerelease parsing; final Rust Cargo.lock package emitted at EOF.",
      "SQLFluff (1 merged PR): PostgreSQL CREATE, ALTER and DROP OPERATOR FAMILY grammar support."
    ],
    contribution: "Individual merged PRs, listed with links below; no project-wide ownership claimed.",
    decisions: [
      "Small, well-tested fixes over sweeping refactors: parser edge cases are where regressions hide."
    ],
    results: ["6 merged pull requests across two widely used open-source projects."],
    limitations: [
      "Two earlier IIT Gandhinagar project-group contributions could not be verified from the available repository records and are therefore not listed."
    ],
    lessons:
      "Reading the existing test layout is part of the fix: matching the project's conventions is what makes a small PR mergeable.",
    links: [
      { label: "ossf/cve-bin-tool#6112", href: "https://github.com/ossf/cve-bin-tool/pull/6112" },
      { label: "ossf/cve-bin-tool#6109", href: "https://github.com/ossf/cve-bin-tool/pull/6109" },
      { label: "ossf/cve-bin-tool#6107", href: "https://github.com/ossf/cve-bin-tool/pull/6107" },
      { label: "ossf/cve-bin-tool#6061", href: "https://github.com/ossf/cve-bin-tool/pull/6061" },
      { label: "ossf/cve-bin-tool#6054", href: "https://github.com/ossf/cve-bin-tool/pull/6054" },
      { label: "sqlfluff/sqlfluff#9220", href: "https://github.com/sqlfluff/sqlfluff/pull/9220" }
    ]
  }
];

// ------------------------------------------------------------
// Concepts — the connective tissue of the observatory.
// "notes" explains how the concept appears in each project,
// individually. These are conceptual relationships, not shared
// code or infrastructure.
// ------------------------------------------------------------
export const CONCEPTS = [
  {
    id: "networking",
    name: "Networking",
    tagline: "How information travels, and how protocols keep state.",
    explanation:
      "Understanding how information travels across networks, how protocols maintain state, and how packet-level behaviour can be reconstructed.",
    projects: ["quic", "trustgate"],
    notes: {
      quic: "QUIC encrypts its handshake from the first packet; reconstructing it means deriving Initial keys, tracking connection IDs and packet-number spaces.",
      trustgate: "TrustGate's second stream is network-level Modbus traffic — packet behaviour becomes a security signal."
    }
  },
  {
    id: "retrieval",
    name: "Retrieval & Search",
    tagline: "How systems find relevant information efficiently.",
    explanation:
      "Exploring how systems find relevant information efficiently, from graph-based approximate nearest-neighbour search to retrieval-grounded LLM applications.",
    projects: ["veritas", "hnsw"],
    notes: {
      veritas: "Veritas grounds LLM answers in evidence retrieved from a ChromaDB index, then evaluates the grounding.",
      hnsw: "HNSW investigates whether graph construction itself can be learned from query workloads."
    }
  },
  {
    id: "reliability",
    name: "Reliability",
    tagline: "Predictable behaviour under complexity.",
    explanation:
      "Building systems that behave predictably under complexity, with attention to failure modes, validation and correctness.",
    projects: ["hybriddb", "veritas", "trustgate", "quic"],
    notes: {
      hybriddb: "Cross-database coordination uses staged writes and compensating rollback, with an ACID reliability suite.",
      veritas: "Policy evaluation and PII checks are the guardrails that keep LLM output behaviour predictable.",
      trustgate: "A zero-fill fallback in inference is exactly the kind of quiet failure reliability work has to surface.",
      quic: "ClientHellos are printed only when complete and structurally valid — partial data never poses as a result."
    }
  },
  {
    id: "data-processing",
    name: "Data Processing",
    tagline: "Raw inputs into structured, useful information.",
    explanation:
      "Transforming raw inputs into structured, useful information through parsing, routing, extraction and evaluation.",
    projects: ["quic", "hybriddb", "veritas", "trustgate"],
    notes: {
      quic: "Encrypted packets become a validated ClientHello through derivation, decryption and frame reassembly.",
      hybriddb: "Raw records are classified by metadata and routed to the right storage engine.",
      veritas: "Documents become chunks, embeddings, evidence and an evaluated verdict.",
      trustgate: "Sensor readings and network features become a fused classification."
    }
  },
  {
    id: "security",
    name: "Security & Integrity",
    tagline: "Threat identification and responsible behaviour.",
    explanation:
      "Exploring the mechanisms that help systems identify threats, preserve integrity and enforce responsible behaviour.",
    projects: ["trustgate", "veritas"],
    notes: {
      trustgate: "Multimodal anomaly detection for cyber-physical systems, plus TPM/IMA integrity monitoring.",
      veritas: "Policy enforcement, PII detection and grounding evaluation keep LLM behaviour inside defined boundaries."
    }
  },
  {
    id: "performance",
    name: "Performance",
    tagline: "Trade-offs between speed, correctness and resources.",
    explanation:
      "Understanding the trade-offs between speed, correctness, resource use and system complexity.",
    projects: ["hnsw", "orderbook", "quic", "hybriddb"],
    notes: {
      hnsw: "The whole point of the study: move along the recall–QPS frontier by learning construction choices.",
      orderbook: "Price-time priority and cancellation lookups are data-structure decisions measured in latency.",
      quic: "Byte-for-byte comparison against TShark is a performance claim with a reproducible baseline.",
      hybriddb: "Coordination overhead is measured explicitly rather than ignored."
    }
  }
];

// ------------------------------------------------------------
// Timeline — verified dates only (repository history, academic
// records). Month/year precision where exact dates don't matter.
// ------------------------------------------------------------
export const TIMELINE = [
  { date: "2024", title: "Begin CSE at IIT Gandhinagar", text: "Start of the Computer Science and Engineering programme." },
  { date: "Jan – Apr 2025", title: "Adaptive smart headlight", text: "Raspberry Pi prototype: LDR ambient sensing with PWM sinusoidal LED modulation — a first embedded-systems project." },
  { date: "Dec 2025", title: "FPGA image-processing pipeline", text: "Verilog pipeline for 128×128 grayscale enhancement, validated on Basys3 and Nexys 4 DDR against software references." },
  { date: "Jan 2026", title: "Hardware CNN accelerator begins", text: "End-to-end FCNN on Basys3 / Nexys 4 DDR for on-chip MNIST classification; ZYNQ-7000 co-design work continues." },
  { date: "Jan – Apr 2026", title: "Hybrid Database framework", text: "Metadata-driven routing across SQLite and MongoDB with a coordination layer, reliability suite and dashboard." },
  { date: "Mar – Apr 2026", title: "HNSW query-supervised research", text: "Bayesian optimization of HNSW construction, then learned layer assignment and neighbour selection, evaluated with ann-benchmarks." },
  { date: "Apr – Jul 2026", title: "TrustGate → ESDC 2026, 2nd prize", text: "Dual-stream BiLSTM security monitoring for cyber-physical systems; selected for the Intel Embedded Systems Design Challenge and awarded 2nd prize." },
  { date: "Sep 2026", title: "Veritas integration pass", text: "Frontend–backend wiring, audit trail, model-health and cost analytics for the LLM evaluation and governance layer." },
  { date: "Nov 2026", title: "C++ QUIC Initial extractor", text: "CS331 Phase 2: stateful QUIC Initial analysis, byte-matched against TShark across intact and damaged captures." },
  { date: "Nov 2026", title: "Open-source contributions", text: "Five merged PRs to OSSF CVE Bin Tool and one to SQLFluff — parser edge cases and PostgreSQL grammar." },
  { date: "2026", title: "Waitlist simulation & equilibrium modelling", text: "CS 329: multi-train waitlist simulator, mean-field type equilibrium, refund-incentive experiments." },
  { date: "Dec 2026", title: "The Systems Observatory", text: "This portfolio: the work so far, mapped as one interconnected system." }
];

// ------------------------------------------------------------
// Open source — verified merged PRs (checked against GitHub).
// ------------------------------------------------------------
export const OPEN_SOURCE = [
  { repo: "ossf/cve-bin-tool", title: "fix(output_engine): handle case-insensitive extensions", text: "Extension matching no longer depends on filename case.", href: "https://github.com/ossf/cve-bin-tool/pull/6112" },
  { repo: "ossf/cve-bin-tool", title: "fix(parser): include package version in package-lock.json PURLs", text: "Package-lock PURLs keep their version instead of being emitted bare.", href: "https://github.com/ossf/cve-bin-tool/pull/6109" },
  { repo: "ossf/cve-bin-tool", title: "fix(parser): preserve purl in mismatch and handle empty vendorlist", text: "PURL survives mismatch paths; empty vendor lists no longer break parsing.", href: "https://github.com/ossf/cve-bin-tool/pull/6107" },
  { repo: "ossf/cve-bin-tool", title: "fix: handle abbreviated alpha and beta prerelease versions", text: "Shortened prerelease identifiers parse to their full form.", href: "https://github.com/ossf/cve-bin-tool/pull/6061" },
  { repo: "ossf/cve-bin-tool", title: "fix(parsers): emit final Rust Cargo.lock package at EOF", text: "The last package in a Cargo.lock is no longer dropped at end of file.", href: "https://github.com/ossf/cve-bin-tool/pull/6054" },
  { repo: "sqlfluff/sqlfluff", title: "Postgres: parse CREATE, ALTER and DROP OPERATOR FAMILY", text: "Grammar support for PostgreSQL OPERATOR FAMILY statements.", href: "https://github.com/sqlfluff/sqlfluff/pull/9220" }
];

// ------------------------------------------------------------
// Education & achievements — verified items only.
// ------------------------------------------------------------
export const EDUCATION = {
  degree: "B.Tech, Computer Science and Engineering",
  org: "Indian Institute of Technology Gandhinagar",
  grad: "Expected graduation 2028",
  note: "CPI 8.65/10 as reported for Semester I 2025–26.",
  achievements: [
    { title: "ESDC 2026 — 2nd prize", text: "Intel Embedded Systems Design Challenge, for TrustGate (cyber-physical security monitoring)." },
    { title: "Academic Citation", text: "IIT Gandhinagar, for ranking in the top 15% in Computer Science, Semester I 2025–26." },
    { title: "JEE Main", text: "99.88 percentile — AIR 2012 among ~1.5 million candidates." },
    { title: "JEE Advanced", text: "AIR 2427 among ~180,000 qualified candidates." }
  ]
};

export const NAV = [
  { id: "observatory", label: "Observatory" },
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  { id: "opensource", label: "Open Source" },
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact" }
];
