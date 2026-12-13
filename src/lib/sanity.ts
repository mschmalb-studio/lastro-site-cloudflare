import { createClient } from "@sanity/client";

// Único client: leitura pública, sem token.
export const sanityClient = createClient({
  projectId: "bsufhbet",
  dataset: "production",
  apiVersion: "2024-01-01",
  useCdn: true,
});