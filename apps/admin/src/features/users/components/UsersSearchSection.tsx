import { Button } from "@ithbi/ui/button";
import { Input } from "@ithbi/ui/input";
import { useState } from "react";
import toast from "react-hot-toast";
import { useSearchRegisteredUser } from "@/features/users/api/queries";
import { UsersTable } from "./UsersTable";

export function UsersSearchSection() {
	const [email, setEmail] = useState("");
	const [searchedEmail, setSearchedEmail] = useState("");
	const searchUser = useSearchRegisteredUser();

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		const trimmed = email.trim();
		if (!trimmed) {
			toast.error("Email wajib diisi");
			return;
		}
		setSearchedEmail(trimmed);
		searchUser.mutate(trimmed);
	};

	const isIdle = !searchedEmail && !searchUser.isPending;
	const hasError = searchUser.isError;
	const user = searchUser.data ?? null;

	return (
		<div className="w-full space-y-6">
			<form
				onSubmit={handleSubmit}
				className="flex max-w-[720px] mx-auto flex-col sm:flex-row gap-3"
			>
				<Input
					name="email"
					type="email"
					required
					placeholder="Cari email user..."
					value={email}
					onChange={(event) => setEmail(event.target.value)}
				/>
				<div className="flex gap-2">
					<Button type="submit" disabled={searchUser.isPending}>
						{searchUser.isPending ? "Mencari..." : "Cari"}
					</Button>
				</div>
			</form>

			{isIdle ? (
				<p className="text-center text-gray-500">
					Silakan masukkan email untuk mencari user.
				</p>
			) : null}

			{hasError ? (
				<p className="text-center text-gray-500">
					{searchUser.error?.message ?? "User tidak ditemukan."}
				</p>
			) : null}

			{!searchUser.isPending && !hasError && user ? (
				<UsersTable user={user} />
			) : null}
		</div>
	);
}
