"use client";

import Link from "next/link";
import { Box, Flex, Text } from "@chakra-ui/react";
import { Logo } from "./logo";
import { usePreferences, type AppLocale, type AppTheme } from "./preferences-context";

const copy = {
  en: {
    description: "A used-book marketplace for fair prices and trusted exchanges.",
    explore: "Explore",
    myBooks: "Sell a book",
    profile: "Profile",
    rights: "Built for used-book marketplaces.",
    language: "Language",
    theme: "Theme",
  },
  es: {
    description: "Una biblioteca vecinal para compartir libros y fortalecer comunidades.",
    explore: "Explorar",
    myBooks: "Mis libros",
    profile: "Perfil",
    rights: "Creado para compartir libros en el vecindario.",
    language: "Idioma",
    theme: "Tema",
  },
  fr: {
    description: "Une bibliotheque de quartier pour partager des livres et renforcer les communautes.",
    explore: "Explorer",
    myBooks: "Mes livres",
    profile: "Profil",
    rights: "Concu pour le partage de livres entre voisins.",
    language: "Langue",
    theme: "Theme",
  },
};

function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 2V5M12 19V22M2 12H5M19 12H22M4.93 4.93L7.05 7.05M16.95 16.95L19.07 19.07M19.07 4.93L16.95 7.05M7.05 16.95L4.93 19.07" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 15.2A8.5 8.5 0 018.8 4 8.5 8.5 0 1020 15.2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function Footer() {
  const { locale, theme, setLocale, setTheme } = usePreferences();
  const text = copy[locale];

  return (
    <Box as="footer" borderTop="1px solid var(--line)" bg="var(--panel)" mt="48px">
      <Flex
        maxW="1450px"
        mx="auto"
        px={{ base: 4, md: 6 }}
        py={{ base: 8, md: 10 }}
        direction={{ base: "column", md: "row" }}
        justify="space-between"
        align={{ base: "start", md: "center" }}
        gap={8}
      >
        <Box>
          <Logo href="/" compact />
          <Text mt={4} maxW="380px" fontSize="sm" color="var(--muted)">
            {text.description}
          </Text>
        </Box>

        <Flex gap={{ base: 6, md: 10 }} direction={{ base: "column", sm: "row" }} align={{ base: "start", sm: "center" }}>
          <Flex gap={4} fontSize="sm" color="var(--muted)">
            <Link href="/search">{text.explore}</Link>
            <Link href="/app/seller/listings/new">{text.myBooks}</Link>
            <Link href="/app/profile">{text.profile}</Link>
          </Flex>

          <Flex gap={3} align="center">
            <Flex direction="column" gap={1}>
              <Text fontSize="10px" textTransform="uppercase" letterSpacing="0.08em" color="var(--muted)">
                {text.language}
              </Text>
              <select
                aria-label={text.language}
                value={locale}
                onChange={(event) => setLocale(event.target.value as AppLocale)}
                style={{ height: "36px", minWidth: "82px", border: "1px solid var(--line)", borderRadius: "999px", background: "var(--panel)", color: "var(--foreground)", padding: "0 10px" }}
              >
                <option value="en">English</option>
                <option value="es">Espanol</option>
                <option value="fr">Francais</option>
              </select>
            </Flex>

            <Flex direction="column" gap={1}>
              <Text fontSize="10px" textTransform="uppercase" letterSpacing="0.08em" color="var(--muted)">
                {text.theme}
              </Text>
              <Flex h="36px" p="3px" border="1px solid var(--line)" borderRadius="999px" bg="var(--panel-raised)" align="center">
                {(["light", "dark"] as AppTheme[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-label={`${option} theme`}
                    aria-pressed={theme === option}
                    onClick={() => setTheme(option)}
                    style={{
                      width: "30px",
                      height: "30px",
                      border: 0,
                      borderRadius: "999px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: theme === option ? "var(--foreground)" : "transparent",
                      color: theme === option ? "var(--background)" : "var(--muted)",
                      cursor: "pointer",
                    }}
                  >
                    {option === "light" ? <SunIcon /> : <MoonIcon />}
                  </button>
                ))}
              </Flex>
            </Flex>
          </Flex>
        </Flex>
      </Flex>
      <Text px={{ base: 4, md: 6 }} py={4} borderTop="1px solid var(--line)" textAlign="center" fontSize="11px" color="var(--muted)">
        © 2026 BookNook · {text.rights}
      </Text>
    </Box>
  );
}
