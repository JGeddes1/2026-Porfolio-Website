import { t as content_default } from "../main.mjs";
import { Link, useParams } from "react-router";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/gui/routes/ProjectDetail.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/ProjectDetail.tsx");
function ProjectDetail() {
	const { slug } = useParams();
	const project = content_default.projects.find((p) => p.slug === slug);
	if (!project) return /* @__PURE__ */ jsxs("p", {
		className: "text-fg-dim",
		children: ["No such project. ", /* @__PURE__ */ jsx(Link, {
			to: "/projects",
			className: "text-accent-2 hover:underline",
			children: "Back to /srv/projects"
		})]
	});
	return /* @__PURE__ */ jsxs("article", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ jsxs("header", { children: [
				/* @__PURE__ */ jsx(Link, {
					to: "/projects",
					className: "text-sm text-fg-dim hover:text-accent",
					children: "← projects"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "mt-4 text-3xl font-bold tracking-tight",
					children: project.title
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "mt-2 text-sm text-fg-dim",
					children: [
						project.year,
						" · ",
						project.role,
						" · ",
						project.status
					]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-4 max-w-2xl text-lg text-fg-dim",
					children: project.summary
				}),
				/* @__PURE__ */ jsx("ul", {
					className: "mt-4 flex flex-wrap gap-2",
					children: project.stack.map((s) => /* @__PURE__ */ jsx("li", {
						className: "rounded border border-fg-faint/50 px-2 py-0.5 text-xs text-fg-dim",
						children: s
					}, s))
				})
			] }),
			/* @__PURE__ */ jsx("div", {
				className: "max-w-2xl whitespace-pre-wrap text-sm leading-relaxed text-fg-dim",
				children: project.body
			}),
			project.images?.map((img) => /* @__PURE__ */ jsx("img", {
				src: img.src,
				alt: img.alt,
				loading: "lazy",
				decoding: "async",
				className: "w-full rounded border border-fg-faint/40 saturate-75 transition hover:saturate-100"
			}, img.src))
		]
	});
}
//#endregion
export { ProjectDetail as default };
