import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: ["./assets/schema.graphqls", "./assets/lab_analytics.graphqls"],
  documents: ["./types/graphql/**/*.graphql", "./types/graphql/**/*.gql"],
  ignoreNoDocuments: true,
  generates: {
    "types/generated/graphql.ts": {
      plugins: ["typescript", "typescript-operations", "typescript-react-query"],
      config: {
        fetcher: {
          func: "../../lib/graphql-client#fetcher",
          isReactHook: false,
        },
        exposeQueryKeys: true,
        exposeFetcher: true,
        withHooks: true,
        reactQueryVersion: 5,
      },
    },
  },
};

export default config;
