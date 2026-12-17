import { roleSchema, type Role } from "@/lib/schemas";

/**
 * Professional experience — THE MAIN SECTION (newest first).
 * Sources: _source/resume-ai-ml-platform.tex, resume-agentic.tex,
 * resume-fde.tex (NIELIT title/dates as corrected in PROMPT.md §3).
 * Metrics are copied exactly as the resumes state them.
 * `details` = the full bullet set for the "Full details" drawer: the three
 * resume framings merged and de-duplicated, not stacked.
 */
const roles: Role[] = [
  {
    id: "aetna",
    company: "Aetna",
    location: "Hartford, CT",
    title: "AI Engineer",
    start: "Aug 2025",
    end: "Present",
    summary:
      "I build and operate Aetna's production LLM platform: async inference and streaming services, a multi-provider model gateway, Hybrid RAG over regulated documents, and stateful agent workflows, with evaluation gates over 1,200+ golden test cases deciding what ships.",
    highlights: [
      {
        metric: "45,000+",
        text: "daily requests served by async FastAPI / SSE services and stateful LangGraph + MCP agent workflows, behind OAuth2/JWT, RBAC and human-in-the-loop approval gates.",
      },
      {
        metric: "1.85s → 1.14s",
        text: "end-to-end P95 latency, after adding event-driven Kafka workers and step-level tracing and cost telemetry with OpenTelemetry and MLflow.",
      },
      {
        metric: ">30%",
        text: "lower monthly token and compute spend from a multi-provider gateway on AWS Bedrock and Azure OpenAI: tiered model routing, fallback chains, token budgets and Redis semantic caching.",
      },
      {
        metric: "250,000+",
        text: "policy and clinical documents in Hybrid RAG pipelines (pgvector, LlamaIndex, BM25, dense embeddings, RRF) with inline source citations.",
      },
    ],
    tech: [
      "Python",
      "FastAPI",
      "LangGraph",
      "MCP",
      "PostgreSQL (pgvector)",
      "LlamaIndex",
      "Apache Kafka",
      "Redis",
      "AWS Bedrock",
      "Azure OpenAI",
      "RAGAS",
      "OpenTelemetry",
      "MLflow",
      "Kubernetes",
      "Terraform",
      "React",
      "TypeScript",
    ],
    details: [
      "Architected and operated asynchronous Python (FastAPI) inference and Server-Sent Events (SSE) streaming microservices serving 45,000+ daily requests, applying non-blocking I/O, connection pooling, backpressure controls, OAuth2/JWT + RBAC, and strict Pydantic contract validation.",
      "Designed an internal multi-provider LLM gateway on AWS Bedrock and Azure OpenAI with normalized tool schemas, timeouts, tiered model routing (lightweight models for routing/classification, frontier models for complex reasoning), context compaction, hard token/step circuit breakers, fallback chains, and Redis semantic caching, reducing monthly token and compute spend by over 30%.",
      "Built and tuned production Hybrid RAG ingestion and indexing pipelines across 250,000+ policy and clinical documents using PostgreSQL (pgvector), LlamaIndex, BM25 lexical search, dense embeddings, and Reciprocal Rank Fusion (RRF) with inline source citations, owning schema migrations and index performance.",
      "Architected stateful multi-step agent workflows in LangGraph, LangChain, and Model Context Protocol (MCP), separating stateless RAG retrieval from durable cross-session agent memory using Redis state checkpointing and automated crash recovery.",
      "Bounded agent autonomy by enforcing least-privilege RBAC, OAuth2/JWT identity propagation, scoped tool-calling permissions, strict Pydantic structured-output contracts, and human-in-the-loop (HITL) approval gates for high-impact actions.",
      "Engineered event-driven Apache Kafka background workers with idempotent retries and dead-letter handling, instrumenting distributed traces and cost telemetry via OpenTelemetry and MLflow to cut end-to-end P95 latency from 1.85s to 1.14s.",
      "Automated continuous model and agent evaluation with regression gates (RAGAS, LLM-as-a-Judge) across 1,200+ golden test cases inside Azure DevOps CI/CD, deploying containerized services via Docker, Kubernetes, and Terraform and blocking prompt, tool-schema, or model regressions before production rollout.",
      "Partnered with clinical operations leads, product managers, and UX designers to turn manual review bottlenecks into scoped production AI workflows, shipping real-time React / TypeScript streaming interfaces (SSE, progressive loading, inline citations, HITL review actions).",
      "Built shared platform SDKs, prompt-injection filters, and real-time reversible PII/PHI redaction middleware reused across clinical and operations engineering teams to standardize safe production AI releases.",
    ],
  },
  {
    id: "opentext",
    company: "OpenText",
    location: "Hyderabad, India",
    title: "AI Engineer",
    start: "Jan 2022",
    end: "Jun 2024",
    summary:
      "I built backend microservices and applied-ML document intelligence for enterprise content platforms: OCR preprocessing and indexing across 1.8M+ unstructured documents, multi-class NLP classifiers, and the MLOps tooling that shipped them.",
    highlights: [
      {
        metric: "650+ req/s",
        text: "sustained at 99.9% uptime by high-concurrency async FastAPI microservices with auth middleware, structured logging and pytest suites.",
      },
      {
        metric: ">93% macro-F1",
        text: "across 35+ taxonomies with PyTorch, TensorFlow and Hugging Face Transformers classifiers, sharply reducing manual document triage.",
      },
      {
        metric: "480ms → 280ms",
        text: "production inference latency via ONNX Runtime quantization on Azure Machine Learning, meeting strict enterprise SLA targets.",
      },
      {
        metric: "3 weeks → 4 days",
        text: "retraining-to-production cycle, after standardizing Python feature packages, Docker base images and MLflow registries with CI/CD release gates.",
      },
    ],
    tech: [
      "Python",
      "FastAPI",
      "Pydantic",
      "PyTorch",
      "TensorFlow",
      "Hugging Face Transformers",
      "ONNX Runtime",
      "OpenCV",
      "spaCy",
      "SQL Server",
      "Azure ML",
      "Docker",
      "MLflow",
      "pytest",
    ],
    details: [
      "Engineered high-concurrency asynchronous FastAPI REST microservices with strict Pydantic contracts, auth middleware, structured logging, and automated pytest suites, sustaining 650+ requests/sec at 99.9% uptime across enterprise content platforms.",
      "Built automated batch ingestion, SQL Server schema/query optimization, and OpenCV OCR preprocessing pipelines (deskewing, denoising, layout-aware extraction) to index metadata and features across 1.8M+ unstructured documents.",
      "Trained, fine-tuned, and deployed multi-class NLP and deep learning models in PyTorch, TensorFlow, and Hugging Face Transformers across 35+ taxonomies, achieving over 93% macro F1-score and sharply reducing manual document triage.",
      "Built deterministic NLP feature extraction and subword tokenization pipelines (spaCy, Pandas, NumPy).",
      "Cut production model inference latency from 480ms to 280ms via stratified k-fold cross-validation, Bayesian hyperparameter tuning, and ONNX Runtime quantization deployed on Microsoft Azure Machine Learning.",
      "Standardized reusable Python feature-engineering packages, Docker base images, MLflow model/artifact registries, and deployment playbooks with CI/CD release gates, compressing retraining-to-production cycles from 3 weeks to 4 days.",
    ],
  },
  {
    id: "nielit",
    company: "National Institute of Electronics & Information Technology (NIELIT)",
    location: "India",
    title: "Associate Software Engineer",
    start: "May 2021",
    end: "Dec 2021",
    summary:
      "I built ETL pipelines and explainable predictive models on institutional student data, packaged as scheduled, tested batch jobs for non-technical stakeholders.",
    highlights: [
      {
        metric: "6 sources · 28,500+ records",
        text: "integrated into normalized PostgreSQL / Python ETL pipelines with parameterized SQL and automated data-validation checks.",
      },
      {
        metric: "~90% precision / F1",
        text: "for Scikit-learn and XGBoost models forecasting student academic tiers and early attrition risk.",
      },
      {
        metric: "10-fold",
        text: "stratified cross-validation, plus SHAP explainability reports, so the scoring was auditable by non-technical operators.",
      },
    ],
    tech: [
      "Python",
      "PostgreSQL",
      "SQL",
      "Scikit-learn",
      "XGBoost",
      "SHAP",
      "Pandas",
      "NumPy",
      "Linux",
      "Git",
    ],
    details: [
      "Engineered modular, version-controlled Python and PostgreSQL ETL pipelines across 6 institutional data sources (28,500+ records), implementing relational schema normalization, parameterized SQL queries, and automated data-validation checks.",
      "Built and evaluated Scikit-learn and XGBoost predictive classification pipelines to forecast student academic tiers and early attrition risk, reaching around 90% Precision and F1-score via 10-fold stratified cross-validation.",
      "Packaged scoring workflows into scheduled, unit-tested Linux/Python batch jobs with Git version control and SHAP explainability diagnostics, delivering reliable operational reports to institutional stakeholders.",
    ],
  },
];

export const experience: Role[] = roles.map((r) => roleSchema.parse(r));
