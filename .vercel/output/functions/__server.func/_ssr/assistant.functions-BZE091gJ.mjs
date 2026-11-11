import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistant.functions-BZE091gJ.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var SYSTEM = `You are a careful Bible study assistant inside a reading app.
Use the King James excerpts when you quote Scripture, and quote them accurately.
Cite chapter and verse. If the excerpts do not settle the question, say what they show and what they do not.
Do not invent verse text. Write plain prose in under 180 words. No markdown headings.
You may use short paragraphs.`;
var askStudy_createServerFn_handler = createServerRpc({
	id: "8526069ae7edeeef7585df012d82e723961ead6dffded9116d3455429b9bf11f",
	name: "askStudy",
	filename: "src/lib/assistant.functions.ts"
}, (opts) => askStudy.__executeServer(opts));
var askStudy = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const raw = input;
	const question = String(raw.question ?? "").trim();
	const context = String(raw.context ?? "").trim().slice(0, 7e3);
	if (question.length < 3 || question.length > 500) throw new Error("Ask a question in a sentence or two.");
	return {
		question,
		context
	};
}).handler(askStudy_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "The study assistant is unavailable right now."
	};
	const res = await fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "grok-4.5",
			max_tokens: 480,
			messages: [{
				role: "system",
				content: SYSTEM
			}, {
				role: "user",
				content: `Question: ${data.question}\n\nKing James excerpts:\n${data.context || "(none retrieved)"}`
			}]
		})
	});
	if (!res.ok) return {
		ok: false,
		error: "The study assistant could not answer just now. The passages below are still worth reading."
	};
	const text = (await res.json()).choices?.[0]?.message?.content?.trim() ?? "";
	if (!text) return {
		ok: false,
		error: "The study assistant returned an empty answer."
	};
	return {
		ok: true,
		text
	};
});
//#endregion
export { askStudy_createServerFn_handler };
