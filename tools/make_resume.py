#!/usr/bin/env python3
"""Generate assets/resume-miloni-thakkar.pdf from verified portfolio data."""
from fpdf import FPDF

TEAL = (18, 178, 170)
DARK = (20, 26, 36)
DIM = (90, 100, 118)
LINE = (200, 208, 220)

def clean(t):
    """Map common Unicode punctuation to latin-1-safe equivalents (core fonts)."""
    return (t.replace("—", "-").replace("–", "-").replace("→", "->")
             .replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
             .replace("×", "x").replace("·", "-").replace("β", "Beta")
             .replace("§", "Sec.").replace("✓", "OK"))


pdf = FPDF(format="A4")
pdf.set_auto_page_break(auto=True, margin=15)
pdf.set_margins(18, 16, 18)
pdf.add_page()
W = pdf.w - pdf.l_margin - pdf.r_margin


def rule(color=TEAL, w=0.4):
    pdf.set_draw_color(*color)
    pdf.set_line_width(w)
    pdf.line(pdf.l_margin, pdf.get_y(), pdf.l_margin + W, pdf.get_y())
    pdf.ln(2.5)


def section(title):
    pdf.ln(3)
    pdf.set_font("Helvetica", "B", 10.5)
    pdf.set_text_color(*TEAL)
    pdf.cell(0, 6, clean(title.upper()), new_x="LMARGIN", new_y="NEXT")
    pdf.set_draw_color(*TEAL)
    pdf.set_line_width(0.3)
    pdf.line(pdf.l_margin, pdf.get_y(), pdf.l_margin + W, pdf.get_y())
    pdf.ln(2.5)


def body(text, size=9.5, color=DIM, style=""):
    text = clean(text)
    pdf.set_font("Helvetica", style, size)
    pdf.set_text_color(*color)
    pdf.multi_cell(0, 4.6, text, new_x="LMARGIN", new_y="NEXT")


def entry(head, sub, right=""):
    head, sub, right = clean(head), clean(sub), clean(right)
    pdf.set_font("Helvetica", "B", 9.8)
    pdf.set_text_color(*DARK)
    pdf.cell(0, 5, head, new_x="LMARGIN", new_y="NEXT")
    if sub:
        pdf.set_font("Helvetica", "", 9)
        pdf.set_text_color(*DIM)
        pdf.cell(0, 4.6, sub, new_x="LMARGIN", new_y="NEXT")
    if right:
        pdf.set_font("Helvetica", "I", 8.5)
        pdf.set_text_color(*DIM)
        pdf.cell(0, 4.4, right, new_x="LMARGIN", new_y="NEXT")
    pdf.ln(1.6)


# Header
pdf.set_font("Helvetica", "B", 19)
pdf.set_text_color(*DARK)
pdf.cell(0, 9, clean("Miloni Thakkar"), new_x="LMARGIN", new_y="NEXT")
pdf.set_font("Helvetica", "", 10)
pdf.set_text_color(*TEAL)
pdf.cell(0, 5.5, clean("Computer Science & Engineering  -  IIT Gandhinagar  -  Class of 2028"),
         new_x="LMARGIN", new_y="NEXT")
pdf.set_font("Helvetica", "", 8.8)
pdf.set_text_color(*DIM)
pdf.cell(0, 5, "milonithakkar03@gmail.com  ·  github.com/milonithakkar  ·  linkedin.com/in/milonithakkar",
         new_x="LMARGIN", new_y="NEXT")
pdf.ln(2)

body("Undergraduate engineer working across systems and infrastructure: networking and protocol "
     "internals, AI infrastructure, retrieval and vector search, databases, cyber-physical security "
     "and quantitative modelling. Interested in how information is represented, processed, "
     "transferred and validated — and in the decisions beneath an implementation.", 9.5, DARK)
pdf.ln(1.5)

section("Education")
entry("B.Tech, Computer Science and Engineering — IIT Gandhinagar", "CPI 8.65/10 (Semester I, 2025–26)  ·  Expected graduation 2028")
entry("Academic Citation — IIT Gandhinagar", "Top 15% in Computer Science, Semester I 2025–26")
entry("Intel Embedded Systems Design Challenge (ESDC) 2026", "2nd prize — project TrustGate")
entry("JEE Main / JEE Advanced", "99.88 percentile (AIR 2012)  ·  AIR 2427")

