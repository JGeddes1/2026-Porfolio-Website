import { ClientOnly, ViteReactSSG } from "vite-react-ssg";
import React, { Suspense, useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/lib/mode.ts
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/lib/mode.ts");
var KEY = "portfolio.mode";
function defaultMode() {
	if (typeof window === "undefined") return "gui";
	const params = new URLSearchParams(window.location.search);
	if (params.get("gui") === "1") return "gui";
	if (params.get("tty") === "1") return "tty";
	const stored = window.localStorage.getItem(KEY);
	if (stored === "tty" || stored === "gui") return stored;
	const coarse = window.matchMedia("(pointer: coarse)").matches;
	const narrow = window.matchMedia("(max-width: 767px)").matches;
	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	return coarse || narrow || reduced ? "gui" : "tty";
}
function setMode(mode) {
	if (typeof window !== "undefined") window.localStorage.setItem(KEY, mode);
}
var fs_default = {
	root: /* @__PURE__ */ JSON.parse("{\"name\":\"/\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"home\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"jamie\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"about.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":95,\"content\":\"TODO: 3-4 paragraphs. Written as prose, rendered by `cat about.txt` and by the GUI About page.\\n\"},{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":216,\"content\":\"# Jamie Geddes\\n\\nSystems Administrator / Programmer\\n\\nTODO: one line. What you keep running, and why it stays up.\\n\\nType 'help' for commands, 'tour' for a guided walkthrough,\\nor 'startx' if terminals aren't your thing.\\n\"},{\"name\":\"resume.pdf\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"download\",\"href\":\"/media/resume.pdf\"}},{\"name\":\".bashrc\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":93,\"content\":\"alias ll='ls -la'\\nalias please='sudo'\\n# if you are reading this, you are the target audience\\n\"}]}]},{\"name\":\"var\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"log\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"career\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"2024-current.log\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":391,\"content\":\"# Systems Administrator @ TODO Company\\n# 2024-03-11 -> present\\n\\n2024-03-11 09:00:00 [INFO ] hired     role=\\\"Systems Administrator\\\" org=\\\"TODO Company\\\"\\n2024-06-02 14:22:10 [WARN ] incident  TODO: a real problem you found\\n2024-06-04 17:40:00 [OK   ] resolved  TODO: what you did about it, with the tool names\\n2025-01-20 11:05:00 [INFO ] shipped   TODO: something you built, with a number in it\\n\",\"meta\":{\"kind\":\"job\",\"slug\":\"2024-current\"}},{\"name\":\"2021-2024.log\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2024-03-08\",\"size\":137,\"content\":\"# TODO @ TODO Previous Company\\n# 2021-01-01 -> 2024-03-08\\n\\n2021-01-04 09:00:00 [INFO ] hired     role=\\\"TODO\\\" org=\\\"TODO Previous Company\\\"\\n\",\"meta\":{\"kind\":\"job\",\"slug\":\"2021-2024\"}}]}]}]},{\"name\":\"usr\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"local\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"bin\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"bash\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-08-19\",\"size\":92160,\"content\":\"bash — TODO one line\\ncategory: systems\\nproficiency: 90/100\\nlast used: 2026-08-19\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"bash\",\"level\":90,\"category\":\"systems\"}},{\"name\":\"linux\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-08-19\",\"size\":92160,\"content\":\"linux — TODO\\ncategory: systems\\nproficiency: 90/100\\nlast used: 2026-08-19\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"linux\",\"level\":90,\"category\":\"systems\"}},{\"name\":\"python\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-08-01\",\"size\":76800,\"content\":\"python — TODO\\ncategory: lang\\nproficiency: 75/100\\nlast used: 2026-08-01\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"python\",\"level\":75,\"category\":\"lang\"}},{\"name\":\"ansible\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-07-10\",\"size\":71680,\"content\":\"ansible — TODO\\ncategory: config\\nproficiency: 70/100\\nlast used: 2026-07-10\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"ansible\",\"level\":70,\"category\":\"config\"}},{\"name\":\"docker\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-08-12\",\"size\":71680,\"content\":\"docker — TODO\\ncategory: platform\\nproficiency: 70/100\\nlast used: 2026-08-12\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"docker\",\"level\":70,\"category\":\"platform\"}},{\"name\":\"nginx\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-06-01\",\"size\":66560,\"content\":\"nginx — TODO\\ncategory: platform\\nproficiency: 65/100\\nlast used: 2026-06-01\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"nginx\",\"level\":65,\"category\":\"platform\"}},{\"name\":\"postgres\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-05-20\",\"size\":61440,\"content\":\"postgres — TODO\\ncategory: data\\nproficiency: 60/100\\nlast used: 2026-05-20\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"postgres\",\"level\":60,\"category\":\"data\"}},{\"name\":\"powershell\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-04-02\",\"size\":61440,\"content\":\"powershell — TODO\\ncategory: lang\\nproficiency: 60/100\\nlast used: 2026-04-02\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"powershell\",\"level\":60,\"category\":\"lang\"}},{\"name\":\"git\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-08-20\",\"size\":81920,\"content\":\"git — TODO\\ncategory: tooling\\nproficiency: 80/100\\nlast used: 2026-08-20\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"git\",\"level\":80,\"category\":\"tooling\"}},{\"name\":\"networking\",\"type\":\"exec\",\"perms\":\"-rwxr-xr-x\",\"mtime\":\"2026-07-01\",\"size\":71680,\"content\":\"networking — TODO\\ncategory: systems\\nproficiency: 70/100\\nlast used: 2026-07-01\\n\",\"meta\":{\"kind\":\"skill\",\"name\":\"networking\",\"level\":70,\"category\":\"systems\"}}]}]}]},{\"name\":\"srv\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"projects\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"project-01\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 01\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-01\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-01/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-01\"}},{\"name\":\"project-02\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 02\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-02\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-02/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-02\"}},{\"name\":\"project-03\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 03\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-03\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-03/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-03\"}},{\"name\":\"project-04\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 04\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-04\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-04/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-04\"}},{\"name\":\"project-05\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 05\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-05\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-05/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-05\"}},{\"name\":\"project-06\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 06\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-06\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-06/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-06\"}},{\"name\":\"project-07\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 07\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-07\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-07/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-07\"}},{\"name\":\"project-08\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 08\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-08\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-08/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-08\"}},{\"name\":\"project-09\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 09\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-09\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-09/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-09\"}},{\"name\":\"project-10\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2025-01-01\",\"children\":[{\"name\":\"README.md\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":287,\"content\":\"# TODO Project 10\\n\\nTODO — one sentence. The problem, not the tech.\\n\\n## Problem\\n\\nTODO — what was broken, slow, manual, or on fire.\\n\\n## Approach\\n\\nTODO — what you built and why that shape.\\n\\n## Outcome\\n\\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected.\\n\",\"meta\":{\"kind\":\"project\",\"slug\":\"project-10\"}},{\"name\":\"stack.txt\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":10,\"content\":\"TODO\\nTODO\\n\"},{\"name\":\"screenshots\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"01.png\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":0,\"content\":\"\",\"meta\":{\"kind\":\"image\",\"src\":\"/media/projects/project-10/01.png\",\"alt\":\"TODO describe the screenshot\"}}]}],\"meta\":{\"kind\":\"project\",\"slug\":\"project-10\"}}]}]},{\"name\":\"etc\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"contact.conf\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":103,\"content\":\"# /etc/contact.conf\\nemail    = jamiegeddes32@gmail.com\\ngithub   = TODO\\nlinkedin = TODO\\nwebsite  = TODO\\n\"},{\"name\":\"motd\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":50,\"content\":\"Jamie Geddes — Systems Administrator / Programmer\\n\"}]},{\"name\":\"proc\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"status\",\"type\":\"file\",\"perms\":\"-rw-r--r--\",\"mtime\":\"2026-08-20\",\"size\":210,\"content\":\"Name:         Jamie Geddes\\nRole:         Systems Administrator / Programmer\\nState:        R (running, accepting connections)\\nAvailability: TODO: open to work / not looking / open to contract\\nLocation:     TODO\\n\"}]},{\"name\":\"opt\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[{\"name\":\"certifications\",\"type\":\"dir\",\"perms\":\"drwxr-xr-x\",\"mtime\":\"2026-08-20\",\"children\":[]}]}]}"),
	home: "/home/jamie",
	user: "jamie",
	host: "jamiegeddes"
};
//#endregion
//#region src/terminal/TerminalMount.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/terminal/TerminalMount.tsx");
/**
* P1 placeholder. P2 replaces the body with the real shell:
* tokenizer, filesystem walker, command registry, history ring, completion trie.
* The mount/overlay contract and the mode switch stay as they are here.
*/
function TerminalMount() {
	const [mode, setModeState] = useState("gui");
	useEffect(() => {
		setModeState(defaultMode());
	}, []);
	useEffect(() => {
		document.body.style.overflow = mode === "tty" ? "hidden" : "";
		return () => {
			document.body.style.overflow = "";
		};
	}, [mode]);
	function toGui() {
		setMode("gui");
		setModeState("gui");
	}
	if (mode !== "tty") return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "fixed inset-0 z-40 overflow-auto bg-bg p-6 font-mono text-sm leading-relaxed",
		children: [
			/* @__PURE__ */ jsx("button", {
				onClick: toGui,
				className: "fixed top-4 right-4 z-10 rounded border border-fg-faint px-3 py-1.5 text-xs text-fg-dim transition-colors hover:border-accent hover:text-accent",
				children: "startx — normal site"
			}),
			/* @__PURE__ */ jsx("pre", {
				className: "text-accent glow",
				children: `  PortfolioOS 2026.1  —  terminal shell lands in P2`
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-4 text-fg-dim",
				children: [
					"filesystem loaded: ",
					/* @__PURE__ */ jsx("span", {
						className: "text-accent-2",
						children: countNodes(fs_default.root)
					}),
					" nodes, mounted at ",
					/* @__PURE__ */ jsx("span", {
						className: "text-accent-2",
						children: fs_default.home
					})
				]
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-6",
				children: [
					/* @__PURE__ */ jsxs("span", {
						className: "text-accent",
						children: [
							fs_default.user,
							"@",
							fs_default.host
						]
					}),
					/* @__PURE__ */ jsx("span", {
						className: "text-fg-dim",
						children: ":"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "text-accent-2",
						children: "~"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "text-fg-dim",
						children: "$ "
					}),
					/* @__PURE__ */ jsx("span", { className: "inline-block h-4 w-2 translate-y-0.5 bg-fg animate-blink" })
				]
			})
		]
	});
}
function countNodes(node) {
	if (node.type !== "dir") return 1;
	return 1 + (node.children ?? []).reduce((a, c) => a + countNodes(c), 0);
}
//#endregion
//#region src/gui/components/Nav.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/components/Nav.tsx");
var links = [
	{
		to: "/",
		label: "home",
		end: true
	},
	{
		to: "/about",
		label: "about"
	},
	{
		to: "/career",
		label: "career"
	},
	{
		to: "/projects",
		label: "projects"
	},
	{
		to: "/contact",
		label: "contact"
	}
];
function Nav() {
	return /* @__PURE__ */ jsx("header", {
		className: "sticky top-0 z-30 border-b border-fg-faint/40 bg-bg/85 backdrop-blur",
		children: /* @__PURE__ */ jsxs("nav", {
			className: "mx-auto flex w-full max-w-4xl items-center gap-6 px-6 py-4 text-sm",
			children: [links.map((l) => /* @__PURE__ */ jsx(NavLink, {
				to: l.to,
				end: l.end,
				className: ({ isActive }) => isActive ? "text-accent glow" : "text-fg-dim transition-colors hover:text-fg",
				children: l.label
			}, l.to)), /* @__PURE__ */ jsx("button", {
				onClick: () => {
					setMode("tty");
					window.location.reload();
				},
				className: "ml-auto rounded border border-fg-faint px-2.5 py-1 text-xs text-fg-dim transition-colors hover:border-accent hover:text-accent",
				title: "Switch to terminal mode",
				children: ">_"
			})]
		})
	});
}
//#endregion
//#region src/Layout.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/Layout.tsx");
function Layout() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
		className: "min-h-dvh bg-bg text-fg",
		children: [/* @__PURE__ */ jsx(Nav, {}), /* @__PURE__ */ jsx("main", {
			className: "mx-auto w-full max-w-4xl px-6 py-12",
			children: /* @__PURE__ */ jsx(Suspense, {
				fallback: /* @__PURE__ */ jsx("p", {
					className: "text-fg-dim",
					children: "loading…"
				}),
				children: /* @__PURE__ */ jsx(Outlet, {})
			})
		})]
	}), /* @__PURE__ */ jsx(ClientOnly, { children: () => /* @__PURE__ */ jsx(TerminalMount, {}) })] });
}
var content_default = {
	profile: {
		"name": "Jamie Geddes",
		"handle": "jamie",
		"host": "jamiegeddes",
		"role": "Systems Administrator / Programmer",
		"tagline": "TODO: one line. What you keep running, and why it stays up.",
		"location": "TODO",
		"availability": {
			"status": "open",
			"note": "TODO: open to work / not looking / open to contract"
		},
		"about": "TODO: 3-4 paragraphs. Written as prose, rendered by `cat about.txt` and by the GUI About page.",
		"contact": {
			"email": "jamiegeddes32@gmail.com",
			"github": "TODO",
			"linkedin": "TODO",
			"website": "TODO"
		},
		"system": {
			"os": "PortfolioOS 2026.1",
			"kernel": "6.x-jamie",
			"shell": "bash 5.2",
			"uptimeSince": "TODO: YYYY-MM-DD — first day in the industry, drives the neofetch uptime line"
		}
	},
	career: {
		"$comment": "Employment history. Each job renders as a log file at /var/log/career/<slug>.log and as a timeline entry in GUI mode. logLines are greppable — this is the demo moment (DESIGN.md §4).",
		"jobs": [{
			"slug": "2024-current",
			"org": "TODO Company",
			"role": "Systems Administrator",
			"start": "2024-03-11",
			"end": null,
			"summary": "TODO: two sentences of prose for the GUI timeline.",
			"stack": [
				"Linux",
				"Ansible",
				"Bash"
			],
			"logLines": [
				{
					"ts": "2024-03-11T09:00:00",
					"level": "INFO",
					"event": "hired",
					"msg": "role=\"Systems Administrator\" org=\"TODO Company\""
				},
				{
					"ts": "2024-06-02T14:22:10",
					"level": "WARN",
					"event": "incident",
					"msg": "TODO: a real problem you found"
				},
				{
					"ts": "2024-06-04T17:40:00",
					"level": "OK",
					"event": "resolved",
					"msg": "TODO: what you did about it, with the tool names"
				},
				{
					"ts": "2025-01-20T11:05:00",
					"level": "INFO",
					"event": "shipped",
					"msg": "TODO: something you built, with a number in it"
				}
			]
		}, {
			"slug": "2021-2024",
			"org": "TODO Previous Company",
			"role": "TODO",
			"start": "2021-01-01",
			"end": "2024-03-08",
			"summary": "TODO",
			"stack": [],
			"logLines": [{
				"ts": "2021-01-04T09:00:00",
				"level": "INFO",
				"event": "hired",
				"msg": "role=\"TODO\" org=\"TODO Previous Company\""
			}]
		}]
	},
	skills: [
		{
			"name": "bash",
			"category": "systems",
			"level": 90,
			"lastUsed": "2026-08-19",
			"blurb": "TODO one line"
		},
		{
			"name": "linux",
			"category": "systems",
			"level": 90,
			"lastUsed": "2026-08-19",
			"blurb": "TODO"
		},
		{
			"name": "python",
			"category": "lang",
			"level": 75,
			"lastUsed": "2026-08-01",
			"blurb": "TODO"
		},
		{
			"name": "ansible",
			"category": "config",
			"level": 70,
			"lastUsed": "2026-07-10",
			"blurb": "TODO"
		},
		{
			"name": "docker",
			"category": "platform",
			"level": 70,
			"lastUsed": "2026-08-12",
			"blurb": "TODO"
		},
		{
			"name": "nginx",
			"category": "platform",
			"level": 65,
			"lastUsed": "2026-06-01",
			"blurb": "TODO"
		},
		{
			"name": "postgres",
			"category": "data",
			"level": 60,
			"lastUsed": "2026-05-20",
			"blurb": "TODO"
		},
		{
			"name": "powershell",
			"category": "lang",
			"level": 60,
			"lastUsed": "2026-04-02",
			"blurb": "TODO"
		},
		{
			"name": "git",
			"category": "tooling",
			"level": 80,
			"lastUsed": "2026-08-20",
			"blurb": "TODO"
		},
		{
			"name": "networking",
			"category": "systems",
			"level": 70,
			"lastUsed": "2026-07-01",
			"blurb": "TODO"
		}
	],
	projects: [
		{
			"title": "TODO Project 01",
			"slug": "project-01",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": true,
			"order": 1,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-01/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		},
		{
			"title": "TODO Project 02",
			"slug": "project-02",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": true,
			"order": 2,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-02/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		},
		{
			"title": "TODO Project 03",
			"slug": "project-03",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": true,
			"order": 3,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-03/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		},
		{
			"title": "TODO Project 04",
			"slug": "project-04",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": false,
			"order": 4,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-04/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		},
		{
			"title": "TODO Project 05",
			"slug": "project-05",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": false,
			"order": 5,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-05/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		},
		{
			"title": "TODO Project 06",
			"slug": "project-06",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": false,
			"order": 6,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-06/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		},
		{
			"title": "TODO Project 07",
			"slug": "project-07",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": false,
			"order": 7,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-07/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		},
		{
			"title": "TODO Project 08",
			"slug": "project-08",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": false,
			"order": 8,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-08/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		},
		{
			"title": "TODO Project 09",
			"slug": "project-09",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": false,
			"order": 9,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-09/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		},
		{
			"title": "TODO Project 10",
			"slug": "project-10",
			"year": 2025,
			"role": "TODO — what you owned",
			"status": "shipped",
			"featured": false,
			"order": 10,
			"summary": "TODO — one sentence. The problem, not the tech.",
			"stack": ["TODO", "TODO"],
			"repo": null,
			"url": null,
			"images": [{
				"src": "/media/projects/project-10/01.png",
				"alt": "TODO describe the screenshot"
			}],
			"body": "## Problem\n\nTODO — what was broken, slow, manual, or on fire.\n\n## Approach\n\nTODO — what you built and why that shape.\n\n## Outcome\n\nTODO — a number if you have one. Hours saved, uptime, hosts covered, tickets deflected."
		}
	]
};
//#endregion
//#region src/App.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/App.tsx");
/**
* GUI routes prerender to real static HTML — this is the SEO and crawler
* surface (DESIGN.md §9). The terminal mounts client-side over the home route.
*/
var routes = [{
	path: "/",
	element: /* @__PURE__ */ jsx(Layout, {}),
	entry: "src/Layout.tsx",
	children: [
		{
			index: true,
			Component: React.lazy(() => (globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/Home.tsx"), import("./assets/Home-Ci_FQYT-.js")))
		},
		{
			path: "about",
			Component: React.lazy(() => (globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/About.tsx"), import("./assets/About-CKZYEhCR.js")))
		},
		{
			path: "career",
			Component: React.lazy(() => (globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/Career.tsx"), import("./assets/Career-DuobR5gM.js")))
		},
		{
			path: "projects",
			Component: React.lazy(() => (globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/Projects.tsx"), import("./assets/Projects-zgpWSGoz.js")))
		},
		{
			path: "projects/:slug",
			Component: React.lazy(() => (globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/ProjectDetail.tsx"), import("./assets/ProjectDetail-De4BX95p.js"))),
			getStaticPaths: () => content_default.projects.map((p) => `projects/${p.slug}`)
		},
		{
			path: "contact",
			Component: React.lazy(() => (globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/Contact.tsx"), import("./assets/Contact-zV7tez_J.js")))
		},
		{
			path: "*",
			Component: React.lazy(() => (globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/gui/routes/NotFound.tsx"), import("./assets/NotFound-DZxw01zf.js")))
		}
	]
}];
//#endregion
//#region src/main.tsx
globalThis.__VITE_REACT_SSG_TRACK_SSR_MODULE__?.("src/main.tsx");
var createRoot = ViteReactSSG({ routes });
//#endregion
export { createRoot, content_default as t };
