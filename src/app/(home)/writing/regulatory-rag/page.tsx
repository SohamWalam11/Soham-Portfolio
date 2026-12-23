import { PostLayout } from "@/components/post-layout";
import { FlowExplorer } from "@/components/flow-explorer";
import { H2, P, Quote } from "@/components/prose";
import { experience } from "@/data/profile";

const choiceFlow = experience.find((e) => e.company === "Choice TechLab")?.flow?.steps ?? [];

export const metadata = { title: "Grounding RAG over 3,581 SEBI regulatory documents" };

export default function Page() {
  return (
    <PostLayout slug="regulatory-rag">
      <P>
        At Choice TechLab I built a production RAG backend for regulatory intelligence on AWS. In compliance work an answer without a source is useless, so
        grounding was the main requirement.
      </P>
      <P>Click a stage to see what runs inside it:</P>
      <figure className="my-6 overflow-hidden rounded-lg border">
        <FlowExplorer steps={choiceFlow} />
      </figure>

      <H2>Ingestion</H2>
      <P>
        3,581 SEBI regulatory documents go through Amazon S3, Textract, Step Functions and ECS/Fargate for OCR, validation, metadata extraction, chunking and
        embeddings.
      </P>

      <H2>Retrieval: vectors plus a graph</H2>
      <P>
        Vector search in Milvus finds passages that mean the same thing. Regulations also refer to each other, so Amazon Neptune holds a graph of those
        relationships.
      </P>
      <Quote>TODO: give an example question where the graph found something vector search missed.</Quote>

      <H2>Retrieval, reasoning, validation, citation</H2>
      <P>
        Answers on Amazon Bedrock go through four steps: retrieve, reason, validate, then cite. Every answer points back to the source text it relies on.
      </P>

      <H2>Caching</H2>
      <P>ElastiCache for Redis caches top-k retrieval results, which cuts repeated vector-search calls.</P>
      <Quote>TODO: add the latency or cost difference the cache made.</Quote>
    </PostLayout>
  );
}
