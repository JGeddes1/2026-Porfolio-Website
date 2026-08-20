import { t as content_default } from "../main.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/gui/routes/Contact.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/Contact.tsx");
function Contact() {
	const { contact, availability } = content_default.profile;
	const entries = Object.entries(contact).filter(([, v]) => v && v !== "TODO");
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ jsxs("header", { children: [/* @__PURE__ */ jsx("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "contact"
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-2 text-sm text-fg-dim",
				children: "/etc/contact.conf"
			})] }),
			/* @__PURE__ */ jsxs("p", {
				className: "text-sm",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: availability.status === "open" ? "text-ok" : "text-warn",
						children: "●"
					}),
					" ",
					/* @__PURE__ */ jsx("span", {
						className: "text-fg-dim",
						children: availability.note
					})
				]
			}),
			/* @__PURE__ */ jsx("dl", {
				className: "space-y-3 text-sm",
				children: entries.map(([key, value]) => /* @__PURE__ */ jsxs("div", {
					className: "flex gap-4",
					children: [/* @__PURE__ */ jsx("dt", {
						className: "w-24 shrink-0 text-fg-dim",
						children: key
					}), /* @__PURE__ */ jsx("dd", { children: /* @__PURE__ */ jsx("a", {
						href: key === "email" ? `mailto:${value}` : String(value),
						className: "text-accent-2 hover:underline",
						children: value
					}) })]
				}, key))
			})
		]
	});
}
//#endregion
export { Contact as default };
