<div align="center">
    <a href="https://www.donationalerts.com/apidoc"><img src="https://www.donationalerts.com/img/brand/donationalerts.svg" alt="DonationAlerts logo" width="400"></a>
</div>

<div align="center">

# DonationAlerts SDK
An unofficial library for seamless integration with the DonationAlerts API. It provides a comprehensive set of tools for authorization, user token management, retrieving account data, and handling various other API interactions.

<sub>This package is not affiliated with or endorsed by DonationAlerts.</sub>


<p></p>

[![npm version](https://img.shields.io/npm/v/donationalerts-sdk.svg?style=flat-square)](https://www.npmjs.com/package/donationalerts-sdk)
[![npm downloads](https://img.shields.io/npm/dm/donationalerts-sdk.svg?style=flat-square)](https://www.npmjs.com/package/donationalerts-sdk)
[![install size](https://img.shields.io/badge/dynamic/json?url=https://packagephobia.com/v2/api.json?p=donationalerts-sdk&query=$.install.pretty&label=install%20size&style=flat-square)](https://www.npmjs.com/package/donationalerts-sdk)
[![GitHub User's stars](https://img.shields.io/github/stars/kash-ts/donationalerts-sdk)](https://github.com/kash-ts/donationalerts-sdk)

</div>

## Installation

```bash
$ npm install donationalerts-sdk
```

## Creating a DonationAlerts App
Before using OAuth or the REST/WebSocket API, register an application on the DonationAlerts website:

1. Open [OAuth API Applications](https://www.donationalerts.com/application/clients) and sign in to your DonationAlerts account.
2. If you already have an application, click **Create New App** (if you have none, the form is shown directly on the page).
3. Fill in both required fields:
   - **App name:** — displayed to users when authorizing your application.
   - **Redirect URL:** — allowed redirect URLs after either successful or failed authorization (you can specify multiple URLs separated by a comma). It must match the `redirect_uri` passed to `getAuthorizeLink()` and `getOauthToken()`.
4. Click **Create**.
5. In the applications list, copy your credentials:
   - **App ID** → `client_id`
   - **API Key** (click **Show** to reveal it) → `client_secret`
   - Keep `client_secret` private and never expose it in client-side code or public repositories.
6. *(Optional)* Access to the **Merchandise API** (`createMerchandise`, `updateMerchandise`, `updateOrCreateMerchandise`, `getUserDataFromPromocode`, `sendSaleAlert`) requires additional approval from DonationAlerts.

## Available functions (methods)
| Function                                              | Purpose                                          |
|-------------------------------------------------------|--------------------------------------------------|
| [getAuthorizeLink](#getAuthorizeLink)                 | Generate OAuth authorization link.               |
| [getOauthToken](#getOauthToken)                       | Exchange code for oauth token and refresh_token. |
| [updateOauthToken](#updateOauthToken)                 | Refresh oauth token using refresh token.         |
| [getUser](#getUser)                                   | Fetch user profile by oauth token.               |
| [getUserChannel](#getUserChannel)                     | Get user channel by id.                          |
| [getPrivateToken](#getPrivateToken)                   | Get private token for channel subscription.      |
| [getDonationsAlerts](#getDonationsAlerts)             | Fetch user donation alerts list.                 |
| [getExternal](#getExternal)                           | Generate random external ID.                     |
| [createCustomAlerts](#createCustomAlerts)             | Send a custom alert to the authorized user.      |
| [generateSignature](#generateSignature)               | Generate SHA256 request signature.               |
| [createMerchandise](#createMerchandise)               | Create a new merchandise.                        |
| [updateMerchandise](#updateMerchandise)               | Update an existing merchandise.                  |
| [updateOrCreateMerchandise](#updateOrCreateMerchandise) | Update or create a merchandise.                |
| [getUserDataFromPromocode](#getUserDataFromPromocode) | Get user ID from an advertising promocode.       |
| [sendSaleAlert](#sendSaleAlert)                       | Send a merchandise sale alert.                   |
| [CentrifugoClient (`donationalerts-sdk/ws`)](#CentrifugoClient) | WebSocket client for Centrifugo.          |

---

## createCustomAlerts (Async)
**Purpose:** Send a custom alert to the authorized user.

- **Params:**
  - `access_token: string` — User access token
  - `external_id: string` — Unique alert identifier (up to 32 characters)
  - `header: string` — Alert title (up to 255 characters)
  - `message: string` — Alert message (up to 300 characters)
  - `is_shown: 0 | 1` — Whether or not notifications will be displayed
  - `image_url?: string | null` — URL of the image that will be shown along with the notification (up to 255 characters)
  - `sound_url?: string | null` — URL of the sound that will be played along with notifications (up to 255 characters)
- **Endpoint:** https://www.donationalerts.com/api/v1/custom_alert
- **API Docs:** [Send Custom Alerts](https://www.donationalerts.com/apidoc#api_v1__custom_alerts__send_custom_alerts)

**Example:**
```js
/**
 * Notes:
 * - You can generate external_id using the getExternal() function.
 */

import { createCustomAlerts, getExternal } from "donationalerts-sdk";

const access_token = "ACCESS_TOKEN";
const external_id = getExternal();
const header = "Header alerts";
const message = "Message alerts";
const is_shown = 1;
const image_url = null;
const sound_url = null;

(async () => {
    try {
        const alert = await createCustomAlerts(access_token, external_id, header, message, is_shown, image_url, sound_url);
        console.log("Result:", alert);
    } catch (error) {
        console.error("Error:", error.message);
    }
})(); 
```

---

## getAuthorizeLink (Sync)
**Purpose:** Generate OAuth authorization link for DonationAlerts.

- **Params:**
  - `client_id: string` — Your client (application) ID
  - `redirect_uri: string` — The URL where users will be sent after authorization
  - `scopes: OAuthScope[]` — Array of access scopes
  - `type: "code" | "token"` — Type response oauth token
- **Endpoint:** https://www.donationalerts.com/oauth/authorize
- **API Docs:** [Authorization Request](https://www.donationalerts.com/apidoc#authorization__authorization_code__authorization_request)

**Example:**
```js
/**
 * Notes:
 * - You can get CLIENT_ID at https://www.donationalerts.com/application/clients.
 * - You can find the list of scopes at https://www.donationalerts.com/apidoc#authorization__scopes.
 */

import { getAuthorizeLink, OAuthScope } from "donationalerts-sdk";

const client_id = "CLIENT_ID";
const redirect_uri = "https://example.com/callback";
const scopes = [OAuthScope.UserShow];
const type = "code"; // Or "token"

const link = getAuthorizeLink(client_id, redirect_uri, scopes, type);
console.log("Authorize link:", link); 
```

---

## getOauthToken (Async)
**Purpose:** Exchange Authorization code for OAuth token and Refresh token.

- **Params:**
  - `client_id: string` — Your client (application) ID
  - `client_secret: string` — Your client (application) secret
  - `redirect_uri: string` — The URL where users will be sent after authorization
  - `code: string` — User authorization code
- **Endpoint:** https://www.donationalerts.com/oauth/token
- **API Docs:** [Getting Access Token](https://www.donationalerts.com/apidoc#authorization__authorization_code__getting_access_token)

**Example:**
```js
/**
 * Notes:
 * - You can get CLIENT_ID and CLIENT_SECRET at https://www.donationalerts.com/application/clients.
 * - USER_CODE is the authorization code returned after the user authorizes your app via the link from getAuthorizeLink() with type="code".
 */

import { getOauthToken } from "donationalerts-sdk";

const client_id = "CLIENT_ID";
const client_secret = "CLIENT_SECRET";
const redirect_uri = "https://example.com/callback";
const code = "USER_CODE";

(async () => {
    try {
        const token = await getOauthToken(client_id, client_secret, redirect_uri, code);
        console.log("Oauth token:", token);
    } catch (error) {
        console.error("Error:", error.message);
    }
})(); 
```

---

## getPrivateToken (Async)
**Purpose:** Get private tokens for subscribing to DonationAlerts channels via Centrifugo.

- **Params:**
  - `channels: string[]` — Array of channel names to subscribe to
  - `client: string` — Centrifugo UUIDv4 client ID
  - `access_token: string` — User access token
- **Returns:** `Promise<{ channel: string; token: string }[]>` — Array of channel and token pairs
- **Endpoint:** https://www.donationalerts.com/api/v1/centrifuge/subscribe
- **API Docs:** [Subscribing to Channel](https://www.donationalerts.com/apidoc#introduction__centrifugo__subscribing_to_channel)

**Example:**
```js
/**
 * Notes:
 * - This function is intended to be used together with WebSocket.
 * - You can get channel names using getUserChannel().
 * - You receive client ID when you establish the WebSocket connection.
 * - You can obtain the user access_token using getOauthToken().
 */

import { getPrivateToken, getUserChannel, ChannelType } from "donationalerts-sdk";

const channels = [getUserChannel("USER_ID", ChannelType.Donation)];
const client = "UUIDv4_CLIENT_ID";
const access_token = "ACCESS_TOKEN";

(async () => {
    try {
        const tokens = await getPrivateToken(channels, client, access_token);
        console.log("Private tokens:", tokens);
    } catch (error) {
        console.error("Error getting private token:", error.message);
    }
})();
```

---

## getUser (Async)
**Purpose:** Fetch user profile information by OAuth token.

- **Params:**
  - `access_token: string` — User access token
- **Endpoint:** https://www.donationalerts.com/api/v1/user/oauth
- **API Docs:** [User Info](https://www.donationalerts.com/apidoc#api_v1__users)

**Example:**
```js
/**
 * Notes:
 * - You can obtain ACCESS_TOKEN by calling getOauthToken() after the user authorizes your app.
 */

import { getUser } from "donationalerts-sdk";

const access_token = "ACCESS_TOKEN";

(async () => {
    try {
        const user = await getUser(access_token);
        console.log("User data:", user);
    } catch (error) {
        console.error("Error:", error.message);
    }
})(); 
```

---

## getUserChannel (Sync)
**Purpose:** Get a Centrifugo channel name by user ID and channel type.

- **Params:**
  - `id: string | number` — User ID
  - `type: ChannelType` — Channel type (`ChannelType.Donation`, `ChannelType.Goal`, `ChannelType.Poll`)
- **Endpoint:** —
- **API Docs:** [Centrifugo Channels](https://www.donationalerts.com/apidoc#api_v1__centrifugo_channels)

**Example:**
```js
/**
 * Notes:
 * - This function is intended to be used together with WebSocket.
 * - You can get USER_ID using getUser().
 */

import { getUserChannel, ChannelType } from "donationalerts-sdk";

const user_id = "USER_ID";

const channel = getUserChannel(user_id, ChannelType.Donation);
console.log("User channel:", channel);
```

---

## updateOauthToken (Async)
**Purpose:** Refresh Access token using Refresh token.

- **Params:**
  - `client_id: string` — Your client (application) ID
  - `client_secret: string` — Your client (application) secret
  - `refresh_token: string` — User refresh token
  - `scopes: OAuthScope[]` — Array of access scopes
- **Endpoint:** https://www.donationalerts.com/oauth/token
- **API Docs:** [Refreshing Access Tokens](https://www.donationalerts.com/apidoc#authorization__authorization_code__refreshing_access_tokens)

**Example:**
```js
/**
 * Notes:
 * - You can get CLIENT_ID and CLIENT_SECRET at https://www.donationalerts.com/application/clients.
 * - You can obtain REFRESH_TOKEN from the response of getOauthToken().
 */

import { updateOauthToken, OAuthScope } from "donationalerts-sdk";

const client_id = "CLIENT_ID";
const client_secret = "CLIENT_SECRET";
const refresh_token = "REFRESH_TOKEN";
const scopes = [OAuthScope.UserShow, OAuthScope.DonationSubscribe];

(async () => {
    try {
        const token = await updateOauthToken(client_id, client_secret, refresh_token, scopes);
        console.log("Oauth token:", token);
    } catch (error) {
        console.error("Error:", error.message);
    }
})();
```

---

## getDonationsAlerts (Async)
**Purpose:** Fetch user donation alerts list.

- **Params:**
  - `access_token: string` — User access token
  - `page?: number | string` — Page number for pagination (default: 1)
- **Endpoint:** https://www.donationalerts.com/api/v1/alerts/donations
- **API Docs:** [Donation Alerts List](https://www.donationalerts.com/apidoc#api_v1__donations__donation_alerts_list)

**Example:**
```js
import { getDonationsAlerts } from "donationalerts-sdk";

const access_token = "ACCESS_TOKEN";

(async () => {
    try {
        const donations = await getDonationsAlerts(access_token, 1);
        console.log("Donations:", donations);
    } catch (error) {
        console.error("Error:", error.message);
    }
})();
```

---

## getExternal (Sync)
**Purpose:** Generate a random 32-character external ID.

- **Params:** None
- **Returns:** `string` — 32 random alphanumeric characters

**Example:**
```js
import { getExternal } from "donationalerts-sdk";

const external_id = getExternal();
console.log("External ID:", external_id);
```

---

## generateSignature (Sync)
**Purpose:** Generate a SHA256 request signature for Merchandise API.

- **Params:**
  - `params: Record<string, string | number>` — Request parameters
  - `client_secret: string` — API client secret key
- **Returns:** `string` — SHA256 hex digest signature
- **API Docs:** [Request Signatures](https://www.donationalerts.com/apidoc#introduction__http_api_requests__request_signatures)

**Example:**
```js
import { generateSignature } from "donationalerts-sdk";

const params = { foo: "xyz", bar: "abc" };
const client_secret = "CLIENT_SECRET";
const signature = generateSignature(params, client_secret);
console.log("Signature:", signature);
```

---

## createMerchandise (Async)
**Purpose:** Create a new merchandise.

- **Params:**
  - `access_token: string` — User access token
  - `client_secret: string` — API client secret key for signature
  - `merchant_identifier: string` — Merchant's ID on DonationAlerts
  - `merchandise_identifier: string` — Up to 16 characters long unique merchandise ID
  - `title: Record<string, string>` — Object with merchandise titles in different locales (`en_US` required, up to 1024 characters each)
  - `currency: string` — Currency code (EUR, USD, RUB, BRL, TRY)
  - `price_user: number` — Revenue added to streamer for each sale
  - `price_service: number` — Revenue added to DonationAlerts for each sale
  - `is_active?: 0 | 1` — 0 or 1 (default: 0)
  - `is_percentage?: 0 | 1` — 0 or 1 (default: 0)
  - `url?: string` — URL to merchandise's web page (up to 128 characters)
  - `img_url?: string` — URL to merchandise's image (up to 128 characters)
  - `end_at_ts?: number` — Unix timestamp when merchandise becomes inactive
- **Endpoint:** https://www.donationalerts.com/api/v1/merchandise
- **API Docs:** [Create Merchandise](https://www.donationalerts.com/apidoc#api_v1__merchandises__create)

**Example:**
```js
import { createMerchandise } from "donationalerts-sdk";

const access_token = "ACCESS_TOKEN";
const client_secret = "CLIENT_SECRET";

(async () => {
    try {
        const merchandise = await createMerchandise(
            access_token,
            client_secret,
            "MERCHANT_ID",
            "MERCH_ID",
            { en_US: "Product Name", ru_RU: "Название товара" },
            "USD",
            30,
            15,
            1,
            0,
            "https://example.com/product",
            "https://example.com/image.png"
        );
        console.log("Merchandise:", merchandise);
    } catch (error) {
        console.error("Error:", error.message);
    }
})();
```

---

## updateMerchandise (Async)
**Purpose:** Update an existing merchandise by its DonationAlerts ID.

- **Params:**
  - `access_token: string` — User access token
  - `client_secret: string` — API client secret key for signature
  - `merchandise_id: number` — Unique merchandise ID on DonationAlerts
  - `merchant_identifier: string` — Merchant's ID on DonationAlerts
  - `merchandise_identifier: string` — Up to 16 characters long unique merchandise ID
  - `title: Record<string, string>` — Object with merchandise titles in different locales (`en_US` required, up to 1024 characters each)
  - `currency: string` — Currency code (EUR, USD, RUB, BRL, TRY)
  - `price_user: number` — Revenue added to streamer for each sale
  - `price_service: number` — Revenue added to DonationAlerts for each sale
  - `is_active?: 0 | 1` — 0 or 1 (default: 0)
  - `is_percentage?: 0 | 1` — 0 or 1 (default: 0)
  - `url?: string` — URL to merchandise's web page (up to 128 characters)
  - `img_url?: string` — URL to merchandise's image (up to 128 characters)
  - `end_at_ts?: number` — Unix timestamp when merchandise becomes inactive
- **Endpoint:** https://www.donationalerts.com/api/v1/merchandise/{id}
- **API Docs:** [Update Merchandise](https://www.donationalerts.com/apidoc#api_v1__merchandises__update)

**Example:**
```js
import { updateMerchandise } from "donationalerts-sdk";

const access_token = "ACCESS_TOKEN";
const client_secret = "CLIENT_SECRET";

(async () => {
    try {
        const merchandise = await updateMerchandise(
            access_token,
            client_secret,
            3,
            "MERCHANT_ID",
            "MERCH_ID",
            { en_US: "Updated Product", ru_RU: "Обновлённый товар" },
            "USD",
            35,
            15,
            1
        );
        console.log("Updated merchandise:", merchandise);
    } catch (error) {
        console.error("Error:", error.message);
    }
})();
```

---

## updateOrCreateMerchandise (Async)
**Purpose:** Update or create a merchandise by merchant and merchandise identifiers.

- **Params:**
  - `access_token: string` — User access token
  - `client_secret: string` — API client secret key for signature
  - `merchant_identifier: string` — Merchant's ID on DonationAlerts
  - `merchandise_identifier: string` — Up to 16 characters long unique merchandise ID
  - `title: Record<string, string>` — Object with merchandise titles in different locales (`en_US` required, up to 1024 characters each)
  - `currency: string` — Currency code (EUR, USD, RUB, BRL, TRY)
  - `price_user: number` — Revenue added to streamer for each sale
  - `price_service: number` — Revenue added to DonationAlerts for each sale
  - `is_active?: 0 | 1` — 0 or 1 (default: 0)
  - `is_percentage?: 0 | 1` — 0 or 1 (default: 0)
  - `url?: string` — URL to merchandise's web page (up to 128 characters)
  - `img_url?: string` — URL to merchandise's image (up to 128 characters)
  - `end_at_ts?: number` — Unix timestamp when merchandise becomes inactive
- **Endpoint:** https://www.donationalerts.com/api/v1/merchandise/{merchant}/{merch_id}
- **API Docs:** [Update or Create Merchandise](https://www.donationalerts.com/apidoc#api_v1__merchandises__update_or_create)

**Example:**
```js
import { updateOrCreateMerchandise } from "donationalerts-sdk";

const access_token = "ACCESS_TOKEN";
const client_secret = "CLIENT_SECRET";

(async () => {
    try {
        const merchandise = await updateOrCreateMerchandise(
            access_token,
            client_secret,
            "MERCHANT_ID",
            "MERCH_ID",
            { en_US: "Product Name" },
            "USD",
            30,
            15,
            1
        );
        console.log("Merchandise:", merchandise);
    } catch (error) {
        console.error("Error:", error.message);
    }
})();
```

---

## getUserDataFromPromocode (Async)
**Purpose:** Get user ID from an advertising promocode.

- **Params:**
  - `access_token: string` — User access token
  - `client_secret: string` — API client secret key for signature
  - `promocode: string` — User promocode
- **Endpoint:** https://www.donationalerts.com/api/v1/merchandise/user
- **API Docs:** [Get User Data from Promocode](https://www.donationalerts.com/apidoc#api_v1__merchandises__get-user-data)

**Example:**
```js
import { getUserDataFromPromocode } from "donationalerts-sdk";

const access_token = "ACCESS_TOKEN";
const client_secret = "CLIENT_SECRET";

(async () => {
    try {
        const userId = await getUserDataFromPromocode(access_token, client_secret, "test123");
        console.log("User ID:", userId);
    } catch (error) {
        console.error("Error:", error.message);
    }
})();
```

---

## sendSaleAlert (Async)
**Purpose:** Send a merchandise sale alert.

- **Params:**
  - `access_token: string` — User access token
  - `client_secret: string` — API client secret key for signature
  - `user_id: number` — DonationAlerts user ID to which the sale is referenced
  - `external_id: string` — Up to 32 characters long unique sale ID
  - `merchant_identifier: string` — Merchant's ID on DonationAlerts
  - `merchandise_identifier: string` — Merchant's merchandise ID that was bought
  - `amount: number` — Grand total of the sale
  - `currency: string` — Currency code (EUR, USD, RUB, BRL, TRY)
  - `bought_amount?: number` — Total number of bought items (default: 1)
  - `username?: string` — Name of the customer
  - `message?: string` — Message sent by the customer
- **Endpoint:** https://www.donationalerts.com/api/v1/merchandise_sale
- **API Docs:** [Send Sale Alerts](https://www.donationalerts.com/apidoc#api_v1__merchandises__send_sale_alerts)

**Example:**
```js
import { sendSaleAlert, getExternal } from "donationalerts-sdk";

const access_token = "ACCESS_TOKEN";
const client_secret = "CLIENT_SECRET";

(async () => {
    try {
        const sale = await sendSaleAlert(
            access_token,
            client_secret,
            3,
            getExternal(),
            "MERCHANT_ID",
            "MERCH_ID",
            100,
            "RUB",
            2,
            "John",
            "Test message"
        );
        console.log("Sale alert:", sale);
    } catch (error) {
        console.error("Error:", error.message);
    }
})();
```

---

## CentrifugoClient
**Purpose:** WebSocket client for real-time donation alerts via Centrifugo. Imported from the `donationalerts-sdk/ws` subpath (both default and named exports are available).

- **Constructor params:**
  - `access_token: string` — User access token
  - `channels?: string[]` — Custom channels to subscribe to (defaults to donation channel)
  - `autoReconnect?: boolean` — Automatically reconnect on connection close (default: `false`)
  - `reconnectDelay?: number` — Base reconnect delay in ms with exponential backoff up to `30000` ms (default: `1000`)
  - `maxReconnectAttempts?: number` — Maximum number of reconnect attempts (default: `10`)
- **Properties:**
  - `authorized: boolean` — Whether the client is currently authorized and subscribed to channels
- **Events:**
  - `open` — Connection opened
  - `message` — Message received from server (`CentrifugoMessage`)
  - `close` — Connection closed (`code`, `reason`)
  - `error` — Error occurred
  - `reconnect` — Emitted after reconnecting and opening a new connection
- **Methods:**
  - `authorization()` — Authorize and subscribe to channels (call inside the `open` event handler; `open` also fires after reconnects)
  - `createNewConnection()` — Create a new WebSocket connection
  - `sendMessage(message: string)` — Send a message through the WebSocket
  - `close()` — Close the WebSocket connection and stop auto-reconnect
- **Endpoint:** wss://centrifugo.donationalerts.com/connection/websocket
- **API Docs:** [Centrifugo](https://www.donationalerts.com/apidoc#centrifugo)

**Example:**
```js
import { CentrifugoClient } from "donationalerts-sdk/ws";

const ws = new CentrifugoClient({
    access_token: "ACCESS_TOKEN",
    autoReconnect: true,
    reconnectDelay: 1000,
    maxReconnectAttempts: 10
});

ws.on("open", async () => {
    console.log("WebSocket connected");
    await ws.authorization();
});

ws.on("message", (data) => {
    console.log("Message:", data);
});

ws.on("close", (code, reason) => {
    console.log(`Closed: ${code} ${reason}`);
});

ws.on("error", (error) => {
    console.error("Error:", error);
});

ws.on("reconnect", () => {
    console.log("Reconnected!");
});
```

## Exported Types
The main entry point (`donationalerts-sdk`) also exports TypeScript enums and interfaces:
- Enums: `ChannelType`, `OAuthScope`
- Interfaces: `CustomAlerts`, `DonationsAlerts`, `Merchandise`, `MerchandiseSale`, `OAuthToken`, `User`

The WebSocket subpath (`donationalerts-sdk/ws`) also exports:
- Types: `WSClientOptions`, `MessageEvents`, `CentrifugoMessage`