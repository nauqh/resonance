import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/api";
import Loading from "@/components/Loading/Loading";
import Receipt from "@/components/Receipt/Receipt";
import DisplayCard from "@/components/User/DisplayCard";
import Tabs from "@/components/User/Tabs";
import UserProfile from "@/components/User/UserProfile";

async function Profile({ params }: PageProps<"/profile/[username]">) {
	const { username } = await params;
	const user = await getUser(username);
	if (!user) notFound();

	return (
		<main className="shell max-w-4xl! py-10">
			<UserProfile name={user.name} subtitle={username} joined_at={user.created_at} />
			<Tabs tabs={{
				Diagnoses: user.diagnoses.map(({ content }, index) => (
					<DisplayCard key={index} content={content} href={`/profile/${encodeURIComponent(username)}/diagnose/${index}`} />
				)),
				Receipts: user.diagnoses.map(({ content }, index) => <Receipt key={index} data={content} />),
			}} />
		</main>
	);
}

export default function Page(props: PageProps<"/profile/[username]">) {
	return <Suspense fallback={<Loading />}><Profile {...props} /></Suspense>;
}
