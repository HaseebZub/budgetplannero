# Budget Planner

> Full-stack Budget Planner (React + Node/Express + MongoDB)

## Overview

This repository contains a budget planner web app with a React client and Node/Express server.

## Quick start

1. Copy environment variables into `budgetplaner/server/.env` (use `budgetplaner/server/.env.example` as reference).
2. Install dependencies and run client and server:

```powershell
# server
cd budgetplaner/server
npm install
npm run dev

# client
cd ../client
npm install
npm run dev
```

## Important
- Do NOT commit real secrets. `budgetplaner/server/.env` should be kept local and is included in `.gitignore`.
- If you previously pushed secrets to a remote, rotate them immediately.

## License
MIT — see `LICENSE` file.