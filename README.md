# SwiftParcel – Set A
## Run on Windows
Install Node.js and MongoDB Community Server (start MongoDB service), or use an Atlas URI.
In backend: `Copy-Item .env.example .env`, edit JWT_SECRET and MONGO_URI, `npm install`, `npm run seed`, `npm start`.
In a second terminal, in frontend: `Copy-Item .env.example .env`, `npm install`, `npm run dev`. Open the Vite URL.
Register two accounts. In Compass, change the second account's role to agent in Customer collection; log in again. Public registration never accepts a role.
## API testing
Base URL http://localhost:5000/api/v1. POST /auth/register with name,email,password,phone; POST /auth/login with email,password. Copy token into Postman Bearer auth. GET /hubs and copy an operational hub _id. POST /parcels with originHubId,destinationCity,weightKg (number),serviceType. Expect 201. GET /parcels/my. PATCH /parcels/:id/cancel as owner; PATCH /parcels/:id/status as agent with {"status":"in-transit"}. PATCH /hubs/:id as agent toggles hub. Try weight 31 for 400 and duplicate email for 409.
## Richardson maturity
Level 2: resource-specific URIs, HTTP methods and status codes. No hypermedia links (Level 3).
## Bundle measurement (fill with actual output)
Temporarily replace lazy declaration in App.jsx with static import AgentPanel from './pages/AgentPanel'; run npm run build. Restore lazy declaration and build again. Record main JS sizes using same units. Use npm run preview, DevTools Network Slow 3G, disable cache, log in as agent and capture separate chunk request.
| Build | Main JS size |
|---|---|
| Eager | TBD |
| Lazy | TBD |
## Cache measurement
GET /hubs twice: MISS then HIT. Wait 61 seconds between pairs or toggle hub with agent token to invalidate. Record actual Postman times.
| Trial | MISS ms | HIT ms |
|---|---|---|
| 1 | TBD | TBD |
| 2 | TBD | TBD |
| 3 | TBD | TBD |
| Average | TBD | TBD |
Interpretation: fill after measuring.
## Scaling analysis
Each of three instances has a separate cache, so invalidation on one leaves stale data on others. Replace node-cache with shared Redis and coordinated invalidation. In-process events are local and lost on restart; use a durable queue such as RabbitMQ with independent workers and retries. Keep API instances stateless with shared data and JWT verification.
## Report checklist
Capture MyParcels badges/filter; POST 201; 400/409; separate AgentPanel build chunk and Slow 3G network; MISS/HIT headers; POST logger before NOTIFY done; saved Parcel in Compass. Assemble actual screenshots into [RollNo]_SetA_Report.pdf. Submit public repository named itue301-exam-[roll-number]-[batch] and git rev-parse HEAD output. Never commit .env.
## Viva
Props pass data to ParcelCard; context shares authentication; useEffect fetches data; derived charge/filter need no extra state. JWT verifies identity, authorize checks role, bcrypt hashes passwords. Mongoose validates data and indexes customer/date. Conditional atomic updates prevent competing status changes. Cache TTL expires data; EventEmitter schedules asynchronous simulated notification without waiting for completion.

## Partial upgrade
GPS sharing, admin assignment, public tracking sanitization and delivery estimates added. Google Maps is an external link only; embedded maps, Google login, Places, Routes, PDF and QR are not completed. Runtime tests not performed.
