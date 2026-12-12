"use client";

import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import type { ReactNode } from "react";
import { PreferencesProvider } from "@/components/preferences-context";
import { CartProvider } from "@/components/cart-context";

const client = new ApolloClient({
  cache: new InMemoryCache(),
  link: new HttpLink({
    uri: process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "/graphql",
  }),
});

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ApolloProvider client={client}>
      <PreferencesProvider>
        <CartProvider>
          <ChakraProvider value={defaultSystem}>{children}</ChakraProvider>
        </CartProvider>
      </PreferencesProvider>
    </ApolloProvider>
  );
}
