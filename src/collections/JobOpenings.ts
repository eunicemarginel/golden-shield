import type { CollectionConfig } from "payload";
import { indexNowHooks } from "@/hooks/indexNow";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { slugField } from "@/fields/slug";

export const JobOpenings: CollectionConfig = {
  slug: "job-openings",
  labels: {
    singular: "Job Opening",
    plural: "Job Openings",
  },
  admin: {
    group: "Content",
    useAsTitle: "title",
    defaultColumns: ["title", "employmentType", "isOpen"],
    description: "Job listings shown on /careers.",
  },
  // Tell Bing/IndexNow as soon as a live page changes.
  hooks: indexNowHooks((doc) => [`/careers/${doc.slug}`, "/careers"]),
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    slugField(),
    {
      name: "employmentType",
      type: "select",
      options: [
        { label: "Full-time", value: "full-time" },
        { label: "Part-time", value: "part-time" },
        { label: "Contract", value: "contract" },
      ],
      defaultValue: "full-time",
    },
    {
      name: "summary",
      type: "textarea",
      required: true,
    },
    {
      name: "heroImage",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Portrait photo, 15x21cm. Upload as <slug>.jpg in Media, then pick it here.",
      },
    },
    {
      name: "body",
      type: "richText",
      editor: lexicalEditor(),
    },
    {
      name: "isOpen",
      type: "checkbox",
      defaultValue: true,
      admin: {
        position: "sidebar",
        description: "Uncheck to hide from the Careers page without deleting.",
      },
    },
  ],
};
