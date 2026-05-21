# SafeLink - consensual location-sharing safety page (Vercel build)

Host this on Vercel, share ONE link with your close ones. When someone opens
it, the location prompt appears; the moment they tap Allow, their location is
sent to your WhatsApp and shows on your private dashboard.

## What the project looks like

    api/
      checkin/[visitId].js   serverless function - receives a location check-in
      checkins.js            serverless function - feeds the dashboard
    lib/
      store.js               storage (Upstash Redis, with in-memory fallback)
      whatsapp.js            sends the WhatsApp alert via CallMeBot
    public/
      home.html              the page you SHARE (asks for location)
      dashboard.html         your private map of everyone who checked in
    vercel.json              routing rules
    package.json

(Old files server.js, data.json, public/index.html, public/track.html,
public/view.html are leftovers from the earlier non-Vercel version. They are
harmless, but you can delete them.)

## The one limitation to understand

A browser reads location only while that page is OPEN. When the person closes
the tab, updates stop and the dashboard shows their LAST KNOWN location with a
timestamp. Always-on background tracking needs a native app the person
installs - a shared web link cannot do it.

## Why Vercel needs Redis

Vercel runs the code as serverless functions with no permanent disk, so the
old data.json file cannot work there. Check-ins are stored in Upstash Redis
instead - a free key-value database. Without it, the dashboard stays empty.

---

## Deployment - step by step

### Step 1 - Get your WhatsApp key (CallMeBot)

From the phone with number 9561920061:
1. Save +34 644 51 95 23 to contacts.
2. WhatsApp it: I allow callmebot to send me messages
3. It replies with your API key (a 6-7 digit number). Keep it.

### Step 2 - Deploy to Vercel

Easiest from VS Code, using the Vercel CLI:

    npm install -g vercel
    cd "D:\Mahesh\Location tacker"
    vercel

Follow the prompts (log in, accept defaults). It deploys and gives you a URL.
Run "vercel --prod" for the final production URL.

(Alternative: push this folder to a GitHub repo, then on vercel.com choose
"Add New -> Project" and import the repo.)

### Step 3 - Add the Upstash Redis database

On vercel.com, open your project -> Storage tab -> Create Database ->
choose Upstash (Redis) -> follow the prompts. Vercel connects it to the
project automatically and adds the connection environment variables for you.

### Step 4 - Add the remaining environment variables

In your project on vercel.com: Settings -> Environment Variables. Add:

    CALLMEBOT_KEY     your key from Step 1
    DASHBOARD_TOKEN   any secret word you choose (protects your dashboard)
    OWNER_WHATSAPP    919561920061   (optional - already the built-in default)

Then redeploy: run "vercel --prod" again, or click Redeploy on the
Deployments tab so the new variables take effect.

### Step 5 - Use it

- Share link  : https://your-app.vercel.app/
- Dashboard   : https://your-app.vercel.app/dashboard?token=YOUR_DASHBOARD_TOKEN

Send the share link to your close ones. Each time someone allows location,
919561920061 gets a WhatsApp, and they appear on your dashboard map.

## Environment variables reference

    KV_REST_API_URL / KV_REST_API_TOKEN      added automatically by Vercel
      (or UPSTASH_REDIS_REST_URL / _TOKEN)   when you create the database
    CALLMEBOT_KEY                            your WhatsApp key
    DASHBOARD_TOKEN                          secret that protects /dashboard
    OWNER_WHATSAPP                           destination number (default 919561920061)

## Privacy note

Check-ins are stored in Redis and auto-expire after 7 days.

## Please use this responsibly

Built for consensual safety check-ins among people who know they are sharing
with you. The share page clearly states what it does and who it shares with -
keep that notice intact. Disguising it turns the tool into covert tracking,
which is stalking and is illegal in most countries. Sharing a minor's
location should involve a parent or guardian.
