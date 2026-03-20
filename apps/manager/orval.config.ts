import { defineConfig } from "orval";

export default defineConfig({
  manager: {
    input: "./assets/openapi.json",
    output: {
      mode: "single",
      target: "./lib/generated/api.ts",
      client: "react-query",
      httpClient: "axios",
      override: {
        mutator: {
          path: "./lib/axios-instance.ts",
          name: "customInstance",
        },
      },
    },
  },
});
