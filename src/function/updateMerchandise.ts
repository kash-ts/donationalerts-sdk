import axios from "axios";
import { Merchandise } from "@type";
import { buildMerchandiseFormData, formatAxiosError, validateMerchandiseParams } from "@utils";

/**
 * Update an existing merchandise by its DonationAlerts ID.
 *
 * @param {string} access_token - User access token
 * @param {string} client_secret - API client secret key for signature
 * @param {number} merchandise_id - Unique merchandise ID on DonationAlerts
 * @param {string} merchant_identifier - Merchant's ID on DonationAlerts
 * @param {string} merchandise_identifier - Up to 16 characters long unique merchandise ID
 * @param {Record<string, string>} title - Object with merchandise titles in different locales (en_US required)
 * @param {string} currency - Currency code (EUR, USD, RUB, BRL, TRY)
 * @param {number} price_user - Revenue added to streamer for each sale
 * @param {number} price_service - Revenue added to DonationAlerts for each sale
 * @param {0 | 1} [is_active=0] - 0 or 1, whether merchandise is available for purchase
 * @param {0 | 1} [is_percentage=0] - 0 or 1, whether prices are percentages or absolute amounts
 * @param {string} [url] - URL to merchandise's web page
 * @param {string} [img_url] - URL to merchandise's image
 * @param {number} [end_at_ts] - Unix timestamp when merchandise becomes inactive
 *
 * @returns {Promise<Merchandise>} Updated merchandise data
 * @see {@link https://www.donationalerts.com/apidoc#api_v1__merchandises__update}
 */
export default async function updateMerchandise(
    access_token: string,
    client_secret: string,
    merchandise_id: number,
    merchant_identifier: string,
    merchandise_identifier: string,
    title: Record<string, string>,
    currency: string,
    price_user: number,
    price_service: number,
    is_active: 0 | 1 = 0,
    is_percentage: 0 | 1 = 0,
    url?: string,
    img_url?: string,
    end_at_ts?: number
): Promise<Merchandise> {
    if (typeof merchandise_id !== "number" || merchandise_id <= 0) {
        throw new Error("merchandise_id must be a positive number");
    }

    const input = {
        access_token,
        client_secret,
        merchant_identifier,
        merchandise_identifier,
        title,
        currency,
        price_user,
        price_service,
        is_active,
        is_percentage,
        url,
        img_url,
        end_at_ts
    };

    validateMerchandiseParams(input);

    try {
        const formData = buildMerchandiseFormData(input, true);

        const response = await axios.put<{ data: Merchandise }>(
            `https://www.donationalerts.com/api/v1/merchandise/${merchandise_id}`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${access_token}`,
                    "Content-Type": "application/x-www-form-urlencoded"
                }
            }
        );

        return response.data.data;
    } catch (error: any) {
        throw new Error(formatAxiosError(error));
    }
}
