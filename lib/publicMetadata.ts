import type { Metadata } from "next";
import { defaultSiteContent } from "@/data/siteContent";

type FirestoreStringValue = {
  stringValue?: string;
};

type FirestoreMetadataResponse = {
  fields?: {
    seo?: {
      mapValue?: {
        fields?: {
          title?: FirestoreStringValue;
          description?: FirestoreStringValue;
          image?: FirestoreStringValue;
        };
      };
    };
  };
};

const siteUrl = "https://edmundckj.com";

function getImageUrl(value: string) {
  try {
    const imageUrl = new URL(value, siteUrl);
    if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
      throw new Error("The link preview image must use HTTP or HTTPS.");
    }
    return imageUrl.toString();
  } catch (error) {
    console.error("Invalid SEO preview image URL; using the default image.", error);
    return new URL(defaultSiteContent.seo.image, siteUrl).toString();
  }
}

async function readSeoSettings() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!projectId || !apiKey) return defaultSiteContent.seo;

  const endpoint = new URL(
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/edmund/content`,
  );
  endpoint.searchParams.set("key", apiKey);

  try {
    const response = await fetch(endpoint, { cache: "no-store" });
    if (!response.ok) {
      if (response.status !== 404) {
        console.error(`Could not load SEO settings from Firestore (${response.status}).`);
      }
      return defaultSiteContent.seo;
    }

    const document = (await response.json()) as FirestoreMetadataResponse;
    const fields = document.fields?.seo?.mapValue?.fields;
    return {
      title: fields?.title?.stringValue || defaultSiteContent.seo.title,
      description:
        fields?.description?.stringValue || defaultSiteContent.seo.description,
      image: fields?.image?.stringValue || defaultSiteContent.seo.image,
    };
  } catch (error) {
    console.error("Could not load SEO settings from Firestore.", error);
    return defaultSiteContent.seo;
  }
}

export async function getPublicMetadata(): Promise<Metadata> {
  const seo = await readSeoSettings();
  const image = getImageUrl(seo.image);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: seo.title,
      template: "%s | Edmund Chong",
    },
    description: seo.description,
    openGraph: {
      type: "website",
      siteName: "Edmund Chong",
      title: seo.title,
      description: seo.description,
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [image],
    },
  };
}
