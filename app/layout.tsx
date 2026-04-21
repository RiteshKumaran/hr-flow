import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlowHR – HR Workflow Designer",
  description: "Visual HR Workflow Designer: drag-and-drop canvas, node configuration, simulation sandbox.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  );
}
