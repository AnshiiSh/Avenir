from __future__ import annotations

import fitz
import faiss
import numpy as np
import spacy
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity


class AIPipeline:
    def __init__(self):
        self.nlp = spacy.blank("en")
        self.embedder = SentenceTransformer("all-MiniLM-L6-v2")

    def parse_resume_pdf(self, file_path: str) -> str:
        document = fitz.open(file_path)
        text = "\n".join(page.get_text() for page in document)
        doc = self.nlp(text)
        return " ".join(token.text for token in doc if not token.is_space)

    def embed_skills(self, skills: list[str]) -> np.ndarray:
        if not skills:
            return np.zeros((1, 384), dtype="float32")
        vectors = self.embedder.encode(skills)
        return np.array(vectors, dtype="float32")

    def build_faiss_index(self, vectors: np.ndarray) -> faiss.IndexFlatL2:
        index = faiss.IndexFlatL2(vectors.shape[1])
        index.add(vectors)
        return index

    def match_score(self, candidate_vec: np.ndarray, job_vec: np.ndarray) -> float:
        score = cosine_similarity(candidate_vec.reshape(1, -1), job_vec.reshape(1, -1))[0][0]
        return float(max(0.0, min(score, 1.0)))

    def custom_ml_score(self, resume_quality: float, experience_years: float, projects: int) -> float:
        weighted = 0.5 * resume_quality + 0.3 * min(experience_years / 5, 1.0) + 0.2 * min(projects / 6, 1.0)
        return float(max(0.0, min(weighted, 1.0)))


ai_pipeline = AIPipeline()