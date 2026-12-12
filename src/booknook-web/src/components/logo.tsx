import Link from "next/link";
import { Box, Flex, Mark, Text } from "@chakra-ui/react";

interface LogoProps {
  href?: string;
  compact?: boolean;
}

export function Logo({ href = "/", compact = false }: LogoProps) {
  const mark = (
    <Flex align="center" gap="10px" flexShrink={0}>
      <Box
        as="span"
        w={compact ? "34px" : "42px"}
        h={compact ? "34px" : "42px"}
        position="relative"
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        borderRadius="12px"
        bg="var(--inverse)"
        boxShadow="5px 5px 0 #f1b9ac"
        transition="transform 180ms ease"
        _hover={{ transform: "rotate(-3deg) translateY(-1px)" }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3.5 5.25C6.25 4.65 9.1 5.2 12 7.35V19.1C9.15 17.15 6.35 16.55 3.5 17.15V5.25Z"
            stroke="#fff"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 5.25C17.75 4.65 14.9 5.2 12 7.35V19.1C14.85 17.15 17.65 16.55 20.5 17.15V5.25Z"
            stroke="#fff"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path d="M12 7.35V19.1" stroke="#ff8066" strokeWidth="1.55" />
        </svg>
      </Box>
      <Text
        fontWeight="800"
        fontSize={compact ? "20px" : "22px"}
        letterSpacing="-0.055em"
        lineHeight="1"
        color="var(--foreground)"
      >
        Book
        <Mark
          bg="transparent"
          color="#b53d57"
          fontStyle="italic"
          fontWeight="600"
          position="relative"
          _after={{
            content: '""',
            position: "absolute",
            left: "-1px",
            right: "-2px",
            bottom: "-3px",
            height: "2px",
            borderRadius: "full",
            bg: "#ff8066",
            transform: "rotate(-2deg)",
          }}
        >
          Nook
        </Mark>
      </Text>
    </Flex>
  );

  return <Link href={href} aria-label="BookNook home" style={{ textDecoration: "none" }}>{mark}</Link>;
}
