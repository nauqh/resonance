import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
const display = Instrument_Serif({
	subsets: ["latin"],
	weight: "400",
	style: ["normal", "italic"],
	variable: "--font-instrument",
});

export const metadata: Metadata = {
	title: "Musicotherapy | A music taste clinic",
	description: "Tell us the songs you keep on repeat. Get a playful diagnosis of your music taste and a nine-song prescription.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html lang="en" className={`${sans.variable} ${display.variable}`}>
			<body className="flex min-h-svh flex-col bg-paper font-sans text-ink antialiased">
				<Header />
				{children}
				<Footer />
				<Toaster position="top-center" />
			</body>
		</html>
	);
}
