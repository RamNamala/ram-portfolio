import { skillGroupSchema, type SkillGroup } from "@/lib/schemas";

/**
 * Skills grouped the way the resumes group them (PROMPT.md §3). Every item
 * appears in at least one of the three _source resumes.
 */
const groups: SkillGroup[] = [
  {
    id: "languages",
    label: "Languages & APIs",
    skills: [
      "Python (asyncio, FastAPI, Pydantic)",
      "SQL",
      "TypeScript",
      "JavaScript",
      "REST APIs",
      "Server-Sent Events (SSE)",
      "gRPC",
      "OAuth2 / JWT",
      "RBAC",
    ],
  },
  {
    id: "ml",
    label: "ML, Retrieval & LLM",
    skills: [
      "PyTorch",
      "TensorFlow",
      "Hugging Face Transformers",
      "ONNX Runtime",
      "Scikit-learn",
      "XGBoost",
      "OpenCV",
      "spaCy",
      "SHAP",
      "Hybrid RAG (pgvector, FAISS, BM25, RRF)",
      "LlamaIndex",
      "AWS Bedrock",
      "Azure OpenAI",
    ],
  },
  {
    id: "agents",
    label: "Agents & Evals",
    skills: [
      "LangGraph",
      "LangChain",
      "Model Context Protocol (MCP)",
      "Stateful multi-agent workflows",
      "Durable state checkpointing (Redis, PostgreSQL)",
      "Context compaction",
      "Tool calling",
      "HITL workflows",
      "RAGAS",
      "LLM-as-a-Judge",
      "Golden-dataset regression CI",
      "Prompt-injection defense",
      "Reversible PII/PHI redaction",
      "Token/step circuit breakers",
    ],
  },
  {
    id: "infra",
    label: "Data, Infra & MLOps",
    skills: [
      "Apache Kafka",
      "Apache Spark",
      "Redis",
      "PostgreSQL",
      "SQL Server",
      "Docker",
      "Kubernetes",
      "Terraform",
      "MLflow",
      "OpenTelemetry",
      "Azure ML",
      "CI/CD (GitHub Actions, Azure DevOps)",
      "pytest",
      "Linux",
      "Git",
    ],
  },
  {
    id: "fullstack",
    label: "Full-stack",
    skills: [
      "React",
      "Next.js",
      "Tailwind CSS",
      "Tauri",
      "SQLite",
      "Streaming UIs (SSE)",
      "ETL & legacy data integration",
    ],
  },
];

export const skillGroups: SkillGroup[] = groups.map((g) => skillGroupSchema.parse(g));
