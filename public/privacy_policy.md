# Privacy Policy for The Dance Playlist Builder

**Last Updated: December 17, 2026**

The Dance Playlist Builder ("we," "our," or "us") respects your privacy. This Privacy Policy explains what information the application accesses, how we use it, how we store and protect it, who we share it with, and how you can delete it.

The application is a hobby project that lets you browse a catalog of Just Dance songs and turn your selections into a playlist on your own YouTube account. It is available at [the-dance-playlist-builder.vercel.app](https://the-dance-playlist-builder.vercel.app).

## 1. Information We Collect

You can browse the entire song catalog without signing in. If you never sign in, we do not collect any personal information about you beyond the standard server logs described in Section 7.

If you choose to sign in with Google in order to create a playlist, we access the following **Google user data**:

- **Your basic Google profile** — your name, email address, and profile picture, obtained through the **openid**, **email**, and **profile** scopes.
- **Access to your YouTube account** — obtained through the **https://www.googleapis.com/auth/youtube** scope.
- **OAuth tokens** — a short-lived access token and a refresh token issued by Google, which allow the application to act on your behalf.

## 2. How We Use Google User Data

We use Google user data **only** to provide the playlist-building feature you requested. Specifically:

- Your name and profile picture are displayed in the application so you can see which account is signed in.
- Your email address is used to identify your session, and to check whether you are on the administrator list that controls access to the catalog editing page.
- The YouTube scope is used **only** to create a new playlist on your account and to add the songs you selected to that playlist.

We do **not** read your existing playlists, subscriptions, viewing history, comments, or any other content on your YouTube account. We do not upload videos, modify or delete anything that already exists on your account, or take any action you did not explicitly request.

We request the **https://www.googleapis.com/auth/youtube** scope because it is the narrowest scope that the YouTube Data API accepts for creating a playlist and adding items to it. No more limited scope exists for those operations.

## 3. How We Store Google User Data

We do not operate a database, and we do not store your personal information on our servers.

- Your profile information and OAuth tokens are held in an **encrypted session cookie stored in your own browser**. The application reads this cookie to perform the action you requested and then discards it from memory.
- Your tokens are never written to a server-side database, log file, or any other persistent storage under our control.
- The song catalog the application serves is static public data about Just Dance songs. It contains no user information.

## 4. How We Share Google User Data

**We do not sell, rent, or trade your personal information or Google user data to anyone, for any purpose.**

We do not share, transfer, or disclose your Google user data to any third party, with the following limited and necessary exceptions:

- **Google.** Your OAuth tokens and playlist requests are transmitted back to Google's own services (**oauth2.googleapis.com** and the YouTube Data API) in order to perform the action you requested. This is the data returning to the provider it came from.
- **Vercel, our hosting provider.** The application is hosted on Vercel, which processes the network traffic required to serve the site. Vercel acts as our infrastructure provider and does not receive your Google user data for its own purposes. Vercel's privacy policy is available at [vercel.com/legal/privacy-policy](https://vercel.com/legal/privacy-policy).
- **Legal requirements.** We would disclose information if required to do so by law, such as in response to a valid legal process.

We do not share Google user data with advertisers, data brokers, analytics providers, or any marketing service. The application contains no advertising and no third-party analytics or tracking tools.

**We do not use Google user data to develop, improve, or train generalized artificial intelligence or machine learning models.**

## 5. How We Protect Google User Data

We take the following measures to protect your data:

- **Encryption in transit.** All traffic between your browser, our application, and Google's APIs is encrypted using HTTPS/TLS.
- **Encrypted session cookies.** Your session, including your OAuth tokens, is stored in a cookie that is encrypted and signed with a secret key, and is flagged **HttpOnly**, **Secure**, and **SameSite** to limit how it can be accessed and transmitted.
- **No server-side data store.** Because we do not retain your personal data or tokens on a server, there is no stored database of user information that could be exposed in a breach.
- **Least-privilege access.** We request only the scopes required for the playlist feature, and the application only ever performs the two YouTube operations described in Section 2.
- **Credential hygiene.** Our Google API credentials and session signing secret are held in environment variables on the hosting platform and are never committed to source control or exposed to your browser.

No method of transmission or storage is completely secure, and we cannot guarantee absolute security. However, because we do not retain your data after your session ends, your exposure is limited to your own browser session.

## 6. Data Retention and Deletion

- Your session ends when you click **Sign out**, which immediately clears the session cookie and the tokens it contains.
- If you do not sign out, the session cookie expires automatically and the tokens it holds become unusable.
- Because we do not store your data on a server, there is no additional copy of your information for us to retain or delete.
- You can revoke the application's access to your Google account at any time at [myaccount.google.com/permissions](https://myaccount.google.com/permissions). Revoking access immediately invalidates any token previously issued to us.
- Playlists the application created already belong to your YouTube account. They are yours to keep, edit, or delete, and deleting them is done through YouTube.

If you have any question about data associated with your use of the application, you may contact us using the details in Section 10.

## 7. Log Data and Cookies

Like most websites, our hosting provider may automatically log standard technical information sent by your browser, such as IP address, browser type, and pages requested. This information is used for security and to diagnose errors.

The application uses cookies only for authentication — specifically, to keep you signed in during your session. We do not use advertising cookies or third-party tracking cookies.

## 8. Limited Use Disclosure

The Dance Playlist Builder's use and transfer of information received from Google APIs adheres to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.

## 9. Children's Privacy

The application is not directed to children under 13, and we do not knowingly collect personal information from children under 13.

## 10. Contact Us

If you have questions about this Privacy Policy or about how your data is handled, please [open an issue on GitHub](https://github.com/skskees/justdance-playlist-builder/issues).

## 11. Third-Party Links

The application contains links to external sites, including YouTube. We have no control over, and assume no responsibility for, the content or privacy practices of any third-party site.

## 12. Changes to This Policy

We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated revision date.
