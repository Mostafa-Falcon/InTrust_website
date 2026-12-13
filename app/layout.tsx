import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InTrust | رحلات بين المدن ومشاوير المطار وتوصيل الطرود",
  description:
    "اكتشف خدمات InTrust للرحلات بين المدن، والتنقل من وإلى مطار برج العرب، وتوصيل الطرود. حمّل التطبيق أو ابدأ طلب الانضمام كسائق.",
  keywords: [
    "InTrust",
    "حجز رحلات",
    "رحلات بين المدن",
    "مطار برج العرب",
    "توصيل طرود",
    "الانضمام كسائق",
  ],
  openGraph: {
    title: "InTrust | مشوارك يبدأ بثقة",
    description:
      "رحلات بين المدن، مشاوير المطار، وتوصيل الطرود من خلال تطبيق InTrust.",
    type: "website",
    locale: "ar_EG",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
