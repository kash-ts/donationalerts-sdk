import { createHash } from "crypto";

/**
 * Format an axios error into a readable error message.
 *
 * @param {any} error - The error thrown by axios or any other source
 * @returns {string} A formatted error message
 */
export function formatAxiosError(error: any): string {
    if (error?.response?.data?.error_description) {
        return error.response.data.error_description;
    }
    if (error?.response?.data?.message) {
        return error.response.data.message;
    }
    if (error?.response?.data?.error) {
        return error.response.data.error;
    }
    if (error?.message) {
        return error.message;
    }
    return String(error);
}

/**
 * Generate a SHA256 request signature for Merchandise API.
 *
 * The signature is formed from alphabetically sorted parameter values
 * (interpreted as strings) with the API client secret appended to the end.
 *
 * @param {Record<string, string | number>} params - Request parameters
 * @param {string} client_secret - API client secret key
 *
 * @returns {string} SHA256 hex digest signature
 * @see {@link https://www.donationalerts.com/apidoc#introduction__http_api_requests__request_signatures}
 */
export function generateSignature(
    params: Record<string, string | number>,
    client_secret: string
): string {
    const sortedValues = Object.values(params).map(String).sort();
    const valuesString = sortedValues.join("");
    return createHash("sha256").update(valuesString + client_secret).digest("hex");
}

export interface MerchandisePayloadInput {
    access_token: string;
    client_secret: string;
    merchant_identifier: string;
    merchandise_identifier: string;
    title: Record<string, string>;
    currency: string;
    price_user: number;
    price_service: number;
    is_active: 0 | 1;
    is_percentage: 0 | 1;
    url?: string;
    img_url?: string;
    end_at_ts?: number;
}

/**
 * Validate common merchandise API parameters.
 */
export function validateMerchandiseParams(input: MerchandisePayloadInput): void {
    if (!input.access_token || typeof input.access_token !== "string") {
        throw new Error("access_token must be a non-empty string");
    }
    if (!input.client_secret || typeof input.client_secret !== "string") {
        throw new Error("client_secret must be a non-empty string");
    }
    if (!input.merchant_identifier || typeof input.merchant_identifier !== "string") {
        throw new Error("merchant_identifier must be a non-empty string");
    }
    if (!input.merchandise_identifier || typeof input.merchandise_identifier !== "string") {
        throw new Error("merchandise_identifier must be a non-empty string");
    }
    if (input.merchandise_identifier.length > 16) {
        throw new Error("merchandise_identifier must be at most 16 characters");
    }
    if (!input.title || Object.keys(input.title).length === 0) {
        throw new Error("title must be a non-empty object");
    }
    if (!input.title.en_US || typeof input.title.en_US !== "string") {
        throw new Error("title.en_US is required and must be a non-empty string");
    }
    for (const [locale, value] of Object.entries(input.title)) {
        if (typeof value !== "string" || value.length > 1024) {
            throw new Error(`title.${locale} must be a string of at most 1024 characters`);
        }
    }
    if (input.url !== undefined && input.url.length > 128) {
        throw new Error("url must be at most 128 characters");
    }
    if (input.img_url !== undefined && input.img_url.length > 128) {
        throw new Error("img_url must be at most 128 characters");
    }
    if (!input.currency || typeof input.currency !== "string") {
        throw new Error("currency must be a non-empty string");
    }
    if (typeof input.price_user !== "number" || typeof input.price_service !== "number") {
        throw new Error("price_user and price_service must be numbers");
    }
    if (input.is_active !== 0 && input.is_active !== 1) {
        throw new Error("is_active must be 0 or 1");
    }
    if (input.is_percentage !== 0 && input.is_percentage !== 1) {
        throw new Error("is_percentage must be 0 or 1");
    }
}

/**
 * Build signed URLSearchParams payload for merchandise API requests.
 */
export function buildMerchandiseFormData(
    input: MerchandisePayloadInput,
    includeIdentifiers: boolean
): URLSearchParams {
    const params: Record<string, string | number> = {
        ...(includeIdentifiers
            ? {
                  merchant_identifier: input.merchant_identifier,
                  merchandise_identifier: input.merchandise_identifier
              }
            : {}),
        currency: input.currency,
        price_user: input.price_user,
        price_service: input.price_service,
        is_active: input.is_active,
        is_percentage: input.is_percentage
    };

    for (const [locale, value] of Object.entries(input.title)) {
        params[`title[${locale}]`] = value;
    }
    if (input.url) params.url = input.url;
    if (input.img_url) params.img_url = input.img_url;
    if (input.end_at_ts !== undefined) params.end_at_ts = input.end_at_ts;

    params.signature = generateSignature(params, input.client_secret);

    const formData = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        formData.append(key, String(value));
    }

    return formData;
}
