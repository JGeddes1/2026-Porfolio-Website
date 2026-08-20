import { t as content_default } from "../main.mjs";
import { Link } from "react-router";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/gui/routes/Home.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/Home.tsx");
function Home() {
	const { profile, projects } = content_default;
	const featured = projects.filter((p) => p.featured);
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-14",
		children: [/* @__PURE__ */ jsxs("section", { children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-accent glow",
				children: profile.role
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "mt-3 text-4xl font-bold tracking-tight sm:text-5xl",
				children: profile.name
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-5 max-w-2xl text-lg text-fg-dim",
				children: profile.tagline
			})
		] }), /* @__PURE__ */ jsxs("section", { children: [
			/* @__PURE__ */ jsx("h2", {
				className: "text-sm text-fg-dim",
				children: "selected work"
			}),
			/* @__PURE__ */ jsx("ul", {
				className: "mt-5 space-y-3",
				children: featured.map((p) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
					to: `/projects/${p.slug}`,
					className: "block rounded border border-fg-faint/50 p-5 transition-colors hover:border-accent/60",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "font-medium",
							children: p.title
						}),
						/* @__PURE__ */ jsx("span", {
							className: "ml-3 text-xs text-fg-dim",
							children: p.year
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm text-fg-dim",
							children: p.summary
						})
					]
				}) }, p.slug))
			}),
			/* @__PURE__ */ jsx(Link, {
				to: "/projects",
				className: "mt-5 inline-block text-sm text-accent-2 hover:underline",
				children: "all projects →"
			})
		] })]
	});
}
//#endregion
export { Home as default };
