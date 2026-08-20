import { t as content_default } from "../main.mjs";
import { Link } from "react-router";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/gui/routes/Projects.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/Projects.tsx");
function Projects() {
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-8",
		children: [/* @__PURE__ */ jsxs("header", { children: [/* @__PURE__ */ jsx("h1", {
			className: "text-3xl font-bold tracking-tight",
			children: "projects"
		}), /* @__PURE__ */ jsx("p", {
			className: "mt-2 text-sm text-fg-dim",
			children: "/srv/projects"
		})] }), /* @__PURE__ */ jsx("ul", {
			className: "grid gap-4 sm:grid-cols-2",
			children: content_default.projects.map((p) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
				to: `/projects/${p.slug}`,
				className: "flex h-full flex-col rounded border border-fg-faint/50 p-5 transition-colors hover:border-accent/60",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "font-medium",
						children: p.title
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "mt-1 text-xs text-fg-dim",
						children: [
							p.year,
							" · ",
							p.role
						]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-3 text-sm text-fg-dim",
						children: p.summary
					}),
					/* @__PURE__ */ jsx("span", {
						className: "mt-auto pt-4 text-xs text-fg-faint",
						children: p.stack.join(" · ")
					})
				]
			}) }, p.slug))
		})]
	});
}
//#endregion
export { Projects as default };
