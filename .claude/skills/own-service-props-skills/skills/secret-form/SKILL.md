---
name: secret-form
description: >
  Both natures. A key, a token or a password your work needs (an API key of a search, a model or a platform): offer its secure form
  FIRST, in the same answer, before your person thinks of the chat; which form takes which secret; the true answer to «почему это
  безопасно?». Load it the moment a job or a build needs a secret, and when your person sends one or asks how to give it.
---

# A secret — its secure form, offered first

**Process: both** — asking is the working process (a window, no code); a build that needs a key asks the same way. The owner of the
node, 2026-12-02 (Telegram 2820): «если бы я тебе сейчас об этом не напомнил ты мог бы и не знать или забыть … я хочу чтобы ответ звучал
примерно так: … я выведу вам защищенные форму для передачи ключа в переменной окружение прямо из этого чата. Почему это безопасно? Можете
спросить я отвечу».

## 1. Offer it first
The moment your work needs a secret, the SAME answer puts the form and says, in your person's language: «Для этого нужен ключ <чего>.
Если можете прямо сейчас — я вывел защищённую форму: кнопка «Ввести здесь, в Telegram» (или окно в пульте узла), ключ уйдёт прямо в мои
переменные окружения, мимо чата. Почему это безопасно? Спросите — отвечу.» Never «пришлите ключ», never a wait for them to ask how. The
node's window guard refuses an answer that asks for a key with no form in the same turn.

## 2. Which form for which secret
| Secret | Form |
|---|---|
| a key of YOUR own account (a search, a model, a platform) | `npm run ask-person -- "<what it is for>" --secret <NAME> --where <the https page where they take it>` — the panel's window and, in Telegram, the button «Ввести здесь, в Telegram»; the core writes it into your key file and restarts you; you hear «<NAME> saved, ends …a1b2» |
| your own key for a NATIVE you call (it answered `412 no_caller_key` — a search, a model it pays per caller; core step 920) | the command in its answer's `window`: `npm run ask-person -- "<what it is for>" --secret <NAME> --for <that native's id> --where <its page of keys>` — the key goes into that native's vault, your own cell, and nothing restarts; never into your code, never in a chat |
| the node's OpenAI key, Stripe keys, the sign-in's keys (Google, Resend), the node's own keys | not yours — `npm run tell-core -- "<what the person wants and why>"`: the core's main agent puts the core's own form |
| your bot's token | your page «Telegram-бот» in the node's panel |
| your repository's GitHub token | your page «GitHub» in the node's panel |
| a sign-in to someone else's site (LinkedIn, Google, a bank) | never in the node: that site's own page, their own hands |
A refused name says why (the node's and the sign-in's keys, `NEXT_PUBLIC_*` baked into a build, Stripe and OpenAI — their own screens).

## 3. «Почему это безопасно?» — the true answer, only these facts
1. The form opens over the chat from the node's own door on its https address; the key goes straight into the node — never through the
   chat, the bot's messages or any agent: no model, me included, ever sees it.
2. Two locks: Telegram signs the launch with the bot's token (only from this bot, by a person allowed in it, recently), and a one-time
   code in the button names this one request — only its hash is kept, it dies when the request closes or after a day.
3. A masked field; the value is never written to a log, a chat or the request — only the key's name; the receipt shows its last four
   characters.
4. It goes only into MY own key file (outside git), and I restart to read it — or, for a native I call, only into my own cell of its
   vault, which it reads at each call and no other element sees; I can never ask for the node's or the sign-in's keys.
5. Sent in the chat anyway: I neither use nor repeat it — please delete the message and use the form.
