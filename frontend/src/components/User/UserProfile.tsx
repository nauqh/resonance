interface UserProfileProps {
	name: string;
	subtitle: string;
	joined_at: string;
}

export default function UserProfile({ name, subtitle, joined_at }: UserProfileProps) {
	return (
		<div className="mb-10">
			<p className="label text-vermilion">Demo profile</p>
			<h1 className="display my-3 text-7xl">{name}</h1>
			<p className="text-muted">@{subtitle} · Joined {new Date(joined_at).toLocaleDateString("en-GB")}</p>
		</div>
	);
}
