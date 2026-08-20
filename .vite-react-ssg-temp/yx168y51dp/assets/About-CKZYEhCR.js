import { t as content_default } from "../main.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/gui/routes/About.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/About.tsx");
function About() {
	const { profile, skills } = content_default;
	const byCategory = skills.reduce((acc, s) => {
		(acc[s.category] ??= []).push(s);
		return acc;
	}, {});
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-12",
		children: [/* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h1", {
			className: "text-3xl font-bold tracking-tight",
			children: "about"
		}), /* @__PURE__ */ jsx("div", {
			className: "mt-5 max-w-2xl space-y-4 text-fg-dim",
			children: profile.about.split("\n\n").map((para, i) => /* @__PURE__ */ jsx("p", { children: para }, i))
		})] }), /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h2", {
			className: "text-sm text-fg-dim",
			children: "skills — /usr/local/bin"
		}), /* @__PURE__ */ jsx("div", {
			className: "mt-5 space-y-8",
			children: Object.entries(byCategory).map(([cat, list]) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
				className: "text-xs uppercase tracking-widest text-fg-faint",
				children: cat
			}), /* @__PURE__ */ jsx("ul", {
				className: "mt-3 space-y-2",
				children: list.map((s) => /* @__PURE__ */ jsxs("li", {
					className: "flex items-center gap-4 text-sm",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "w-28 shrink-0",
							children: s.name
						}),
						/* @__PURE__ */ jsx("span", {
							className: "h-1.5 flex-1 overflow-hidden rounded-full bg-bg-raised",
							children: /* @__PURE__ */ jsx("span", {
								className: "block h-full bg-accent",
								style: { width: `${s.level}%` }
							})
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "w-10 shrink-0 text-right text-xs text-fg-dim",
							children: [s.level, "%"]
						})
					]
				}, s.name))
			})] }, cat))
		})] })]
	});
}
//#endregion
export { About as default };
