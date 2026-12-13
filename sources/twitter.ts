import { Client, OAuth1 } from '@xdevplatform/xdk';
import { readFile } from 'fs/promises';
import { Global } from './properties.js';

/**
 * Authenticate with the X API (OAuth 1.0a user context, with the tokens of the bot's account).
 */
export function authentication(): void
{
	const oauth1 = new OAuth1({
		apiKey: process.env['TWITTER_APP_KEY'] as string,
		apiSecret: process.env['TWITTER_APP_SECRET'] as string,
		accessToken: process.env['TWITTER_ACCESS_TOKEN'] as string,
		accessTokenSecret: process.env['TWITTER_ACCESS_SECRET'] as string
	});

	// No automatic retry (the SDK's default): a retried post could be published twice.
	// 60 s instead of 30 s for the image upload.
	Global.twitter_client = new Client({ oauth1, timeout: 60 * 1000 });
}

/**
 * Post an image on X.
 * @param image the path of the image
 */
export async function tweet(image: string): Promise<void>
{
	// One request to POST /2/media/upload (the v1.1 upload endpoint is retired)
	const upload = await Global.twitter_client.media.upload({
		media: (await readFile(image)).toString('base64'),
		mediaCategory: 'tweet_image'
	});

	const media_id = upload.data?.id;

	if (!media_id)
		throw new Error('Media upload failed: ' + JSON.stringify(upload.errors ?? upload));

	// One request to POST /2/tweets
	const post = await Global.twitter_client.posts.create({
		media: {
			mediaIds: [media_id]
		}
	});

	if (!post.data?.id)
		throw new Error('Post failed: ' + JSON.stringify(post.errors ?? post));
}
