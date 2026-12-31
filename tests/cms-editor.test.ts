import { describe, expect, it } from "vitest";
import { pageBlocks } from "@/content/landing-pages/page-content";
import { defaults, sections, validateContent } from "@/lib/cms/catalog";
import { editableField, editorGroups, getAt } from "@/lib/cms/editor-structure";
describe("visual editor boundaries",() => {
  const campaign = defaults["forro-do-zero"];
  it("rejects identifier, route, prototype and unknown field messages",() => {
    for (const field of ["id","route","opening.__proto__.title","constructor.prototype","navigation.0.target","opening.image.src","questions.items.999.answer"]) expect(editableField(campaign,field)).toBeNull();
  });
  it("binds repeated copy to its precise section and collection index",() => {
    expect(editableField(campaign,"questions.items.1.question")?.value).toBe(campaign.questions.items[1].question);
    expect(editableField(campaign,"opening.image")?.kind).toBe("image");
  });
  it("does not let comments change owner or order",() => {
    const next = structuredClone(campaign); next.comments.quotes.reverse();
    expect(() => validateContent({...defaults,"forro-do-zero":next})).toThrow("preservados");
  });
  it("reaches every new block from the panel",() => {
    const reachable = sections.flatMap(section => editorGroups(section.id).flatMap(group => group.paths.map(path => path[0])));
    expect(pageBlocks.filter(block => !reachable.includes(block))).toEqual([]);
    for (const section of sections) for (const { paths } of editorGroups(section.id)) for (const path of paths) expect(getAt(campaign,path),path.join(".")).toBeDefined();
  });
});
