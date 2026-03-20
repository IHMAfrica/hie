import { defineConfig } from "orval";

export default defineConfig({
  authService: {
    input: "./assets/openapi.json",
    output: {
      mode: "single",
      target: "./lib/generated/api.ts",
      client: "react-query",
      override: {
        mutator: {
          path: "./lib/axios-instance.ts",
          name: "customInstance",
        },
        query: {
          useQuery: true,
          useMutation: true,
          signal: true,
        },
      },
    },
  },
});
