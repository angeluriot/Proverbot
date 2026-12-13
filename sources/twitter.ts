import { TwitterApi } from 'twitter-api-v2';
import { Global } from './properties.js';

/**
 * Authenticate with the Twitter API.
 */
export function authentication(): void
{
	Global.twitter_client = new TwitterApi({
		appKey: process.env['TWITTER_APP_KEY'] as string,
		appSecret: process.env['TWITTER_APP_SECRET'] as string,
		accessToken: process.env['TWITTER_ACCESS_TOKEN'] as string,
		accessSecret: process.env['TWITTER_ACCESS_SECRET'] as string
	}).readWrite;
}

/**
 * Tweet an image.
 * @param image the path of the PNG image
 */
export async function tweet(image: string): Promise<void>
{
	// The v1.1 media upload endpoint was shut down by X, so upload with the v2 one
	const media_id = await Global.twitter_client.v2.uploadMedia(image, { media_type: 'image/png' });

	await Global.twitter_client.v2.tweet({
		media: {
			media_ids: [media_id]
		}
	});
}
