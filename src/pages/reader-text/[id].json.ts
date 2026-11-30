import type { APIRoute, GetStaticPaths } from "astro";
import passages from "../../../research/index/passages.json";
import chapters from "../../../research/text/webp-nt.json";
import { webpExcerpt } from "../../lib/webp-reader.mjs";

export const getStaticPaths = (() =>
  passages.map(passage => ({ params: { id: passage.id }, props: { passage } }))
) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  Response.json(webpExcerpt(props.passage, chapters));
