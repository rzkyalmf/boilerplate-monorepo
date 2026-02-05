import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: App });

function App() {
	return (
		<div>
			<h1>Hello, World Admin!</h1>
		</div>
	);
}
