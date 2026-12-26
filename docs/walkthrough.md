# Follow one incident through CloudOps

Start the app and open the browser developer tools. Select **Network** and then **Fetch/XHR**. Keep MongoDB Compass open on the `cloudops` database if available.

## 1. Where does an incident come from?

1. In `client/src/App.jsx`, the New incident button opens a dialog with the create view.
2. In `components/IncidentForm.jsx`, the submit handler prevents a page reload, reads named fields using FormData and checks the title and resolution.
3. In `components/Dialog.jsx`, save chooses POST for creation. The request helper in `api.js` sends a JSON body to `/api/incidents`.
4. Express parses JSON in `server/app.js`. The POST route in `server/incidents.js` checks field names and types, creates an Incident and records its first status.
5. Calling `save()` runs the Mongoose schema rules in `server/Incident.js`. MongoDB stores the incident and Express sends the saved document with HTTP 201.
6. React places the returned incident at the beginning of the list. Reloading triggers a fresh GET. Find the same ID in Network and in Compass to verify persistence.

## 2. Why check the form twice?

The form provides quick feedback. Anyone can send an HTTP request outside the browser, so the server also checks the input. Try a PATCH in Postman with status set to Resolved and a blank resolution. Expect a 400. Run GET on the same ID to confirm the old status is still stored.

## 3. Why embed history?

The details view needs an incident and its history together. Embedding the events means a single document save updates both. The tradeoff is that a long-lived incident with many updates produces a larger document.

When reopening an incident, the server clears the current resolution. The previous note is already in history. The chart checks consecutive statuses so an edit to a note never creates a second resolution count.

## 4. How does the frontend stay understandable?

- **State** holds values that change, such as incidents, filters and the open dialog.
- **Props** pass those values and event handlers to child components.
- **Derived values** such as open count and matching records are calculated from the same list. They do not need separate database fields.
- **Effects** load data, run the clock for relative time labels and remember the theme. MongoDB stores incidents. Local storage holds only the theme.
- **Shared choices** keep the form and the schema consistent. To support a new service, update `shared/options.js` and optionally give it an icon in `Indicators.jsx`.

## 5. How would you extend this?

For a shared production deployment, add user accounts and authorization before exposing the API. For a much larger collection, move search and pagination into the GET route, index common sort and filter fields, and fetch aggregate counts separately. Keeping the summary separate matters because it describes all incidents, even when a filter hides some rows.
