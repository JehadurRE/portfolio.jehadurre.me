import type { ResearchOutputInput } from "../schemas";

export const researchAreas = [
  {
    slug: "machine-learning-nlp",
    title: "Machine Learning & Bangla NLP",
    description:
      "Bengali speech emotion detection, low-resource script normalization, contextual spelling correction, and text-to-image synthesis.",
  },
  {
    slug: "edge-fog-cloud-systems",
    title: "Edge-Fog-Cloud Systems",
    description:
      "Low-latency hierarchical communication architectures for real-time traffic management, authentication, and distributed telemetry.",
  },
  {
    slug: "developer-web-engineering",
    title: "Systems & Web Engineering",
    description:
      "Zero-dependency native diagram compilers, HarfBuzz text shaping, deterministic Unicode transforms, and agentic developer infrastructure.",
  },
  {
    slug: "medical-ai-edtech",
    title: "Medical AI & Educational Tech",
    description:
      "Automated MRI brain tumor classification alongside institutional online assessment and verifiable credential workflows.",
  },
] as const;

export const researchOutputs = [
  {
    slug: "edge-fog-cloud-traffic-management",
    title:
      "Edge-Fog-Cloud Based Hierarchical Communication Network for Traffic Management System",
    authors: [
      "Jehad",
      "Md. Jobairul Hassan",
      "Yousuf Hossen",
      "Chandramallika Ahmed",
      "Shamim Akhter",
    ],
    year: 2026,
    outputType: "Book chapter",
    venue: "Visual Sensing and Ubiquitous Computing",
    status: "published",
    publicationDate: "2026-03-27",
    summary:
      "A hierarchical edge, fog, and cloud communication design for real-time traffic-management decisions, including authentication, processing placement, reduced latency, overtaking judgments, speed adjustments, and accident notifications.",
    evidence: [
      {
        label: "Publisher record and DOI (Taylor & Francis)",
        url: "https://doi.org/10.1201/9781003485803-11",
        kind: "publication",
      },
      {
        label: "ResearchGate publication record",
        url: "https://www.researchgate.net/publication/390932306_Edge-Fog-Cloud_Based_Hierarchical_Communication_Network_for_Traffic_Management_System",
        kind: "publication",
      },
      {
        label: "Google Scholar profile",
        url: "https://scholar.google.com/citations?user=xfSa-0oAAAAJ&hl=en",
        kind: "profile",
      },
    ],
  },
  {
    slug: "bengali-speech-emotion-sentiment",
    title: "Multiclass Emotion and Sentiment Detection from Bengali Speech",
    authors: [
      "Md. Jobairul Hassan",
      "Md. Jehad",
      "Yousuf Hossen",
      "Chondromollika Ahmed",
      "Shamim Akhter",
    ],
    year: 2025,
    outputType: "Research work",
    status: "ongoing",
    summary:
      "Ongoing work on multiclass emotion and sentiment detection from Bengali speech. No publication venue is publicly verified.",
    evidence: [
      {
        label: "Public research presentation",
        url: "https://www.canva.com/design/DAFiicoL_0c/Ese3UttXW348WFB6QKvuTQ/view",
        kind: "publication",
      },
    ],
  },
  {
    slug: "bangla-text-image-generation",
    title: "Fine-Grained Image Generation from Bangla Text Descriptions",
    authors: ["Md. Jehad", "Chondromollika Ahmed"],
    year: 2025,
    outputType: "Research work",
    status: "in-preparation",
    summary:
      "Work in preparation on generating detailed images from Bangla text descriptions using generative models. No publication venue is publicly verified.",
    evidence: [
      {
        label: "Public project document",
        url: "https://drive.google.com/file/d/1ejdHt_HPyqX2ZqtAp4FrvRZzA_NoJnF8/view",
        kind: "publication",
      },
    ],
  },
  {
    slug: "brain-tumor-mri-classification",
    title:
      "Automated Brain Tumor Detection and Classification using Machine Learning Techniques on MRI Images",
    authors: [
      "Yousuf Hossen",
      "Chondromollika Ahmed",
      "Md. Jehad",
      "Md. Jobairul Hassan",
      "Shamim Akhter",
    ],
    year: 2025,
    outputType: "Research work",
    status: "in-preparation",
    summary:
      "Work in preparation on machine-learning methods for automatically detecting and classifying brain tumors from MRI scans. No publication venue is publicly verified.",
    evidence: [
      {
        label: "Public research presentation",
        url: "https://www.canva.com/design/DAFsDMImDMU/uyss8iRDHZASGnqTI68qBg/view",
        kind: "publication",
      },
    ],
  },
] satisfies readonly ResearchOutputInput[];
