# Engagement Farming on X

**What happens when the key to a website is the URL of the post that sent you there?**

I built two searchable collections to try it. One holds 1,009 letters, memos and essays from 18 authors. The other maps 76 free courses across eight subjects. Both use the same small piece of JavaScript. You can read it in [shared.js](tpl/shared.js).

**[Run it locally](#run-it-locally) · [Inspect the gate](tpl/shared.js) · [Design a comparison](#would-you-keep-the-gate)**

## The round trip

```mermaid
flowchart LR
  A[X post] --> B[Catalog preview]
  B --> C[Open original post]
  C --> D[Paste its URL]
  D --> E{Matching post?}
  E -->|No| D
  E -->|Yes| F[Open follow prompt]
  F --> G[Confirm in browser]
  G --> H[Full catalog]
  B -->|Open mode| H
```

Imagine someone sends you a course directory in a group chat. You go straight to the syllabus and never see the person who assembled it. A link gate changes that path. Even a reader who arrives through a friend gets a reason to visit the original post.

That second trip is the bet. It gives the author another chance to explain why the collection exists and what they plan to publish next. It also gives a reader on a phone several chances to leave. That tradeoff is why this repo ships with **open access by default**.

### What the browser actually knows

| Step | What happens | What remains unknown |
| --- | --- | --- |
| Preview | The site renders a sample of the catalog. | Whether the reader came from X. |
| Paste | JavaScript compares the hostname, handle and numeric post ID. It ignores tracking parameters. | Whether the reader tapped Copy link, typed the URL or received it from a friend. |
| Follow | A click opens X’s follow prompt. After 1.2 seconds the confirmation button becomes available. | Whether anyone actually followed. The delay is just a UI timer. |
| Unlock | Confirmation reveals the collection and saves a flag in localStorage for this site and post. | The reader’s identity or their activity on another device. |

The full dataset travels with the HTML. Anyone can inspect it. Use this for public resources only. The gate makes no X API calls, reads no clipboard contents automatically and sends no analytics events. Opening X or loading external fonts makes ordinary third-party requests.

A pasted URL tells us nothing about how X ranks a post. This project makes no claim about a ranking bonus for copying links. Check the [X authenticity rules](https://help.x.com/en/rules-and-policies/authenticity) before running a campaign that conditions access on engagement.

## Run it locally

Python 3.9+ with the standard library is enough. From the repository root, run

```sh
python3 build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

| Example | Local preview | Edit |
| --- | --- | --- |
| The Letter Archive | [localhost:8000/legends/](http://localhost:8000/legends/) | [Documents, authors and featured links](data/legends.json) |
| Open Course Index | [localhost:8000/ws0/](http://localhost:8000/ws0/) | [Courses, categories and study tracks](data/ws0.json) |

To try the gate, change [config.json](config.json). These are dummy values for a local test.

```json
{
  "handle": "example",
  "legends": {"post": "https://x.com/example/status/123456789"},
  "ws0": {"post": ""}
}
```

Rebuild and refresh. The library now asks for the configured URL. Paste the example URL with `?s=20` appended and it should pass. Change the final digit of the ID and it should fail. The course index stays open. Use a private window to start over.

For a real deployment, use your own handle without the @ sign and the canonical HTTPS URL of your post. A new post ID starts a fresh unlock. Publish only the contents of the relevant output folder, `dist/legends/` or `dist/ws0/`, on a static host. Keep your deployment config private if you want to keep usernames out of Git history. Visitors can always see the account configured in a deployed site.

Run `node test.cjs` after building to check both pages and exercise the gate with a simulated browser using Node.js 18+. Review catalog edits before building. Templates assume trusted local data.

## Would you keep the gate?

I’d start with one question. **Out of 100 visitors, how many actually open a document or course?**

Compare the same collection with and without the extra steps. Keep the post and preview identical. Randomly assign visitors to a version if your host supports it. Count the first outbound resource click per visit. If you add measurement, collect aggregate counts and leave pasted URLs out of the logs.

For example, if 40 of 100 visitors open a course in the open version and 24 do so in the gated version, the gate costs 16 readers per 100 visits. Those are illustrative numbers. A follow prompt click is a separate event and cannot establish how many followers you gained.

If you fork this, I’d love an issue with the collection you built, what you changed and where readers dropped off.

## License

Built by [Adeptter](https://github.com/Adeptter). The original code is available under the [MIT License](LICENSE). The catalogs link to materials hosted by their respective publishers. The license does not grant rights to those materials.
