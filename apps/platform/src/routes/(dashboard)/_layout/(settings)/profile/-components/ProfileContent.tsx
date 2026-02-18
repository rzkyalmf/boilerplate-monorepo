import {
	Calendar,
	Edit3,
	Mail,
	MapPin,
	Phone,
	ShieldCheck,
	VenusAndMars,
} from "lucide-react";
import { useMe } from "@/features/auth/api/queries";

export function ProfileContent() {
	const { data: userRes, isLoading } = useMe();
	const user = userRes?.data;

	if (isLoading) {
		return (
			<div className="profile-loading-wrapper">
				<div className="profile-spinner" />
			</div>
		);
	}

	const initials = user?.name ? user.name.charAt(0).toUpperCase() : "U";

	return (
		<div className="profile-page-wrapper">
			<div className="profile-main-layout">
				{/* SIDEBAR (LEFT) */}
				<aside className="profile-sidebar">
					<div className="profile-avatar-circle">{initials}</div>
					<h2 className="profile-sidebar-name">{user?.name || "Nama User"}</h2>
					<p className="profile-sidebar-email">{user?.email}</p>
					<span className="profile-badge-role">{user?.role || "STUDENT"}</span>

					<div className="profile-sidebar-divider" />
				</aside>

				{/* CONTENT (RIGHT) */}
				<main className="profile-content-main">
					<header className="profile-content-header">
						<div>
							<h3 className="profile-content-title">Informasi Akun</h3>
							<p className="profile-content-subtitle">
								Detail akun Anda di ANB Academy
							</p>
						</div>
						<button type="button" className="profile-edit-btn">
							<Edit3 className="h-3.5 w-3.5" />
							Edit
						</button>
					</header>

					<div className="profile-form-grid">
						{/* NclassName="profile-form-field">
							<span className="profile-label">Nama Lengkap</span>
							<div className="profile-input-wrapper">
								<User className="profile-input-icon" />
								<span className="profile-input-value">{user?.name}</span>
							</div>
						</div>

						{/* Email */}
						<div className="profile-form-field">
							<span className="profile-label">Email</span>
							<div className="profile-input-wrapper">
								<Mail className="profile-input-icon" />
								<span className="profile-input-value">{user?.email}</span>
							</div>
						</div>

						{/* Jenis Kelamin */}
						<div className="profile-form-field">
							<span className="profile-label">Jenis Kelamin</span>
							<div className="profile-input-wrapper">
								<VenusAndMars className="profile-input-icon" />
								<span className="profile-input-value">Ikhwan (Laki-laki)</span>
							</div>
						</div>

						{/* Nomor WhatsApp */}
						<div className="profile-form-field">
							<span className="profile-label">Nomor WhatsApp</span>
							<div className="profile-input-wrapper">
								<Phone className="profile-input-icon" />
								<span className="profile-input-value">
									{user?.phoneNumber || "-"}
								</span>
							</div>
						</div>

						{/* Tanggal Lahir */}
						<div className="profile-form-field">
							<span className="profile-label">Tanggal Lahir</span>
							<div className="profile-input-wrapper">
								<Calendar className="profile-input-icon" />
								<span className="profile-input-value">-</span>
							</div>
						</div>

						{/* Role */}
						<div className="profile-form-field">
							<span className="profile-label">Role</span>
							<div className="profile-input-wrapper">
								<ShieldCheck className="profile-input-icon" />
								<span className="profile-input-value">
									{user?.role || "STUDENT"}
								</span>
							</div>
						</div>

						{/* Negara */}
						<div className="profile-form-field">
							<span className="profile-label">Negara</span>
							<div className="profile-input-wrapper">
								<MapPin className="profile-input-icon" />
								<span className="profile-input-value">Indonesia</span>
							</div>
						</div>

						{/* Alamat Lengkap */}
						<div className="profile-form-field profile-form-field-full">
							<span className="profile-label">Alamat Lengkap</span>
							<div className="profile-input-wrapper">
								<MapPin className="profile-input-icon" />
								<span className="profile-input-value">-</span>
							</div>
						</div>

						{/* Terdaftar Sejak */}
						<div className="profile-form-field">
							<span className="profile-label">Terdaftar Sejak</span>
							<div className="profile-input-wrapper">
								<Calendar className="profile-input-icon" />
								<span className="profile-input-value">13 Januari 2026</span>
							</div>
						</div>
					</div>
				</main>
			</div>
		</div>
	);
}
