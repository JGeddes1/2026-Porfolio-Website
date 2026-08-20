import { Link } from "react-router";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/gui/routes/NotFound.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/NotFound.tsx");
/** Kernel panic 404 — pure text, because a real panic is text (DESIGN.md §10). */
function NotFound() {
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ jsx("pre", {
			className: "overflow-x-auto text-xs leading-relaxed text-error",
			children: `[  0.000000] Kernel panic - not syncing: no such file or directory
[  0.000000] CPU: 0 PID: 1 Comm: portfolio Not tainted 6.x-jamie
[  0.000000] Call Trace:
[  0.000000]  route_lookup+0x0/0x1
[  0.000000]  ---[ end Kernel panic ]---`
		}), /* @__PURE__ */ jsxs("p", {
			className: "text-sm text-fg-dim",
			children: [
				"That path does not exist.",
				" ",
				/* @__PURE__ */ jsx(Link, {
					to: "/",
					className: "text-accent-2 hover:underline",
					children: "cd /"
				})
			]
		})]
	});
}
//#endregion
export { NotFound as default };