section("Technical projects")
entry("TrustGate — Multimodal Security Monitoring for Cyber-Physical Systems",
      "Dual-stream BiLSTM + cross-modal attention over 71 sensor and 19 network/Modbus features; SWaT digital twin; "
      "TPM/IMA integrity monitoring. Validation: AUC 0.9620, F1 0.7389, FAR 2.97%. ESDC 2026, 2nd prize.",
      "Python · PyTorch · OpenVINO")
entry("Inside QUIC — Initial Packet Analysis & ClientHello Reconstruction",
      "C++20 extractor: Initial key derivation, header-protection removal, AES-128-GCM decryption, CRYPTO reassembly, "
      "stateful connection-ID tracking. Byte-identical to TShark 4.6.4; 20/20 and 16/16 Initials decrypted; "
      "ordering sensitivity documented.", "C++20 · OpenSSL 3 · pytest · CTest")
entry("Veritas — Evaluation & Governance Layer for LLM Applications",
      "FastAPI middleware: ChromaDB retrieval, per-use-case policy engine, PII detection, grounding judge, audit trail, "
      "Next.js dashboard. 14 backend tests passing.", "Python · FastAPI · ChromaDB · Next.js")
entry("Learning HNSW Graph Construction via Query Supervision",
      "Bayesian optimization (Optuna TPE), XGBoost layer assignment and neighbour selection; Recall@10–QPS frontier AUC "
      "0.9850 → 0.9958 on Fashion-MNIST 60K×784 (ann-benchmarks). Results reported in project report; source not public.",
      "Python · Optuna · XGBoost")
entry("Hybrid Database — Metadata-Driven Routing Across SQLite and MongoDB",
      "Schema-registry classification and routing, staged cross-database writes with compensating rollback, "
      "ACID reliability suite, benchmarks and dashboard.", "Python · SQLite · MongoDB · FastAPI")
entry("Waiting-Hedgelist — Simulation & Strategic Modelling of Waitlist Dynamics",
      "Discrete-event multi-train simulator; capacity-coupled confirmation; pure-strategy mean-field type equilibrium; "
      "Beta(4,1) posterior learning; refund-incentive sweeps.", "Python · simulation")
entry("Limit Order Book in C++",
      "Price-time priority matching (FIFO levels), order index for cancellation; market-order handling and latency "
      "benchmarks in progress.", "C++17 · CMake")

section("Open source")
entry("OSSF CVE Bin Tool — 5 merged pull requests",
      "Lockfile/PURL parser edge cases: case-insensitive extensions, package-lock PURL versions, mismatch and empty-vendor "
      "handling, abbreviated prereleases, Rust Cargo.lock EOF.", "Nov 2026")
entry("SQLFluff — 1 merged pull request",
      "PostgreSQL CREATE / ALTER / DROP OPERATOR FAMILY grammar support.", "Nov 2026")

section("Skills")
body("Languages: Python, C++, C, Verilog, SQL    ·    Tools: Git, Docker, Linux, Flask, FastAPI, MongoDB, SQLite, "
     "ChromaDB, OpenVINO, CMake    ·    Libraries: NumPy, Pandas, scikit-learn, Optuna, XGBoost, Streamlit    ·    "
     "Hardware: FPGA (Basys3, Nexys 4 DDR, ZYNQ-7000), Raspberry Pi 3B+, Arduino Uno", 9, DIM)

pdf.ln(2)
pdf.set_font("Helvetica", "I", 7.8)
pdf.set_text_color(*DIM)
pdf.multi_cell(0, 4, clean("Generated from verified portfolio data (December 2026). Project metrics are project-recorded; "
                     "see the portfolio for full context, limitations and repository links."),
                new_x="LMARGIN", new_y="NEXT")

import os
os.makedirs("assets", exist_ok=True)
pdf.output("assets/resume-miloni-thakkar.pdf")
print("wrote assets/resume-miloni-thakkar.pdf")
