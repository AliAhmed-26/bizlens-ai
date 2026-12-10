import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Documents | BizLens AI",
    description: "Upload, organize, and manage your business CSV and Excel files in BizLens AI.",
};

export default function DocumentsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
