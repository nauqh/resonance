interface Item {
	name: string;
	artist: string;
	duration: string;
}

interface ReceiptItemsProps {
	items: Item[];
}

export const calculateDuration = (items: Item[]): string => {
	if (items.some((item) => !item.duration)) return "N/A";
	const totalSeconds = items.reduce((total, item) => {
		const [minutes, seconds] = item.duration.split(":").map(Number);
		return total + minutes * 60 + seconds;
	}, 0);

	const minutes = Math.floor(totalSeconds / 60);
	const formattedSeconds = (totalSeconds % 60).toString().padStart(2, "0");

	return `${minutes}:${formattedSeconds}`;
};

const ReceiptItems = ({ items }: ReceiptItemsProps) => {
	return (
		<tbody>
			{items.map((item, index) => (
				<tr key={index}>
					<td>{index + 1}</td>
					<td className="w-4/5 py-1">
						{item.name} - {item.artist}
					</td>
					<td className="text-right">{item.duration || "-"}</td>
				</tr>
			))}
		</tbody>
	);
};

export default ReceiptItems;
