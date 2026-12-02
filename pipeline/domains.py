"""Single source of truth for PREMISDATA ArXiv domains, allowlist, and tracked keywords."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class DomainConfig:
    key: str
    label_id: str
    label_en: str
    color: str
    arxiv_query: str


# Strictly limited to 3 scientific pillars requested: Computer Science/AI, Mathematics, Physics
DOMAINS: dict[str, DomainConfig] = {
    "cs": DomainConfig(
        key="cs",
        label_id="Ilmu Komputer / AI",
        label_en="Computer Science / AI",
        color="#2563eb",
        arxiv_query=(
            "cat:cs.AI+OR+cat:cs.LG+OR+cat:cs.CL+OR+cat:cs.CV"
            "+OR+cat:cs.CR+OR+cat:cs.RO+OR+cat:cs.SE+OR+cat:cs.DC"
        ),
    ),
    "math": DomainConfig(
        key="math",
        label_id="Matematika",
        label_en="Mathematics",
        color="#c27803",
        arxiv_query=(
            "cat:math.OC+OR+cat:math.ST+OR+cat:math.NA+OR+cat:math.PR"
            "+OR+cat:math.CO+OR+cat:math.NT+OR+cat:math.AG+OR+cat:math.AP"
        ),
    ),
    "physics": DomainConfig(
        key="physics",
        label_id="Fisika",
        label_en="Physics",
        color="#0f766e",
        arxiv_query=(
            "cat:quant-ph+OR+cat:cond-mat.mes-hall+OR+cat:cond-mat.mtrl-sci"
            "+OR+cat:astro-ph.CO+OR+cat:hep-th+OR+cat:gr-qc"
            "+OR+cat:physics.comp-ph+OR+cat:physics.optics"
        ),
    ),
}

DOMAIN_KEYS: tuple[str, ...] = ("cs", "math", "physics")

# Official ArXiv Physics archive prefixes (excludes q-bio, q-fin, econ, eess, stat)
_PHYSICS_PREFIXES: tuple[str, ...] = (
    "physics.",
    "quant-ph",
    "cond-mat",
    "astro-ph",
    "hep-th",
    "hep-ph",
    "hep-ex",
    "hep-lat",
    "gr-qc",
    "nucl-th",
    "nucl-ex",
    "math-ph",
    "nlin",
)


def classify_domain(primary_category: str | None) -> str | None:
    """Map an ArXiv primary category to ('cs', 'math', 'physics') or None if disallowed."""
    if not primary_category:
        return None
    cat = primary_category.strip()
    if cat.startswith("cs."):
        return "cs"
    if cat.startswith("math."):
        return "math"
    if any(cat == p or cat.startswith(p + ".") or (p.endswith(".") and cat.startswith(p)) for p in _PHYSICS_PREFIXES):
        return "physics"
    return None


# Curated research technology & scientific concepts tracked across abstracts via regex word boundaries
# Format: (display_label, regex_pattern)
TRACKED_KEYWORDS: tuple[tuple[str, str], ...] = (
    # Computer Science / AI
    ("LLM", r"\b(llms?|large language models?)\b"),
    ("Transformer", r"\btransformers?\b"),
    ("Diffusion", r"\bdiffusion( models?)?\b"),
    ("RAG", r"\b(rag|retrieval[- ]augmented( generation)?)\b"),
    ("AI Agent", r"\b(ai agents?|agentic|multi[- ]agent|llm agents?)\b"),
    ("Reinforcement Learning", r"\b(reinforcement learning|rlhf|grpo)\b"),
    ("Multimodal", r"\b(multimodal|vision[- ]language|vlms?)\b"),
    ("Reasoning", r"\b(chain[- ]of[- ]thought|reasoning models?|mathematical reasoning)\b"),
    ("Fine-Tuning", r"\b(fine[- ]?tuning|lora|peft)\b"),
    ("Federated Learning", r"\bfederated learning\b"),
    ("Graph Neural Network", r"\b(graph neural networks?|gnns?)\b"),
    ("Computer Vision", r"\b(computer vision|object detection|image segmentation)\b"),
    ("Cybersecurity", r"\b(cybersecurity|adversarial attacks?|jailbreak|zero[- ]trust|malware)\b"),
    ("Cryptography", r"\b(cryptograph\w+|zero[- ]knowledge|homomorphic encryption|post[- ]quantum)\b"),
    ("Robotics", r"\b(robotics?|embodied ai|manipulation policy)\b"),
    # Physics
    ("Quantum", r"\bquantum\b"),
    ("Qubit", r"\bqubits?\b"),
    ("Entanglement", r"\bentanglement\b"),
    ("Superconducting", r"\bsuperconduct\w+\b"),
    ("Topological", r"\btopological\b"),
    ("Black Hole", r"\bblack holes?\b"),
    ("Dark Matter", r"\bdark matter\b"),
    ("Gravitational Wave", r"\bgravitational waves?\b"),
    ("Photonics", r"\bphotonic\w*\b"),
    ("Condensed Matter", r"\b(condensed matter|spin liquid|ferromagnet\w+|graphene)\b"),
    ("Lattice Field", r"\b(lattice qcd|lattice gauge|ising model)\b"),
    ("Relativity", r"\b(general relativity|spacetime|holograph\w+)\b"),
    # Mathematics
    ("Optimization", r"\b(optimization|convex optimization|gradient descent)\b"),
    ("Stochastic", r"\b(stochastic|markov chains?|brownian motion)\b"),
    ("Manifold", r"\bmanifolds?\b"),
    ("Bayesian", r"\bbayesian\b"),
    ("Differential Equation", r"\b(differential equations?|pdes?|odes?|navier[- ]stokes)\b"),
    ("Graph Theory", r"\b(graph theory|random graphs?|combinatorics|combinatorial)\b"),
    ("Eigenvalue", r"\b(eigenvalues?|spectral theory|random matrices)\b"),
    ("Number Theory", r"\b(number theory|prime numbers?|zeta function|elliptic curves?)\b"),
    ("Algebraic Geometry", r"\b(algebraic geometry|cohomology|sheaves|moduli space)\b"),
    ("Probability", r"\b(probability theory|central limit|concentration inequalit\w+)\b"),
    ("Numerical Analysis", r"\b(finite element|numerical methods?|convergence rate)\b"),
)

# Standard English stopwords + academic abstract boilerplate removed during PySpark unigram discovery
ENGLISH_STOPWORDS: frozenset[str] = frozenset(
    {
        "about", "above", "after", "again", "against", "almost", "alone", "along",
        "already", "always", "because", "been", "before", "being", "below", "could",
        "does", "doing", "done", "down", "during", "either", "else", "enough", "every",
        "from", "further", "have", "having", "here", "hers", "herself", "himself",
        "itself", "just", "keep", "known", "later", "least", "made", "make", "makes",
        "more", "most", "much", "near", "neither", "never", "next", "none", "only",
        "onto", "other", "others", "ours", "ourselves", "over", "same", "several",
        "shall", "should", "since", "some", "still", "such", "take", "taken", "than",
        "that", "their", "theirs", "them", "themselves", "then", "there", "these",
        "they", "this", "those", "through", "toward", "towards", "under", "until",
        "upon", "very", "want", "were", "what", "when", "where", "whether", "which",
        "while", "whom", "whose", "will", "with", "within", "without", "would", "your",
        "yours", "yourself", "yourselves",
    }
)

ACADEMIC_STOPWORDS: frozenset[str] = frozenset(
    {
        "propose", "proposed", "proposes", "paper", "study", "work", "method", "methods",
        "approach", "approaches", "model", "models", "modeling", "system", "systems",
        "result", "results", "show", "shows", "shown", "demonstrate", "demonstrates",
        "present", "presents", "presented", "using", "used", "use", "uses", "based",
        "problem", "problems", "new", "novel", "two", "three", "one", "first", "second",
        "also", "well", "many", "however", "furthermore", "moreover", "thus", "therefore",
        "via", "within", "across", "among", "between", "given", "order", "large", "small",
        "high", "low", "time", "state", "art", "performance", "framework", "analysis",
        "data", "dataset", "datasets", "task", "tasks", "existing", "different", "general",
        "case", "cases", "set", "sets", "find", "found", "provide", "provides", "provided",
        "achieve", "achieves", "achieved", "outperform", "outperforms", "evaluate",
        "evaluated", "experiments", "experimental", "significantly", "effective", "efficient",
        "various", "multiple", "single", "number", "function", "functions", "space", "spaces",
        "theory", "prove", "proof", "theorem", "class", "properties", "property", "form",
        "structure", "type", "level", "rate", "scale", "range", "field", "fields", "point",
        "points", "line", "process", "processes", "effect", "effects", "behavior", "regime",
        "energy", "value", "values", "bound", "bounds", "condition", "conditions", "solution",
        "solutions", "equation", "equations", "matrix", "vector", "distribution", "parameters",
        "parameter", "error", "errors", "accuracy", "cost", "training", "learning", "network",
        "networks", "information", "representation", "representations", "feature", "features",
        "input", "output", "layer", "layers", "step", "steps", "phase", "states", "local",
        "global", "real", "complex", "non", "pre", "sub", "inter", "multi", "self", "end",
        "can", "may", "might", "must", "need", "often", "still", "even", "while", "where",
        "when", "which", "that", "this", "these", "those", "such", "both", "each", "most",
        "more", "less", "only", "very", "much", "than", "into", "over", "under", "without",
        "including", "particular", "especially", "finally", "moreover", "specifically",
        "respectively", "et", "al", "fig", "eq", "ref", "sec", "http", "https", "github",
        "com", "code", "available", "url", "arxiv",
    }
)

ALL_STOPWORDS: frozenset[str] = ENGLISH_STOPWORDS | ACADEMIC_STOPWORDS
