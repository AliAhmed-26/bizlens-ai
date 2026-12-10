import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "My Profile | BizLens AI",
    description: "View your BizLens AI account details and business workspace profile.",
};

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
    return children;
}
