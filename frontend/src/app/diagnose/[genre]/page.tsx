import { notFound } from "next/navigation";
import { toSlug } from "@/api";
import Sample from "@/assets/data/sample.json";
import Diagnose from "@/components/Diagnosis/Diagnose";

const genres = new Map(
	Object.entries(Sample).map(([name, data]) => [toSlug(name), data])
);

export const generateStaticParams = () =>
	[...genres.keys()].map((genre) => ({ genre }));

const Page = async ({ params }: PageProps<"/diagnose/[genre]">) => {
	const data = genres.get((await params).genre);
	if (!data) notFound();

	return <Diagnose data={data} />;
};

export default Page;
