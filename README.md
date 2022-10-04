---
title: ExpressJS Postgres
description: An ExpressJS server that connects to a PostgreSQL database
---
## 💁‍♀️ How to use

- Install dependencies `yarn`
- [Create a Railway project with the Postgres plugin](https://dev.new)
- Connect to your Railway project `railway link`
- Start the server `railway run yarn dev`

## 📝 Notes

The server started simply returns the current time in the database. The SQL
query is located in `src/index.js`.

## prisma
yarn build 
npx prisma migrate dev --name init
npx prisma generate