import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { checkupQuery, fetchJson, type Data } from "@/api";
import Diagnose from "@/components/Diagnosis/Diagnose";
import Loading from "@/components/Loading/Loading";

async function Answer({ searchParams }: PageProps<"/fetch">) {
	const query = checkupQuery(await searchParams);
	if (!query.size) redirect("/input");
	const data = await fetchJson<Data>(`/diagnosis?${query}`).catch(() => null);
	if (!data) {
		return (
			<main className="shell my-auto py-16 text-center">
				<h1 className="display text-6xl">We couldn’t read that chart.</h1>
				<p className="my-6">Check your selections or try a sample case if the clinic is offline.</p>
				<Link href="/input" className="button">Back to checkup</Link>
			</main>
		);
	}
	return <Diagnose data={data} />;
}

export default function Fetch(props: PageProps<"/fetch">) {
	return <Suspense fallback={<Loading />}><Answer {...props} /></Suspense>;
}
