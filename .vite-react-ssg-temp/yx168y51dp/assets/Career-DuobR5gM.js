import { t as content_default } from "../main.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/gui/routes/Career.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/Career.tsx");
var levelColor = {
	INFO: "text-accent-2",
	WARN: "text-warn",
	OK: "text-ok",
	ERROR: "text-error"
};
function Career() {
	const { jobs } = content_default.career;
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-12",
		children: [/* @__PURE__ */ jsxs("header", { children: [/* @__PURE__ */ jsx("h1", {
			className: "text-3xl font-bold tracking-tight",
			children: "career"
		}), /* @__PURE__ */ jsx("p", {
			className: "mt-2 text-sm text-fg-dim",
			children: "/var/log/career — every entry is a real log line"
		})] }), jobs.map((job) => /* @__PURE__ */ jsxs("article", {
			className: "border-l-2 border-fg-faint/50 pl-6",
			children: [
				/* @__PURE__ */ jsx("h2", {
					className: "text-lg font-medium",
					children: job.role
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-sm text-accent",
					children: job.org
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "mt-1 text-xs text-fg-dim",
					children: [
						job.start,
						" → ",
						job.end ?? "present"
					]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-4 max-w-2xl text-sm text-fg-dim",
					children: job.summary
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-5 overflow-x-auto rounded border border-fg-faint/40 bg-bg-panel p-4",
					children: /* @__PURE__ */ jsx("pre", {
						className: "text-xs leading-relaxed",
						children: job.logLines.map((l, i) => /* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsx("span", {
								className: "text-fg-faint",
								children: l.ts.replace("T", " ")
							}),
							" ",
							/* @__PURE__ */ jsxs("span", {
								className: levelColor[l.level] ?? "text-fg-dim",
								children: [
									"[",
									l.level.padEnd(5),
									"]"
								]
							}),
							" ",
							/* @__PURE__ */ jsx("span", {
								className: "text-fg-dim",
								children: l.event.padEnd(9)
							}),
							" ",
							/* @__PURE__ */ jsx("span", { children: l.msg })
						] }, i))
					})
				})
			]
		}, job.slug))]
	});
}
//#endregion
export { Career as default };
