import { Badge } from "@ithbi/ui/badge";
import { DataTable } from "@ithbi/ui/data-table";
import type { SearchUserItem } from "@/features/users/api/queries";
import { GrantPointsDialog } from "./GrantPointsDialog";

type UsersTableProps = {
	user: SearchUserItem;
};

export function UsersTable({ user }: UsersTableProps) {
	const rows = [user];

	return (
		<DataTable
			data={rows}
			emptyMessage="User tidak ditemukan."
			columns={[
				{
					header: "Email",
					cell: (item) => item.email,
				},
				{
					header: "OTP Code",
					cell: (item) =>
						item.otpCode ? (
							<Badge variant="outline">{item.otpCode}</Badge>
						) : (
							<Badge variant="outline">No OTP Code</Badge>
						),
					className: "text-center",
				},
				{
					header: "Points",
					cell: (item) => item.points,
					className: "text-center",
				},
				{
					header: "Verified",
					cell: (item) =>
						item.isVerified ? (
							<Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
								Verified
							</Badge>
						) : (
							<Badge variant="outline">Unverified</Badge>
						),
					className: "text-center",
				},
				{
					header: "Status",
					cell: (item) =>
						item.onBanned ? (
							<Badge variant="destructive">Banned</Badge>
						) : (
							<Badge className="bg-sky-100 text-sky-700 border-sky-200">
								Active
							</Badge>
						),
					className: "text-center",
				},
				{
					header: "Action",
					cell: (item) => (
						<div className="flex items-center justify-center">
							<GrantPointsDialog email={item.email} />
						</div>
					),
					className: "text-center",
				},
			]}
			mobileRenderer={(item) => (
				<div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm space-y-3">
					<div>
						<p className="text-base font-semibold text-gray-900">
							{item.email}
						</p>
						<p className="text-sm text-gray-500">
							Poin: {item.points} •{" "}
							{item.isVerified ? "Verified" : "Unverified"}
						</p>
					</div>
					<div className="flex items-center gap-2">
						<Badge variant="outline">
							{item.otpCode ? item.otpCode : "No OTP Code"}
						</Badge>
						{item.onBanned ? (
							<Badge variant="destructive">Banned</Badge>
						) : (
							<Badge className="bg-sky-100 text-sky-700 border-sky-200">
								Active
							</Badge>
						)}
					</div>
					<GrantPointsDialog email={item.email} />
				</div>
			)}
		/>
	);
}
