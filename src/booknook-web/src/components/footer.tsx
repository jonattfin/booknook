"use client";

import Link from "next/link";
import { Box, Flex, NativeSelect, Text } from "@chakra-ui/react";
import { Logo } from "./logo";
import { usePreferences, type AppLocale } from "./preferences-context";

const copy = {
  en: {
    description: "A circular book community for fair exchanges and a healthier planet.",
    explore: "Explore",
    myBooks: "Sell a book",
    profile: "Profile",
    rights: "Supporting the circular economy and 1% for the Planet. One tree planted for every 10 books sold.",
    language: "Language",
    theme: "Theme",
  },
  es: {
    description: "Una comunidad circular de libros usados para intercambios y un planeta mas saludable.",
    explore: "Explorar",
    myBooks: "Mis libros",
    profile: "Perfil",
    rights: "Apoyamos la economia circular y 1% for the Planet. Plantamos un arbol por cada 10 libros vendidos.",
    language: "Idioma",
    theme: "Tema",
  },
  fr: {
    description: "Une communaute circulaire de livres d'occasion pour des echanges plus responsables.",
    explore: "Explorer",
    myBooks: "Mes livres",
    profile: "Profil",
    rights: "Nous soutenons l'economie circulaire et 1% for the Planet. Un arbre plante tous les 10 livres vendus.",
    language: "Langue",
    theme: "Theme",
  },
  ro: {
    description: "O comunitate circulară de carte pentru schimburi corecte și o planetă mai sănătoasă.",
    explore: "Explorează",
    myBooks: "Vinde o carte",
    profile: "Profil",
    rights: "Susținem economia circulară și 1% for the Planet. Plantăm un copac la fiecare 10 cărți vândute.",
    language: "Limbă",
    theme: "Temă",
  },
};

export function Footer() {
  const { locale, setLocale } = usePreferences();
  const text = copy[locale];

  return (
    <Box as="footer" borderTop="1px solid var(--line)" bg="var(--panel)" mt="48px">
      <Flex
        maxW="1450px"
        mx="auto"
        px={{ base: 4, md: 6 }}
        py={{ base: 7, md: 8 }}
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

        <Flex gap={{ base: 5, md: 8 }} direction={{ base: "column", sm: "row" }} align={{ base: "start", sm: "center" }} ml={{ base: 0, md: "auto" }}>
          <Flex as="nav" gap={6} fontSize="sm" fontWeight="700" color="var(--foreground)">
            <Link href="/search">{text.explore}</Link>
            <Link href="/app/seller/listings/new">{text.myBooks}</Link>
            <Link href="/app/profile">{text.profile}</Link>
            <Link href="/community">Community</Link>
            <Link href="/about">About</Link>
          </Flex>

          <Flex gap={3} align="center">
            <Flex direction="column" gap={1} align="center" minW="82px">
              <Text fontSize="10px" textTransform="uppercase" letterSpacing="0.08em" color="var(--muted)" textAlign="center" w="full">
                {text.language}
              </Text>
              <NativeSelect.Root size="sm" w="82px">
                <NativeSelect.Field
                  aria-label={text.language}
                  value={locale}
                  onChange={(event) => setLocale(event.target.value as AppLocale)}
                  borderRadius="999px"
                  h="36px"
                  textAlign="center"
                  px={2}
                >
                  <option value="en">English</option>
                  <option value="es">Espanol</option>
                  <option value="fr">Francais</option>
                  <option value="ro">Română</option>
                </NativeSelect.Field>
              </NativeSelect.Root>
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
