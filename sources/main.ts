import { config } from 'dotenv';
import * as Image from './image.js';
import { load } from '../data/load.js';
import * as Translate from './translation.js';
import * as Twitter from './twitter.js';
import * as Data from './data.js';
import * as Files from './files.js';
import * as Utils from './utils.js';
import schedule from 'node-schedule';
import { writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
config();

/**
 * Take an image from the queue or generate it then post it on Twitter.
 */
async function try_post(): Promise<void>
{
	let image = await Files.get_random_queue();

	if (image == null)
	{
		let final_sentence = '';

		while (final_sentence.trim() == '')
		{
			let sentence = Data.generate_sentence();
			final_sentence = await Translate.translated_sentence(sentence);
		}

		await Image.create_image(final_sentence, './queue');
		await Utils.sleep(1000);
		image = await Files.get_random_queue() as string;
	}

	await Twitter.tweet('./queue/' + image);
	await Utils.sleep(3000);
	await Files.delete_image('./queue/' + image);
	console.log('Tweeted');
}

/**
 * Post, and log the error instead of crashing the bot if it fails (e.g. the X API refuses).
 */
async function post(): Promise<void>
{
	try
	{
		await try_post();
	}
	catch (error)
	{
		console.error('Post failed:', error);
	}
}

/**
 * Touch a file every minute so Docker can check that the bot is still running.
 */
function heartbeat(): void
{
	try
	{
		writeFileSync(join(tmpdir(), 'heartbeat'), new Date().toISOString());
	}
	catch {}
}

async function main(): Promise<void>
{
	heartbeat();
	setInterval(heartbeat, 60 * 1000);

	load();
	Translate.authentication();
	Twitter.authentication();
	Image.import_fonts();

	schedule.scheduleJob('0 17 * * 1-4', post);
	schedule.scheduleJob('0 17,21 * * 5', post);
	schedule.scheduleJob('0 14,17,21 * * 6', post);
	schedule.scheduleJob('0 14,17 * * 7', post);
}

main();
