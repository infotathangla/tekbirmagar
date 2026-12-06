# Tek Dai Tathangla Travel Journal

A responsive personal travel journal built with plain HTML, CSS, and JavaScript. It works on phones, tablets, and computers, and needs no build step, framework, or paid hosting.

## Add a travel story or itinerary

1. Put your photo in an `images` folder alongside these files, for example `images/my-trip.jpg`.
2. Open `travel-data.js` and copy one trip object in the `trips` list.
3. Give the new trip a unique ID using lowercase letters and hyphens, such as `my-trip-2026`.
4. Change its place, date, category, title, description, photo path, and photo description. Add or remove `stops` to match your route.
5. To feature a route on the homepage, set `featuredTripId` to that trip's ID.

Each trip gets its own shareable detail page automatically: `trip/?id=my-trip-2026`. Use one of the filter categories `mountains`, `city`, or `coast` for the homepage filters. Photos can be local files in `images/` or image URLs.

Use the sun icon to select light mode or the moon icon to select dark mode. Your choice is remembered in that browser across the homepage, editor, and trip pages.

## Add stories with the on-page editor

1. As the site owner, open `/manage/` directly. This editor is intentionally not linked from the public homepage.
2. Choose **Add a new story** or select an existing one to edit. Fill in the location ID, story, cover photo, and route stops. Use **Add an image and description** to add as many captioned gallery photos as you like. You can also delete a selected story; confirm the prompt, then download the updated file to publish its removal.
3. Select **Preview this story**. Choose **Keep this story** to keep it in the current draft, or **Change it** to revise it.
4. When ready, choose **Download trips file**. Replace the existing `travel-data.js` in your website project with the downloaded file, then publish that update to make it live.

The editor can embed selected cover and gallery photos (up to 2 MB each) in the downloaded file. Each gallery photo has its own caption and accessibility description. Changes stay in the editor until you download the file; a free static website cannot write uploads directly back to the hosted files. This download-only editor is not password-protected, so don't enter private information.

## Personalize the site

- In `index.html`, update the introduction, future plans, and `hello@example.com`.
- To change the site name, update the header/footer name in `index.html` and the page titles.
- The mountain logo is an inline SVG in the header/footer; `favicon.svg` is the browser-tab icon.
- The sample photos are from Unsplash, and the typefaces load from Google Fonts. For a fully self-contained site, download your chosen photos/fonts and use local file paths.

## Free hosting, custom domain, and email-code editor login

The public travel site can be hosted free on Cloudflare Pages. Cloudflare Access can gate `/manage/` behind a one-time email PIN sent to an address you allow (including Gmail). This is passwordless email-code sign-in, not password-plus-MFA. The editor still downloads a `travel-data.js` file; it does not write directly to the live site. You review the downloaded file locally and publish it with a site deployment.

### 1. Put the site in GitHub

1. Create a GitHub repository and upload the website files and folders (`index.html`, `styles.css`, JavaScript files, `_headers`, `functions/`, `manage/`, and `trip/`) to the repository root.
2. The GitHub repository can be private or public. The deployed website and its travel stories are public either way. Do not put passwords, email codes, or private information in the repository.

### 2. Deploy to Cloudflare Pages

1. Create a free Cloudflare account.
2. In **Workers & Pages**, create a **Pages** project and connect the GitHub repository.
3. Use the `main` production branch, choose **None** for the framework preset, leave the build command empty, and set the build output directory to `.` (the repository root). Deploy.
4. In your Pages project, add your own domain under **Custom domains**. For an apex domain such as `example.com`, Cloudflare requires the domain to be an active Cloudflare zone.
5. In Cloudflare, add your Namecheap-registered domain as a site/zone. Review/import the existing DNS records. At Namecheap, switch the domain's nameservers to the two Cloudflare nameservers Cloudflare assigns. Before switching, make sure existing MX, TXT, and other email-related records are present in Cloudflare DNS so your email keeps working. Domain registration remains at Namecheap; DNS hosting moves to Cloudflare.
6. Wait until Cloudflare marks the zone active, then finish attaching the domain to the Pages project. Add `www` too if you want both names to work.
7. In your Pages project's **Settings → Variables and Secrets**, add the production variable `CUSTOM_DOMAIN` with the hostname you attached (for example, `example.com`, without `https://`). Redeploy after saving. Requests to `/manage/` on the default `*.pages.dev` address will redirect to your custom domain; if the variable is missing, they return 404.

### 3. Protect the editor with a Gmail email code

Set up the Access rule before sharing the deployed site:

1. In Cloudflare **Zero Trust → Settings / Integrations → Identity providers**, add **One-time PIN** as a login method.
2. In **Zero Trust → Access controls → Applications**, add a **Self-hosted** application for your custom hostname and the path `/manage*`.
3. Add an **Allow** policy that includes only your own Gmail address. Add a friend's address only if you explicitly want them to open the editor.
4. Enable One-time PIN for that application, save, and test `/manage/` in a private/incognito browser. Enter the allowed Gmail address at Cloudflare's login page; Cloudflare sends the code to that inbox.
5. Test the default `*.pages.dev/manage/` URL too. The Pages Function redirects it to the custom domain. Do not share the editor URL unless intended.

Cloudflare Access is the login gate; the site itself never stores your Gmail password or one-time code. The policy controls who can open the editor, but anyone with access can download a draft. The editor is not connected to a database and cannot change the live site directly.

### Publish an approved post change

In `/manage/`, add/edit/delete a post, preview it, choose **Keep this story**, then download `travel-data.js`. Replace your local copy with the downloaded file and commit/push it to GitHub. Cloudflare Pages will deploy the update; keep a backup of your local data file.

DNS and HTTPS setup can take time. Cloudflare has free plan limits and may change dashboard labels. Use its current [Pages custom-domain guide](https://developers.cloudflare.com/pages/configuration/custom-domains/), [Access one-time PIN guide](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/), and [self-hosted Access application guide](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/).

## Direct publishing setup

In the Pages project's production Variables and Secrets, configure these values and redeploy.

- GITHUB_TOKEN must be an encrypted fine-grained GitHub token scoped to infotathangla/tekbirmagar with Contents read and write permission.
- ACCESS_TEAM_DOMAIN is your Cloudflare Access team hostname, for example your-team.cloudflareaccess.com.
- ACCESS_AUD is the Application Audience (AUD) tag for the Access application protecting tathangla.com/manage*.

The Access application must allow only your owner email. Protect /manage* including /manage/publish. The publishing endpoint independently verifies the Access JWT signature and audience.

Add post clears the editor for a new story. Manage posts opens existing stories. Preview displays a draft. Post commits the data to main and triggers the connected Pages deployment. Publishing reports conflicts if another editor has changed the data. The download button remains available as a backup. Deletion currently changes the local draft and is included when the next story is posted.
