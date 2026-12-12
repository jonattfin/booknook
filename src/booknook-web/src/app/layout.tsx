import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";
import { Box, Container, Flex } from "@chakra-ui/react";
import { Footer } from "@/components/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BookNook",
  description: "Buy and sell used books with clear condition, price, and shipping.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body>
        <Providers>
          <Flex minH="100vh" direction="column" bg="var(--background)" color="var(--foreground)">
            <Box flex="1">
              <Container maxW="1450px" minH="100vh" px={{ base: 4, md: 6 }} mx="auto">
                {children}
              </Container>
            </Box>
            <Footer />
          </Flex>
        </Providers>
      </body>
    </html>
  );
}
