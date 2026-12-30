import type { Metadata } from "next";
import { saans } from "@/components/brand/fonts";
import { buildCatalogContent } from "@/content/class-catalog";
import { resolvePublicContact } from "@/lib/cms/public";
import { CourseStudies } from "./CourseStudies";

export const metadata: Metadata = { title:"Estudos de cursos livres | Priscilla Castão", robots:{index:false,follow:false} };
export default async function CourseStudiesPage() {
  const contact = await resolvePublicContact();
  const { freeCourses } = buildCatalogContent(contact.catalogPrices);
  return <main id="conteudo" className={saans.className}><CourseStudies phone={contact.whatsappPhone} courses={freeCourses} /></main>;
}
