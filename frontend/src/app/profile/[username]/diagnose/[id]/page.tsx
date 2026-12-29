import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/api";

// Components
import Diagnosis from "@/components/Diagnosis/Diagnosis";

const Page = ({ params }: PageProps<"/profile/[username]/diagnose/[id]">) => {
	return (
		<Suspense>
			{params.then(async ({ username, id }) => {
				const data = (await getUser(username))?.diagnoses[Number(id)]?.content;
				if (!data) notFound();

				return (
					<Diagnosis data={data}>
						<section className="mx-auto mb-8 grid max-w-5xl place-content-center">
							<Link href={`/profile/${username}`} className="button-alter">
								Back to profile
							</Link>
						</section>
					</Diagnosis>
				);
			})}
		</Suspense>
	);
};

export default Page;
