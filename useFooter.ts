import { queryOptions, useQuery } from "@tanstack/react-query";
import type { PortableTextProps } from "@portabletext/react";
import { sanityClient } from "@/lib/sanity";
import { FOOTER_COMPANY_QUERY, FOOTER_PEOPLE_QUERY, FOOTER_VERBETE_QUERY } from "@/lib/queries";
import { VERBETE_TITLE } from "@/config/site";

// Texto rico do Sanity (parágrafos, negrito, listas...).
export type RichText = PortableTextProps["value"];

export type FooterCompany = {
  legalName: string | null;
  address: string | null;
  cityStateZip: string | null;
  googleMapsUrl: string | null;
  openingHours: string | null;
  generalEmail: string | null;
  generalPhone: string | null;
  instagram: string | null;
};

export type FooterPerson = {
  _id: string;
  name: string | null;
  whatsapp: string | null;
};

export type FooterVerbete = {
  title: string | null;
  textContent: RichText | null;
};

// Cada busca falha sozinha: se uma der erro, o resto do footer continua aparecendo.
export const companyQueryOptions = queryOptions({
  queryKey: ["footerCompany"],
  queryFn: async () => {
    try {
      return await sanityClient.fetch<FooterCompany | null>(FOOTER_COMPANY_QUERY, {}, { timeout: 10000 });
    } catch {
      return null;
    }
  },
  staleTime: 60_000,
});

export const peopleQueryOptions = queryOptions({
  queryKey: ["footerPeople"],
  queryFn: async () => {
    try {
      return await sanityClient.fetch<FooterPerson[]>(FOOTER_PEOPLE_QUERY, {}, { timeout: 10000 });
    } catch {
      return [] as FooterPerson[];
    }
  },
  staleTime: 60_000,
});

export const verbeteQueryOptions = queryOptions({
  queryKey: ["footerVerbete", VERBETE_TITLE],
  queryFn: async () => {
    try {
      return await sanityClient.fetch<FooterVerbete | null>(
        FOOTER_VERBETE_QUERY,
        { title: VERBETE_TITLE },
        { timeout: 10000 },
      );
    } catch {
      return null;
    }
  },
  staleTime: 60_000,
});

// O footer não trava a página: enquanto os dados chegam, essas partes ficam vazias.
export function useFooter() {
  const company = useQuery(companyQueryOptions);
  const people = useQuery(peopleQueryOptions);
  const verbete = useQuery(verbeteQueryOptions);
  return {
    company: company.data ?? null,
    people: people.data ?? [],
    verbete: verbete.data ?? null,
  };
}
