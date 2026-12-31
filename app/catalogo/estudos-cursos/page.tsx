import type { Metadata } from "next";
import { saans } from "@/components/brand/fonts";
import { buildCatalogContent } from "@/content/class-catalog";
import { getBookingSettings } from "@/lib/scheduling-service";
import { CourseStudies } from "./CourseStudies";

// Redone when something is saved in the panel (refreshSite). The hour only covers what changes outside of it.
export const revalidate = 3600;
export const metadata: Metadata = { title:"Estudos de cursos livres | Priscilla Castão", robots:{index:false,follow:false} };
export default async function CourseStudiesPage() {
  const contact = await getBookingSettings({ readyMade: true });
  const { freeCourses } = buildCatalogContent(contact.catalogPrices);
  return <main id="conteudo" className={saans.className}><CourseStudies phone={contact.whatsappPhone} courses={freeCourses} /></main>;
}
