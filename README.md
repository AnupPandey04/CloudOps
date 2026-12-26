# CloudOps

CloudOps is a small MERN app for tracking service incidents. A team can see which problems are still open, who owns them and what fixed them last time. For example, when a checkout issue returns after a release, the developer can reopen its incident and still read the previous fix.

![CloudOps desktop dashboard with six open incidents, a weekly chart and the incident list](docs/dashboard.png)

[Incident details](docs/details.png) · [Mobile layout](docs/phone.png) · [Code walkthrough](docs/walkthrough.md)

## Run locally

Use Node.js 22.12+ or 24 LTS, npm, and a running MongoDB Community server. MongoDB Compass is optional. Start the database before the API. On Windows, check that **MongoDB Server** is running in Services if you installed it as a service.

In a terminal at the project root, where this README and package.json are located, run

```sh
npm ci
npm run seed
npm run dev
```

Open **[http://127.0.0.1:5173](http://127.0.0.1:5173)** once the terminal shows both Vite and the CloudOps server. One command starts both processes. Stop them with Ctrl+C.

- The local default is `mongodb://127.0.0.1:27017/cloudops`. No configuration file is needed for that setup.
- The seed step is optional. It creates 24 fictional incidents only when the collection is empty. Skip it for a blank workspace.
- To use a different MongoDB server, copy `.env.example` to `.env` at the root and set `MONGODB_URI` to a connection string that includes the database name. Keep credentials out of Git. Restart the app after changing the file.
- If port 5000 is busy, set `PORT=5001` in `.env` and restart both processes. Vite uses that port for the API proxy.

### Run the built app

Stop the development processes first. Run `npm run build` followed by `npm start`. Express serves the API and the built frontend together at [http://127.0.0.1:5000](http://127.0.0.1:5000) by default.

## Try the main workflow

1. Select **New incident**. Enter a title, choose a service and severity, and optionally add an owner and description.
2. Search for the title or owner. Select the row, then **Edit**. Switch to **Monitoring** while checking a fix.
3. Select **Resolve**, describe the fix and save. The open count decreases. Only Investigating and Monitoring count as open.
4. Open the incident again. Change its status back to **Investigating**. The previous resolution is still in its activity log.
5. Use **Services** to see related incidents. Combine service, severity and status filters. On a phone, use the sliders button next to search.
6. Select **Delete** on a disposable incident and confirm. This permanently removes it and its history.

The chart uses the browser's local calendar. It counts reports and moves into Resolved over seven days. Editing a note does not count as another resolution. A second fix after reopening does. Filters narrow the list while the overview continues to summarize the whole workspace.

## Architecture

React 19 and plain CSS render the interface. Vite serves it during development and proxies `/api` to Express 5 on Node.js. Mongoose validates and saves each incident as one MongoDB document with its status history embedded. The browser uses native `fetch`. The icons are from Lucide and Inter is bundled through Fontsource.

| Location | Responsibility |
| --- | --- |
| `client/src/App.jsx` | Loads incidents and owns the visible tab, filters and dialog |
| `client/src/components/` | Overview, list, legend, details and form |
| `client/src/api.js` | Sends HTTP requests and converts errors into readable messages |
| `client/src/helpers.js` | Search, time labels and weekly counts |
| `shared/options.js` | Service, severity and status choices used by both layers |
| `server/app.js` and `server/index.js` | Configure Express, handle errors, connect to MongoDB and listen locally |
| `server/incidents.js` and `server/Incident.js` | Handle requests, record status changes and validate documents |
| `tests/` | HTTP/database integration tests and dashboard unit tests |

### API

| Method | Path | Success |
| --- | --- | --- |
| GET | `/api/incidents` | 200, array ordered by last update |
| GET | `/api/incidents/:id` | 200, incident including history |
| POST | `/api/incidents` | 201, new incident |
| PATCH | `/api/incidents/:id` | 200, updated incident |
| DELETE | `/api/incidents/:id` | 204, empty response |

Example POST body for Postman, using **Body → raw → JSON**

```json
{
  "title": "Checkout requests are timing out",
  "service": "Payments",
  "severity": "High",
  "status": "Investigating",
  "owner": "Priya Shah"
}
```

Use the returned `_id` in the URL for a PATCH with `{"status":"Resolved","resolution":"Reverted the faulty release."}`. To reopen, send `{"status":"Investigating"}`.

The server accepts only the seven editable text fields. The title must be 3–100 characters after trimming. Owner is limited to 50 characters. Description and resolution each allow 1,000. The server generates IDs, timestamps and history. Invalid requests return 400, missing incidents return 404, and oversized requests return 413. Errors have a JSON `message` field.

## Tests

Run `npm test` with MongoDB running. The tests start their own HTTP server on a free port, create a uniquely named test database and drop only that database afterwards. Use a local MongoDB instance or a separate development account with permission to create and drop test databases. To run only the three database-free tests, use `node --test tests/dashboard.test.js`.

The tests cover CRUD, database persistence, invalid input, malformed JSON, unknown IDs, resolution notes, reopening, filtering and weekly activity. For a browser smoke test, follow the workflow above and reload after each save. Check the record in the `incidents` collection using Compass.

## Known limitations

- Designed for local evaluation. No authentication or access control is included. Keep the server on loopback and use fictional data.
- Services come from a fixed list. The app records incidents reported by people and does not monitor live infrastructure.
- The browser loads the full collection and filters it in memory. This is suitable for a small demo. Larger deployments would need server-side pagination and aggregation.
- Use Refresh for changes from another tab. Concurrent editing is limited. An older form can overwrite a more recent edit.
- Deletion also removes the incident from historical counts. The activity log tracks status and resolution changes only.

## AI development experience

ChatGPT assisted with the initial implementation, test cases, debugging and documentation. The required Code0 review is pending. The entries below are a template for recording work actually performed with Code0.

| Activity | What Code0 suggested | What I independently verified | Outcome |
| --- | --- | --- | --- |
| Trace a create request | Pending | Pending | Pending |
| Review the resolution rule | Pending | Pending | Pending |
| Add a regression test | Pending | Pending | Pending |
