export const retrievalModes = {
  Sparse: {
    color: "#75f8ca",
    method: "BM25 · keyword matching",
    description: "Find documents that share terms with the query.",
    path: "M35 106 H108 L150 57 H234 L286 72 H365 M108 106 L150 155 H234 L286 137 H365",
  },
  Dense: {
    color: "#9caeff",
    method: "Bi-encoder · semantic search",
    description: "Find documents whose embeddings are closest to the query.",
    path: "M35 106 C125 106 123 28 203 28 S298 70 365 72 M35 106 C120 106 125 184 203 184 S302 139 365 137 M35 106 C170 106 236 106 365 106",
  },
  Rerank: {
    color: "#ffc080",
    method: "Cross-encoder · candidate rescoring",
    description: "Score each query–document pair again and reorder the shortlist.",
    path: "M35 106 H127 M127 106 L203 43 L282 106 L365 137 M127 106 H282 L365 72 M127 106 L203 170 L282 106 L365 106",
  },
};

export type RetrievalMode = keyof typeof retrievalModes;
