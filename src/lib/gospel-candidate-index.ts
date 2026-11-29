import sayings from "../../research/index/sayings.json";
import passages from "../../research/index/passages.json";
import { buildCandidateIndex } from "./gospel-candidates.mjs";

export const { outgoing, incoming } = buildCandidateIndex(sayings, passages);
