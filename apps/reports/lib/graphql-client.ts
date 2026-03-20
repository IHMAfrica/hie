import axios from "axios";

const GRAPHQL_ENDPOINT =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "http://localhost:7080/graphql";

export interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string; locations?: unknown; path?: unknown }>;
}

export function fetcher<TData, TVariables>(
  query: string,
  variables?: TVariables,
  headers?: RequestInit["headers"],
): () => Promise<TData> {
  return async () => {
    const response = await axios.post<GraphQLResponse<TData>>(
      GRAPHQL_ENDPOINT,
      { query, variables },
      {
        headers: {
          "Content-Type": "application/json",
          ...(headers as Record<string, string> | undefined),
        },
      },
    );

    const { data, errors } = response.data;

    if (errors?.length) {
      const messages = errors.map((e) => e.message).join(", ");
      throw new Error(`GraphQL Error: ${messages}`);
    }

    if (data === undefined) {
      throw new Error("No data returned from GraphQL endpoint");
    }

    return data;
  };
}
