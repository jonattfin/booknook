"use client";

import Link from "next/link";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { usePreferences } from "@/components/preferences-context";
import { useCart } from "@/components/cart-context";

const publicNav = {
  en: { search: "Search", community: "Community", about: "About", signIn: "Sign in" },
  es: { search: "Explorar", community: "Comunidad", about: "Acerca de", signIn: "Iniciar sesión" },
  fr: { search: "Rechercher", community: "Communauté", about: "À propos", signIn: "Se connecter" },
  ro: { search: "Caută", community: "Comunitate", about: "Despre", signIn: "Conectare" },
};

export function PublicHeader() {
  const { locale } = usePreferences();
  const { count } = useCart();
  const copy = publicNav[locale];
  return (
    <Flex h="82px" align="center" justify="space-between" borderBottom="1px solid var(--line)">
      <Logo />
      <Flex as="nav" gap={6} align="center" ml="auto">
        <Link href="/search"><Text fontSize="sm" fontWeight="700">{copy.search}</Text></Link>
        <Link href="/community"><Text fontSize="sm" fontWeight="700">{copy.community}</Text></Link>
        <Link href="/about"><Text fontSize="sm" fontWeight="700">{copy.about}</Text></Link>
        <Box as="span" w="1px" h="24px" bg="var(--line)" mx={2} />
        <ThemeToggle />
        <Button asChild size="sm" bg="#d4a72c" color="#332f28" aria-label={`Cart with ${count} books`}><Link href="/app/cart">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="20" r="1" fill="currentColor" /><circle cx="18" cy="20" r="1" fill="currentColor" /><path d="M3 4h2l2.4 10.2A2 2 0 009.35 16H18a2 2 0 001.92-1.45L21 9H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Cart · {count}
        </Link></Button>
        <Button asChild size="sm" variant="outline" aria-label="Sign in"><Link href="/login">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" /><path d="M4 21c.8-4 3.5-6 8-6s7.2 2 8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          {copy.signIn}
        </Link></Button>
      </Flex>
    </Flex>
  );
}
