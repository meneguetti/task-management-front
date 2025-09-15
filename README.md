<h1 align="center"><a href="" target="_blank">Task Management - Frontend (React)</a></h1>

![Demo](demo.png)

## Presentation Video Demo
- 3 minutes video
  - https://drive.google.com/file/d/11mDYD_GYjPHDrHDFemVHgPnOpyULIb-P/view

## Packages used
- React 18
- Laravel Echo 2 (For receiving tasks updates via websockets)
- Pusher JS (Used by Laravel Echo)
- Vite 5
- Lucide React

## Setup
- ``` npm install ```
- May be necessary to also run
    - ``` npm install --save-dev laravel-echo pusher-js ```
- cp .env.example .env
  - change the variables in .env according to your needs, the API .env may be useful
- ``` npm run dev ```